/**
 * MASTER AI — Zero-Trust Web Application Firewall (WAF), Auth Signing & Security Shield
 * Protects against XSS, path traversal, SSRF, command injection, scanner bots,
 * SQLi/NoSQLi probes, prototype pollution, CSRF mutations, brute-force auth, and rate abuse.
 */

import crypto from "node:crypto";

export interface FirewallBlockEvent {
  timestamp: string;
  rule: string;
  path: string;
  status: number;
}

export interface FirewallInspectionInput {
  method: string;
  pathname: string;
  search: string;
  userAgent: string;
  origin: string | null;
  host: string | null;
  contentLength: number;
  clientIp: string;
}

export interface FirewallDecision {
  allowed: boolean;
  status: number;
  rule?: string;
  reason?: string;
  retryAfterSeconds?: number;
  rateLimit?: number;
  rateRemaining?: number;
}

export interface AuthSessionClaims {
  name: string;
  email?: string;
  role: "learner" | "guest" | "admin";
  level?: string;
  iat: number;
  exp: number;
}

interface RateBucket {
  timestamps: number[];
}

interface BruteForceBucket {
  failures: number[];
  lockedUntil: number;
}

const RATE_BUCKETS = new Map<string, RateBucket>();
const AUTH_FAILURE_BUCKETS = new Map<string, BruteForceBucket>();
const EPHEMERAL_SIGNING_SECRET = crypto.randomBytes(32).toString("hex");
const FIREWALL_STATS = {
  totalInspected: 0,
  blockedRequests: 0,
  rateLimitedRequests: 0,
  recentBlocks: [] as FirewallBlockEvent[],
};

const MAX_RECENT_BLOCKS = 16;

function getSessionSecret(): string {
  const configured = (process.env.MASTER_AI_AUTH_SECRET || "").trim();
  if (configured.length >= 16) return configured;
  return EPHEMERAL_SIGNING_SECRET;
}

export function signAuthSessionToken(claims: Omit<AuthSessionClaims, "iat" | "exp">, ttlSeconds = 7 * 24 * 3600): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const fullClaims: AuthSessionClaims = {
    ...claims,
    iat: nowSec,
    exp: nowSec + ttlSeconds,
  };
  const payloadB64 = Buffer.from(JSON.stringify(fullClaims), "utf-8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest("base64url");
  return `${payloadB64}.${sig}`;
}

export function verifyAuthSessionToken(token?: string | null): AuthSessionClaims | null {
  if (!token || typeof token !== "string") return null;
  const dot = token.indexOf(".");
  if (dot <= 0) return null;
  const payloadB64 = token.slice(0, dot);
  const sigB64 = token.slice(dot + 1);
  if (!payloadB64 || !sigB64) return null;

  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest("base64url");

  const sigBuf = Buffer.from(sigB64);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf-8")
    ) as AuthSessionClaims;
    if (!parsed?.name || typeof parsed.exp !== "number") return null;
    if (Math.floor(Date.now() / 1000) > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function checkAuthBruteForce(
  clientIp: string,
  scope = "vault",
  nowMs = Date.now()
): { allowed: boolean; retryAfterSeconds: number } {
  const key = `${clientIp}:${scope}`;
  const bucket = AUTH_FAILURE_BUCKETS.get(key);
  if (!bucket) return { allowed: true, retryAfterSeconds: 0 };
  if (bucket.lockedUntil > nowMs) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.lockedUntil - nowMs) / 1000)),
    };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordAuthFailure(
  clientIp: string,
  scope = "vault",
  nowMs = Date.now()
): { locked: boolean; retryAfterSeconds: number } {
  const key = `${clientIp}:${scope}`;
  const bucket = AUTH_FAILURE_BUCKETS.get(key) || { failures: [], lockedUntil: 0 };
  const windowMs = 5 * 60_000;
  bucket.failures = bucket.failures.filter((t) => nowMs - t < windowMs);
  bucket.failures.push(nowMs);
  if (bucket.failures.length >= 6) {
    bucket.lockedUntil = nowMs + 120_000;
    AUTH_FAILURE_BUCKETS.set(key, bucket);
    recordBlock("FIREWALL_BRUTE_FORCE_LOCKOUT", `/api/v1/${scope}`, 429);
    return { locked: true, retryAfterSeconds: 120 };
  }
  AUTH_FAILURE_BUCKETS.set(key, bucket);
  return { locked: false, retryAfterSeconds: 0 };
}

export function clearAuthFailures(clientIp: string, scope = "vault"): void {
  AUTH_FAILURE_BUCKETS.delete(`${clientIp}:${scope}`);
}

export const SECURITY_HEADERS: Record<string, string> = {
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; media-src 'self' blob:; worker-src 'self' blob:; manifest-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy":
    "camera=(), geolocation=(), payment=(), usb=(), microphone=(self)",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-XSS-Protection": "1; mode=block",
  "X-DNS-Prefetch-Control": "off",
  "X-MasterAI-Firewall": "active",
};

const SENSITIVE_PATH_PATTERNS: RegExp[] = [
  /(?:^|\/)\.(?:env|git|hg|svn|htaccess|htpasswd|ssh|aws)/i,
  /\.\.[/\\]/,
  /%2e%2e/i,
  /\/etc\/(?:passwd|shadow|hosts)/i,
  /(?:win\.ini|boot\.ini)/i,
  /\/(?:wp-admin|wp-login|xmlrpc\.php|phpinfo|phpmyadmin)/i,
  /\.(?:php|asp|aspx|jsp|cgi)(?:$|\?)/i,
];

const MALICIOUS_URL_QUERY_PATTERNS: RegExp[] = [
  /<script\b/i,
  /<\/script>/i,
  /javascript\s*:/i,
  /\bon(?:error|load|mouseover|focus)\s*=/i,
  /\bunion\s+(?:all\s+)?select\b/i,
  /;\s*drop\s+table\b/i,
  /\b(?:sleep|benchmark)\s*\(/i,
  /(?:__proto__|constructor\.prototype)/i,
  /\$(?:where|ne|gt|lt|regex|function|accumulator)\b/i,
  /169\.254\.169\.254/,
  /metadata\.google\.internal/i,
  /(?:;|\||`)\s*(?:cat|ls|whoami|curl|wget|bash|sh|powershell)\b/i,
];

const SCANNER_USER_AGENTS = [
  "sqlmap",
  "nikto",
  "nessus",
  "masscan",
  "gobuster",
  "dirbuster",
  "acunetix",
  "havij",
  "w3af",
  "hydra",
  "nuclei",
];

const FORBIDDEN_JSON_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const NOSQL_OPERATOR_KEY_RE = /^\$(?:where|ne|gt|gte|lt|lte|in|nin|regex|function|accumulator)$/i;
const XSS_PAYLOAD_PATTERNS: RegExp[] = [
  /<script\b[^>]*>/i,
  /<\/script>/i,
  /javascript\s*:\s*(?:alert|prompt|confirm|eval|fetch)/i,
  /<iframe\b[^>]*src\s*=/i,
  /<img\b[^>]*\bon(?:error|load)\s*=/i,
  /\bon(?:error|load)\s*=\s*["']?(?:alert|eval|fetch)/i,
];

function recordBlock(rule: string, pathname: string, status: number): void {
  if (status === 429) {
    FIREWALL_STATS.rateLimitedRequests += 1;
  } else {
    FIREWALL_STATS.blockedRequests += 1;
  }
  FIREWALL_STATS.recentBlocks.unshift({
    timestamp: new Date().toISOString(),
    rule,
    path: pathname.slice(0, 80),
    status,
  });
  if (FIREWALL_STATS.recentBlocks.length > MAX_RECENT_BLOCKS) {
    FIREWALL_STATS.recentBlocks.length = MAX_RECENT_BLOCKS;
  }
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

export function checkRateLimit(
  clientIp: string,
  pathname: string,
  nowMs = Date.now(),
  customLimit?: number
): { allowed: boolean; retryAfterSeconds: number; limit: number; remaining: number } {
  const isSecurityRoute =
    pathname.startsWith("/api/v1/security/vault") ||
    pathname.startsWith("/api/v1/auth");
  const isHeavyAiRoute =
    pathname.startsWith("/api/v1/tutor/") ||
    pathname.startsWith("/api/v1/solve") ||
    pathname.startsWith("/api/v1/teach/");
  const isApiRoute = pathname.startsWith("/api/");

  const limit =
    customLimit ?? (isSecurityRoute ? 25 : isHeavyAiRoute ? 60 : isApiRoute ? 200 : 300);
  const windowMs = 60_000;
  const bucketKey = `${clientIp}:${
    isSecurityRoute ? "sec" : isHeavyAiRoute ? "ai" : isApiRoute ? "api" : "web"
  }`;

  const bucket = RATE_BUCKETS.get(bucketKey) || { timestamps: [] };
  const cutoff = nowMs - windowMs;
  bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

  if (bucket.timestamps.length >= limit) {
    const oldest = bucket.timestamps[0] || nowMs;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - nowMs) / 1000)
    );
    RATE_BUCKETS.set(bucketKey, bucket);
    return { allowed: false, retryAfterSeconds, limit, remaining: 0 };
  }

  bucket.timestamps.push(nowMs);
  RATE_BUCKETS.set(bucketKey, bucket);

  // Bounded map cleanup if memory grows
  if (RATE_BUCKETS.size > 1000) {
    const oldestKey = RATE_BUCKETS.keys().next().value;
    if (oldestKey) RATE_BUCKETS.delete(oldestKey);
  }

  return {
    allowed: true,
    retryAfterSeconds: 0,
    limit,
    remaining: Math.max(0, limit - bucket.timestamps.length),
  };
}

export function inspectIncomingRequest(
  input: FirewallInspectionInput
): FirewallDecision {
  FIREWALL_STATS.totalInspected += 1;

  const method = input.method.toUpperCase();
  if (method === "TRACE" || method === "TRACK" || method === "CONNECT") {
    recordBlock("FIREWALL_BLOCKED_METHOD", input.pathname, 405);
    return {
      allowed: false,
      status: 405,
      rule: "FIREWALL_BLOCKED_METHOD",
      reason: `HTTP method ${method} is disabled by MASTER AI Firewall.`,
    };
  }

  const uaLower = input.userAgent.toLowerCase();
  if (SCANNER_USER_AGENTS.some((bot) => uaLower.includes(bot))) {
    recordBlock("FIREWALL_SCANNER_BLOCKED", input.pathname, 403);
    return {
      allowed: false,
      status: 403,
      rule: "FIREWALL_SCANNER_BLOCKED",
      reason: "Automated vulnerability scanner blocked by MASTER AI Firewall.",
    };
  }

  let decodedCombined = `${input.pathname}${input.search}`;
  try {
    decodedCombined = decodeURIComponent(decodedCombined);
  } catch {
    // Malformed percent encoding is suspicious on its own if paired with probes
  }

  for (const pattern of SENSITIVE_PATH_PATTERNS) {
    if (pattern.test(input.pathname) || pattern.test(decodedCombined)) {
      recordBlock("FIREWALL_PATH_TRAVERSAL", input.pathname, 403);
      return {
        allowed: false,
        status: 403,
        rule: "FIREWALL_PATH_TRAVERSAL",
        reason: "Blocked path traversal or protected file probe.",
      };
    }
  }

  for (const pattern of MALICIOUS_URL_QUERY_PATTERNS) {
    if (pattern.test(input.search) || pattern.test(decodedCombined)) {
      recordBlock("FIREWALL_URL_INJECTION", input.pathname, 403);
      return {
        allowed: false,
        status: 403,
        rule: "FIREWALL_URL_INJECTION",
        reason: "Malicious injection signature detected in request URI.",
      };
    }
  }

  // Cross-Site Request Forgery (CSRF) Origin verification for mutating API routes
  const isMutatingApi =
    input.pathname.startsWith("/api/") &&
    (method === "POST" || method === "PUT" || method === "PATCH" || method === "DELETE");

  if (isMutatingApi && input.origin) {
    try {
      const originHost = new URL(input.origin).host.toLowerCase();
      const targetHost = (input.host || "").toLowerCase();
      if (targetHost && originHost !== targetHost) {
        recordBlock("FIREWALL_CSRF_ORIGIN_MISMATCH", input.pathname, 403);
        return {
          allowed: false,
          status: 403,
          rule: "FIREWALL_CSRF_ORIGIN_MISMATCH",
          reason: "Cross-origin API mutation rejected by CSRF guard.",
        };
      }
    } catch {
      recordBlock("FIREWALL_INVALID_ORIGIN", input.pathname, 403);
      return {
        allowed: false,
        status: 403,
        rule: "FIREWALL_INVALID_ORIGIN",
        reason: "Malformed Origin header rejected.",
      };
    }
  }

  // Enforce strict payload size ceilings on API endpoints
  if (input.pathname.startsWith("/api/") && input.contentLength > 0) {
    const isMediaUpload = input.pathname.startsWith("/api/v1/tutor/transcribe");
    const maxBytes = isMediaUpload ? 12 * 1024 * 1024 : 512 * 1024;
    if (input.contentLength > maxBytes) {
      recordBlock("FIREWALL_PAYLOAD_TOO_LARGE", input.pathname, 413);
      return {
        allowed: false,
        status: 413,
        rule: "FIREWALL_PAYLOAD_TOO_LARGE",
        reason: "Request body exceeds firewall safety limit.",
      };
    }
  }

  const rate = checkRateLimit(input.clientIp, input.pathname);
  if (!rate.allowed) {
    recordBlock("FIREWALL_RATE_LIMIT", input.pathname, 429);
    return {
      allowed: false,
      status: 429,
      rule: "FIREWALL_RATE_LIMIT",
      reason: `Rate limit exceeded (${rate.limit} requests/min). Retry shortly.`,
      retryAfterSeconds: rate.retryAfterSeconds,
      rateLimit: rate.limit,
      rateRemaining: 0,
    };
  }

  return {
    allowed: true,
    status: 200,
    rateLimit: rate.limit,
    rateRemaining: rate.remaining,
  };
}

export function inspectJsonPayload(
  value: unknown,
  pathname = "/api",
  depth = 0
): FirewallDecision {
  if (depth > 8) {
    recordBlock("FIREWALL_EXCESSIVE_NESTING", pathname, 400);
    return {
      allowed: false,
      status: 400,
      rule: "FIREWALL_EXCESSIVE_NESTING",
      reason: "JSON nesting depth exceeds firewall limit.",
    };
  }

  if (typeof value === "string") {
    for (const pattern of XSS_PAYLOAD_PATTERNS) {
      if (pattern.test(value)) {
        recordBlock("FIREWALL_XSS_PAYLOAD", pathname, 403);
        return {
          allowed: false,
          status: 403,
          rule: "FIREWALL_XSS_PAYLOAD",
          reason: "Active script injection blocked by MASTER AI Firewall.",
        };
      }
    }
    return { allowed: true, status: 200 };
  }

  if (Array.isArray(value)) {
    for (let i = 0; i < Math.min(value.length, 250); i += 1) {
      const check = inspectJsonPayload(value[i], pathname, depth + 1);
      if (!check.allowed) return check;
    }
    return { allowed: true, status: 200 };
  }

  if (value !== null && typeof value === "object") {
    const keys = Object.getOwnPropertyNames(value);
    for (const key of keys) {
      if (FORBIDDEN_JSON_KEYS.has(key)) {
        recordBlock("FIREWALL_PROTOTYPE_POLLUTION", pathname, 403);
        return {
          allowed: false,
          status: 403,
          rule: "FIREWALL_PROTOTYPE_POLLUTION",
          reason: `Forbidden object key '${key}' blocked by prototype-pollution guard.`,
        };
      }
      if (NOSQL_OPERATOR_KEY_RE.test(key)) {
        recordBlock("FIREWALL_NOSQL_OPERATOR", pathname, 403);
        return {
          allowed: false,
          status: 403,
          rule: "FIREWALL_NOSQL_OPERATOR",
          reason: `Blocked operator key '${key}' in request payload.`,
        };
      }
      const nested = (value as Record<string, unknown>)[key];
      const check = inspectJsonPayload(nested, pathname, depth + 1);
      if (!check.allowed) return check;
    }
  }

  return { allowed: true, status: 200 };
}

export async function parseSafeJsonRequest<T>(
  req: Request,
  pathname: string,
  maxBytes = 256 * 1024
): Promise<
  | { ok: true; data: T }
  | { ok: false; status: number; rule: string; error: string }
> {
  const raw = await req.text();
  if (raw.length > maxBytes) {
    recordBlock("FIREWALL_PAYLOAD_TOO_LARGE", pathname, 413);
    return {
      ok: false,
      status: 413,
      rule: "FIREWALL_PAYLOAD_TOO_LARGE",
      error: "Request body exceeds firewall limit.",
    };
  }

  if (
    /"(?:__proto__|constructor|prototype)"\s*:/i.test(raw)
  ) {
    recordBlock("FIREWALL_PROTOTYPE_POLLUTION", pathname, 403);
    return {
      ok: false,
      status: 403,
      rule: "FIREWALL_PROTOTYPE_POLLUTION",
      error: "Prototype pollution payload blocked by MASTER AI Firewall.",
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      ok: false,
      status: 400,
      rule: "INVALID_JSON",
      error: "Malformed JSON payload.",
    };
  }

  const check = inspectJsonPayload(parsed, pathname);
  if (!check.allowed) {
    return {
      ok: false,
      status: check.status,
      rule: check.rule || "FIREWALL_BLOCKED",
      error: check.reason || "Request blocked by MASTER AI Firewall.",
    };
  }

  return { ok: true, data: parsed as T };
}

export function getFirewallTelemetry() {
  return {
    active: true,
    mode: "enforcing",
    totalInspected: FIREWALL_STATS.totalInspected,
    blockedRequests: FIREWALL_STATS.blockedRequests,
    rateLimitedRequests: FIREWALL_STATS.rateLimitedRequests,
    recentBlocks: FIREWALL_STATS.recentBlocks,
    protections: [
      {
        id: "waf-uri",
        label: "WAF URI, SSRF & Injection Shield",
        detail: "Blocks ../ probes, .env/.git leaks, SSRF metadata IPs, SQLi, XSS, and scanner bots",
      },
      {
        id: "hmac-auth",
        label: "HMAC-SHA256 Signed Sessions & Lockout",
        detail: "Signed HttpOnly learner session cookies + 6-attempt brute-force lockout guard",
      },
      {
        id: "payload-guard",
        label: "Deep JSON Payload Inspector",
        detail: "Blocks __proto__/constructor pollution, script tags, and $where operators",
      },
      {
        id: "csrf-origin",
        label: "CSRF Same-Origin Guard",
        detail: "Verifies Origin vs Host on all mutating POST/PATCH/DELETE API calls",
      },
      {
        id: "rate-limiter",
        label: "Multi-Tier API Rate Limiter",
        detail: "25 req/min on auth & vault, 60 req/min on AI inference, 200 req/min standard",
      },
      {
        id: "csp-headers",
        label: "CSP, HSTS, COOP & Frame-Deny Headers",
        detail: "Strict Content-Security-Policy, X-Frame-Options DENY, and nosniff",
      },
    ],
  };
}

export function resetFirewallStateForTests(): void {
  RATE_BUCKETS.clear();
  AUTH_FAILURE_BUCKETS.clear();
  FIREWALL_STATS.totalInspected = 0;
  FIREWALL_STATS.blockedRequests = 0;
  FIREWALL_STATS.rateLimitedRequests = 0;
  FIREWALL_STATS.recentBlocks = [];
}

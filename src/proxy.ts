import { NextResponse, type NextRequest } from "next/server";
import {
  SECURITY_HEADERS,
  extractClientIp,
  inspectIncomingRequest,
} from "@/lib/securityFirewall";

function applySecurityHeaders(res: NextResponse): NextResponse {
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    res.headers.set(key, value);
  }
  return res;
}

export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // Allow Next.js internal static chunks and public assets with headers only,
  // unless path contains traversal sequences.
  const isStaticAsset =
    pathname.startsWith("/_next/static") ||
    pathname.startsWith("/_next/image") ||
    pathname.startsWith("/assets/") ||
    pathname === "/manifest.webmanifest" ||
    pathname === "/favicon.ico" ||
    pathname === "/master-ai-logo.png" ||
    pathname === "/ai-tutor-logo.png" ||
    pathname === "/ai-tutor-logo-light.png";

  if (isStaticAsset && !pathname.includes("..") && !search.includes("..")) {
    return applySecurityHeaders(NextResponse.next());
  }

  const contentLengthRaw = req.headers.get("content-length");
  const contentLength = contentLengthRaw ? Number(contentLengthRaw) || 0 : 0;

  const decision = inspectIncomingRequest({
    method: req.method,
    pathname,
    search,
    userAgent: req.headers.get("user-agent") || "",
    origin: req.headers.get("origin"),
    host: req.headers.get("x-forwarded-host") || req.headers.get("host"),
    contentLength,
    clientIp: extractClientIp(req.headers),
  });

  if (!decision.allowed) {
    const blocked = NextResponse.json(
      {
        error: decision.reason || "Request blocked by MASTER AI Security Firewall.",
        rule: decision.rule || "FIREWALL_BLOCKED",
      },
      { status: decision.status }
    );
    if (decision.retryAfterSeconds) {
      blocked.headers.set("Retry-After", String(decision.retryAfterSeconds));
    }
    if (typeof decision.rateLimit === "number") {
      blocked.headers.set("X-RateLimit-Limit", String(decision.rateLimit));
      blocked.headers.set("X-RateLimit-Remaining", "0");
    }
    return applySecurityHeaders(blocked);
  }

  const nextRes = NextResponse.next();
  if (typeof decision.rateLimit === "number") {
    nextRes.headers.set("X-RateLimit-Limit", String(decision.rateLimit));
    nextRes.headers.set(
      "X-RateLimit-Remaining",
      String(decision.rateRemaining ?? decision.rateLimit)
    );
  }
  return applySecurityHeaders(nextRes);
}

export const config = {
  matcher: ["/:path*"],
};

import { NextResponse } from "next/server";
import {
  checkAuthBruteForce,
  clearAuthFailures,
  extractClientIp,
  parseSafeJsonRequest,
  recordAuthFailure,
} from "@/lib/securityFirewall";
import {
  getVaultStatus,
  resetVaultPasskey,
  setupVaultPasskey,
  verifyVaultPasskey,
} from "@/lib/vaultStorage";

function isAuthorizedWorkspaceOrigin(req: Request): boolean {
  const clientTag = (req.headers.get("x-masterai-client") || "").trim();
  const secFetchSite = (req.headers.get("sec-fetch-site") || "").trim().toLowerCase();
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (clientTag === "masterai-studio" || secFetchSite === "same-origin") return true;
  if (origin && host) {
    try {
      return new URL(origin).host.toLowerCase() === host.toLowerCase();
    } catch {
      return false;
    }
  }
  return false;
}

export async function GET() {
  const status = await getVaultStatus();
  return NextResponse.json(status);
}

export async function POST(req: Request) {
  const parsed = await parseSafeJsonRequest<{
    action?: "setup" | "verify" | "reset";
    passkey?: string;
    currentPasskey?: string;
  }>(req, "/api/v1/security/vault", 16 * 1024);

  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error, rule: parsed.rule },
      { status: parsed.status }
    );
  }

  const clientIp = extractClientIp(req.headers);
  const brute = checkAuthBruteForce(clientIp, "vault");
  if (!brute.allowed) {
    return NextResponse.json(
      {
        error: `Too many failed vault attempts. Try again in ${brute.retryAfterSeconds}s.`,
        rule: "FIREWALL_BRUTE_FORCE_LOCKOUT",
      },
      {
        status: 429,
        headers: { "Retry-After": String(brute.retryAfterSeconds) },
      }
    );
  }

  const { action, passkey = "", currentPasskey } = parsed.data;
  if (action === "setup") {
    const res = await setupVaultPasskey(passkey, currentPasskey);
    if (!res.ok) {
      if (res.status === 403) recordAuthFailure(clientIp, "vault");
      return NextResponse.json({ error: res.error }, { status: res.status });
    }
    clearAuthFailures(clientIp, "vault");
    return NextResponse.json(res);
  }

  if (action === "verify") {
    const res = await verifyVaultPasskey(passkey);
    if (!res.ok) {
      recordAuthFailure(clientIp, "vault");
      return NextResponse.json({ error: res.error }, { status: res.status });
    }
    clearAuthFailures(clientIp, "vault");
    return NextResponse.json(res);
  }

  if (action === "reset") {
    if (!isAuthorizedWorkspaceOrigin(req)) {
      return NextResponse.json(
        { error: "Passkey reset requires an authorized same-origin workspace session." },
        { status: 403 }
      );
    }
    const res = await resetVaultPasskey(passkey);
    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: res.status });
    }
    return NextResponse.json(res);
  }

  return NextResponse.json(
    { error: "Specify action: setup, verify, or reset." },
    { status: 400 }
  );
}

import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  checkAuthBruteForce,
  clearAuthFailures,
  extractClientIp,
  parseSafeJsonRequest,
  recordAuthFailure,
  signAuthSessionToken,
  verifyAuthSessionToken,
} from "@/lib/securityFirewall";
import { readStore, updateStore } from "@/lib/storage";

const COOKIE_NAME = "masterai_session";
const ACCESS_CONFIG_PATH = path.join(process.cwd(), "data", "master-ai-access.json");

interface WorkspaceAccessConfig {
  pinSalt: string;
  pinHash: string;
  updatedAt: string;
}

let memoryAccessConfig: WorkspaceAccessConfig | null = null;

async function readAccessConfig(): Promise<WorkspaceAccessConfig | null> {
  if (memoryAccessConfig) return memoryAccessConfig;
  try {
    const raw = await fs.readFile(ACCESS_CONFIG_PATH, "utf-8");
    const parsed = JSON.parse(raw) as WorkspaceAccessConfig;
    if (parsed?.pinSalt && parsed?.pinHash) {
      memoryAccessConfig = parsed;
      return parsed;
    }
  } catch {
    // Open access mode by default until owner sets an optional PIN
  }
  return null;
}

async function writeAccessConfig(cfg: WorkspaceAccessConfig | null): Promise<void> {
  memoryAccessConfig = cfg;
  try {
    if (!cfg) {
      await fs.unlink(ACCESS_CONFIG_PATH).catch(() => {});
      return;
    }
    await fs.mkdir(path.dirname(ACCESS_CONFIG_PATH), { recursive: true });
    await fs.writeFile(ACCESS_CONFIG_PATH, JSON.stringify(cfg, null, 2), "utf-8");
  } catch {
    // Fallback cleanly to memory on read-only hosts
  }
}

function hashPin(pin: string, salt: string): string {
  return crypto.scryptSync(pin, salt, 32).toString("hex");
}

function parseCookieHeader(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const eq = part.indexOf("=");
    if (eq <= 0) continue;
    const k = part.slice(0, eq).trim();
    if (k === name) {
      return decodeURIComponent(part.slice(eq + 1).trim());
    }
  }
  return null;
}

export async function GET(req: Request) {
  const token = parseCookieHeader(req.headers.get("cookie"), COOKIE_NAME);
  const claims = verifyAuthSessionToken(token);
  const accessCfg = await readAccessConfig();
  const store = await readStore();

  return NextResponse.json({
    authenticated: Boolean(claims),
    pinProtected: Boolean(accessCfg),
    user: claims
      ? {
          name: claims.name,
          email: claims.email || "",
          role: claims.role,
          level: claims.level || "btech",
          expiresAt: new Date(claims.exp * 1000).toISOString(),
        }
      : {
          name: store.learnerName,
          email: "",
          role: "learner" as const,
          level: "btech",
          expiresAt: null,
        },
  });
}

export async function POST(req: Request) {
  const parsed = await parseSafeJsonRequest<{
    action?: "login" | "guest" | "logout" | "set-pin" | "clear-pin";
    name?: string;
    email?: string;
    level?: string;
    pin?: string;
  }>(req, "/api/v1/auth", 16 * 1024);

  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error, rule: parsed.rule },
      { status: parsed.status }
    );
  }

  const clientIp = extractClientIp(req.headers);
  const brute = checkAuthBruteForce(clientIp, "auth");
  if (!brute.allowed) {
    return NextResponse.json(
      {
        error: `Too many failed access attempts. Retry in ${brute.retryAfterSeconds}s.`,
        rule: "FIREWALL_BRUTE_FORCE_LOCKOUT",
      },
      { status: 429, headers: { "Retry-After": String(brute.retryAfterSeconds) } }
    );
  }

  const { action, name = "", email = "", level = "btech", pin = "" } = parsed.data;
  const isSecure = req.headers.get("x-forwarded-proto") === "https";

  if (action === "logout") {
    const res = NextResponse.json({ authenticated: false });
    res.cookies.set(COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecure,
      path: "/",
      maxAge: 0,
    });
    return res;
  }

  if (action === "set-pin") {
    const cleanPin = pin.trim();
    if (cleanPin.length < 4 || cleanPin.length > 32) {
      return NextResponse.json(
        { error: "Access PIN must be 4–32 characters." },
        { status: 400 }
      );
    }
    const salt = crypto.randomBytes(16).toString("hex");
    await writeAccessConfig({
      pinSalt: salt,
      pinHash: hashPin(cleanPin, salt),
      updatedAt: new Date().toISOString(),
    });
    clearAuthFailures(clientIp, "auth");
    return NextResponse.json({ ok: true, pinProtected: true });
  }

  if (action === "clear-pin") {
    await writeAccessConfig(null);
    return NextResponse.json({ ok: true, pinProtected: false });
  }

  if (action === "login" || action === "guest") {
    const accessCfg = await readAccessConfig();
    if (accessCfg) {
      const provided = hashPin(pin.trim(), accessCfg.pinSalt);
      if (
        !pin.trim() ||
        !crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(accessCfg.pinHash))
      ) {
        recordAuthFailure(clientIp, "auth");
        return NextResponse.json(
          { error: "Invalid workspace access PIN." },
          { status: 403 }
        );
      }
    }

    const cleanName =
      name.trim().slice(0, 60) || (action === "guest" ? "Guest Learner" : "Learner");
    const cleanEmail = email.trim().slice(0, 120);
    const cleanLevel = level.trim().slice(0, 24) || "btech";
    const role = action === "guest" ? "guest" : "learner";

    clearAuthFailures(clientIp, "auth");
    await updateStore((state) => {
      state.learnerName = cleanName;
      return state;
    });

    const token = signAuthSessionToken({
      name: cleanName,
      email: cleanEmail || undefined,
      role,
      level: cleanLevel,
    });

    const res = NextResponse.json({
      authenticated: true,
      pinProtected: Boolean(accessCfg),
      user: {
        name: cleanName,
        email: cleanEmail,
        role,
        level: cleanLevel,
      },
    });

    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecure,
      path: "/",
      maxAge: 7 * 24 * 3600,
    });
    return res;
  }

  return NextResponse.json(
    { error: "Specify action: login, guest, logout, set-pin, or clear-pin." },
    { status: 400 }
  );
}

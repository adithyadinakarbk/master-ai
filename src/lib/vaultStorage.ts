import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

interface VaultStoreRecord {
  salt: string;
  hash: string;
  updatedAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const VAULT_PATH = path.join(DATA_DIR, "master-ai-vault.json");
const SESSION_SECRET = crypto.randomBytes(24).toString("hex");

let memoryVault: VaultStoreRecord | null = null;
const UNLOCK_TOKENS = new Map<string, number>();

function hashPasskey(passkey: string, salt: string): string {
  return crypto.scryptSync(passkey, salt, 32).toString("hex");
}

function maskKeyValue(raw?: string): string {
  const val = (raw || "").trim();
  if (!val) return "Not Configured";
  if (val.length <= 10) return "••••••••";
  return `${val.slice(0, 6)}••••••••${val.slice(-4)}`;
}

async function readVaultRecord(): Promise<VaultStoreRecord | null> {
  if (memoryVault) return memoryVault;
  try {
    const raw = await fs.readFile(VAULT_PATH, "utf-8");
    const parsed = JSON.parse(raw) as VaultStoreRecord;
    if (parsed?.salt && parsed?.hash) {
      memoryVault = parsed;
      return parsed;
    }
  } catch {
    // Vault not initialized yet
  }
  return null;
}

async function writeVaultRecord(rec: VaultStoreRecord): Promise<void> {
  memoryVault = rec;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(VAULT_PATH, JSON.stringify(rec, null, 2), "utf-8");
  } catch {
    // Fallback cleanly to in-memory vault on read-only hosts
  }
}

export async function getVaultStatus() {
  const rec = await readVaultRecord();
  return {
    passkeySet: Boolean(rec),
    updatedAt: rec?.updatedAt || null,
  };
}

export async function setupVaultPasskey(passkey: string, currentPasskey?: string) {
  const clean = passkey.trim();
  if (clean.length < 6 || clean.length > 64) {
    return {
      ok: false as const,
      status: 400,
      error: "Passkey must be between 6 and 64 characters.",
    };
  }

  const existing = await readVaultRecord();
  if (existing) {
    if (!currentPasskey) {
      return {
        ok: false as const,
        status: 403,
        error: "Enter your current passkey before updating the vault passkey.",
      };
    }
    const checkHash = hashPasskey(currentPasskey.trim(), existing.salt);
    if (!crypto.timingSafeEqual(Buffer.from(checkHash), Buffer.from(existing.hash))) {
      return {
        ok: false as const,
        status: 403,
        error: "Current passkey is incorrect.",
      };
    }
  }

  const salt = crypto.randomBytes(16).toString("hex");
  const hash = hashPasskey(clean, salt);
  await writeVaultRecord({
    salt,
    hash,
    updatedAt: new Date().toISOString(),
  });

  const token = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(`${Date.now()}-${Math.random()}`)
    .digest("hex");
  UNLOCK_TOKENS.set(token, Date.now() + 10 * 60 * 1000);

  return {
    ok: true as const,
    vaultToken: token,
    fingerprints: getMaskedServerKeyFingerprints(),
  };
}

export async function verifyVaultPasskey(passkey: string) {
  const rec = await readVaultRecord();
  if (!rec) {
    return {
      ok: false as const,
      status: 400,
      error: "No passkey set yet. Create a vault passkey first.",
    };
  }
  const clean = passkey.trim();
  if (!clean) {
    return {
      ok: false as const,
      status: 400,
      error: "Passkey cannot be empty.",
    };
  }

  const checkHash = hashPasskey(clean, rec.salt);
  const valid =
    checkHash.length === rec.hash.length &&
    crypto.timingSafeEqual(Buffer.from(checkHash), Buffer.from(rec.hash));

  if (!valid) {
    return {
      ok: false as const,
      status: 403,
      error: "Invalid passkey. Access to API keys remains locked.",
    };
  }

  const token = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(`${Date.now()}-${Math.random()}`)
    .digest("hex");
  UNLOCK_TOKENS.set(token, Date.now() + 10 * 60 * 1000);

  return {
    ok: true as const,
    vaultToken: token,
    fingerprints: getMaskedServerKeyFingerprints(),
  };
}

export async function resetVaultPasskey(newPasskey: string) {
  const clean = newPasskey.trim();
  if (clean.length < 6 || clean.length > 64) {
    return {
      ok: false as const,
      status: 400,
      error: "New passkey must be between 6 and 64 characters.",
    };
  }

  const salt = crypto.randomBytes(16).toString("hex");
  const hash = hashPasskey(clean, salt);
  await writeVaultRecord({
    salt,
    hash,
    updatedAt: new Date().toISOString(),
  });

  const token = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(`${Date.now()}-${Math.random()}`)
    .digest("hex");
  UNLOCK_TOKENS.set(token, Date.now() + 10 * 60 * 1000);

  return {
    ok: true as const,
    vaultToken: token,
    fingerprints: getMaskedServerKeyFingerprints(),
  };
}

export function getMaskedServerKeyFingerprints() {
  return [
    {
      id: "gemini",
      label: "GEMINI_API_KEY (Server)",
      masked: maskKeyValue(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY),
      configured: Boolean((process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "").trim()),
    },
    {
      id: "groq",
      label: "GROQ_API_KEY (Server)",
      masked: maskKeyValue(process.env.GROQ_API_KEY),
      configured: Boolean((process.env.GROQ_API_KEY || "").trim()),
    },
    {
      id: "openai",
      label: "OPENAI_API_KEY (Server)",
      masked: maskKeyValue(process.env.OPENAI_API_KEY),
      configured: Boolean((process.env.OPENAI_API_KEY || "").trim()),
    },
  ];
}

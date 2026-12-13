import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  SECURITY_HEADERS,
  checkRateLimit,
  inspectIncomingRequest,
  inspectJsonPayload,
  resetFirewallStateForTests,
} from "../src/lib/securityFirewall.ts";
import { getAcademicBand } from "../src/lib/academicLadder.ts";
import { TEAM_MEMBERS, WEBSITE_BRIEFING } from "../src/lib/teamData.ts";
import { getMultiProviderStatus } from "../src/lib/aiEngine.ts";
import {
  parseVoiceCommand,
  resolveInstantVoiceUtility,
  safeEvaluateArithmetic,
} from "../src/lib/voiceCommands.ts";
import { resetVaultPasskey, verifyVaultPasskey } from "../src/lib/vaultStorage.ts";

describe("MASTER AI — Security Firewall, UG/PG/PhD Courses & Team Catalog", () => {
  it("enforces hardened HTTP security headers including CSP, X-Frame-Options, and nosniff", () => {
    assert.ok(SECURITY_HEADERS["Content-Security-Policy"].includes("frame-ancestors 'none'"));
    assert.equal(SECURITY_HEADERS["X-Frame-Options"], "DENY");
    assert.equal(SECURITY_HEADERS["X-Content-Type-Options"], "nosniff");
    assert.equal(SECURITY_HEADERS["X-MasterAI-Firewall"], "active");
  });

  it("blocks path traversal, scanner user-agents, URL XSS, and CSRF origin mismatch", () => {
    resetFirewallStateForTests();

    const traversal = inspectIncomingRequest({
      method: "GET",
      pathname: "/../../.env",
      search: "",
      userAgent: "Mozilla/5.0",
      origin: null,
      host: "localhost:3000",
      contentLength: 0,
      clientIp: "10.0.0.1",
    });
    assert.equal(traversal.allowed, false);
    assert.equal(traversal.status, 403);

    const scanner = inspectIncomingRequest({
      method: "GET",
      pathname: "/api/v1/health",
      search: "",
      userAgent: "sqlmap/1.7",
      origin: null,
      host: "localhost:3000",
      contentLength: 0,
      clientIp: "10.0.0.2",
    });
    assert.equal(scanner.allowed, false);
    assert.equal(scanner.status, 403);

    const urlXss = inspectIncomingRequest({
      method: "GET",
      pathname: "/",
      search: "?q=<script>alert(1)</script>",
      userAgent: "Mozilla/5.0",
      origin: null,
      host: "localhost:3000",
      contentLength: 0,
      clientIp: "10.0.0.3",
    });
    assert.equal(urlXss.allowed, false);
    assert.equal(urlXss.status, 403);

    const csrf = inspectIncomingRequest({
      method: "POST",
      pathname: "/api/v1/profile",
      search: "",
      userAgent: "Mozilla/5.0",
      origin: "https://evil-attacker.example",
      host: "localhost:3000",
      contentLength: 64,
      clientIp: "10.0.0.4",
    });
    assert.equal(csrf.allowed, false);
    assert.equal(csrf.status, 403);
    assert.equal(csrf.rule, "FIREWALL_CSRF_ORIGIN_MISMATCH");
  });

  it("blocks prototype pollution & script injection while allowing genuine STEM educational questions", () => {
    const polluted = JSON.parse('{"__proto__":{"polluted":true}}');
    const protoCheck = inspectJsonPayload(polluted, "/api/v1/profile");
    assert.equal(protoCheck.allowed, false);
    assert.equal(protoCheck.rule, "FIREWALL_PROTOTYPE_POLLUTION");

    const xssCheck = inspectJsonPayload(
      { message: "<script>fetch('https://evil.test')</script>" },
      "/api/v1/tutor/chat"
    );
    assert.equal(xssCheck.allowed, false);
    assert.equal(xssCheck.rule, "FIREWALL_XSS_PAYLOAD");

    const validStem = inspectJsonPayload(
      { message: "Explain SQL INNER JOIN and solve x < 4 for real x." },
      "/api/v1/tutor/chat"
    );
    assert.equal(validStem.allowed, true);
  });

  it("enforces sliding-window API rate limits cleanly", () => {
    resetFirewallStateForTests();
    const now = 1_700_000_000_000;
    for (let i = 0; i < 3; i += 1) {
      assert.equal(checkRateLimit("10.0.0.99", "/api/v1/solve", now + i, 3).allowed, true);
    }
    const blocked = checkRateLimit("10.0.0.99", "/api/v1/solve", now + 10, 3);
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterSeconds >= 1);
  });

  it("includes comprehensive UG, PG, and PhD courses and all 4 team members", () => {
    const ug = getAcademicBand("btech");
    const pg = getAcademicBand("mtech");
    const phd = getAcademicBand("phd");

    assert.ok(ug.subjects.length >= 8);
    assert.ok(pg.subjects.length >= 7);
    assert.ok(phd.subjects.length >= 6);

    const names = TEAM_MEMBERS.map((m) => m.name);
    assert.deepEqual(names, [
      "Rita Prabha",
      "Adithya Dinakar",
      "Ajay Kateri",
      "Suchir",
    ]);
    assert.ok(WEBSITE_BRIEFING.overview.length > 80);
  });

  it("wires Groq AI provider status, runtime keys, and voice switching commands", () => {
    const status = getMultiProviderStatus({ groq: "gsk_test_key_123" });
    const groqEntry = status.find((p) => p.id === "groq");
    assert.ok(groqEntry);
    assert.equal(groqEntry.configured, true);

    const cmd = parseVoiceCommand("switch to groq explain Dijkstra");
    assert.equal(cmd.type, "switch_engine");
    if (cmd.type === "switch_engine") {
      assert.equal(cmd.engine, "groq");
      assert.equal(cmd.trailingPrompt, "explain Dijkstra");
    }

    const duplexOn = parseVoiceCommand("duplex on");
    assert.deepEqual(duplexOn, { type: "duplex", enabled: true });

    assert.equal(safeEvaluateArithmetic("(24 * 12) + 12"), 300);
    assert.equal(safeEvaluateArithmetic("process.exit()"), null);

    const mathUtil = resolveInstantVoiceUtility("what is 24 * 12?");
    assert.equal(mathUtil?.utilityType, "arithmetic");
    assert.ok(mathUtil?.reply.includes("288"));

    const timeUtil = resolveInstantVoiceUtility("what time is it?");
    assert.equal(timeUtil?.utilityType, "time");

    // Ensure real STEM prompts pass straight through to Multi-AI backend
    assert.equal(resolveInstantVoiceUtility("explain conditional statement with example"), null);
  });

  it("secures Passkey Vault reset & verification with salted scrypt", async () => {
    const res = await resetVaultPasskey("masterai2026");
    assert.equal(res.ok, true);
    const bad = await verifyVaultPasskey("wrong-passkey");
    assert.equal(bad.ok, false);
    assert.equal(bad.status, 403);
    const ok = await verifyVaultPasskey("masterai2026");
    assert.equal(ok.ok, true);
  });
});

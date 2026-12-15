import type { AssessmentQuestion, QuestionTier } from "../types.ts";
import { buildChoiceQuestion, numericDistractors, TIER_PLAN } from "./helpers.ts";

function genSecCrypto(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  if (tier === "foundation") {
    const items = [
      {
        prompt: "What is the critical functional difference between AES-256 encryption and SHA-256 cryptographic hashing?",
        correct: "AES-256 is reversible with the secret key (confidentiality); SHA-256 is a one-way deterministic digest (integrity)",
        distractors: [
          "SHA-256 can be reversed back to plaintext using a public key",
          "AES-256 deletes keys immediately after hashing passwords",
          "Both produce fixed 256-bit hashes without keys",
        ],
        hint: "Encryption must decrypt; hashing must be pre-image irreversible.",
        explanation: "Symmetric AEAD ciphers like AES-256-GCM preserve confidentiality reversibly; SHA-256 verifies integrity without decryption.",
      },
      {
        prompt: "Why MUST password hashes use unique per-user random salts alongside slow memory-hard KDFs like Argon2id or scrypt?",
        correct: "Unique salts defeat precomputed rainbow tables and identical-password detection while memory hardness throttles GPU brute force",
        distractors: [
          "Salts double the user's password length visibly in browser logs",
          "Slow KDFs turn asymmetric RSA keys into Base64 strings",
          "Salts let servers decrypt plaintext passwords for email support",
        ],
        hint: "Think rainbow tables (salting) + GPU cracking speed (memory-hard work factor).",
        explanation: "Salted Argon2id/scrypt ensures unique digests even for identical passwords and enforces high cracking cost.",
      },
      {
        prompt: "Why do TLS 1.3 and modern encrypted protocols use ECDHE + AES-GCM instead of encrypting full gigabyte files with RSA directly?",
        correct: "Asymmetric ECDHE safely negotiates a fresh ephemeral session key with forward secrecy, then symmetric AES-GCM encrypts bulk data fast",
        distractors: [
          "RSA cannot verify digital signatures",
          "AES-GCM requires zero shared secrets at all",
          "ECDHE runs 100x faster than AES on raw video streams",
        ],
        hint: "Asymmetric for key exchange/auth + symmetric for bulk throughput.",
        explanation: "Hybrid cryptography pairs ECDHE ephemeral key agreement with hardware-accelerated AES-GCM symmetric encryption.",
      },
    ];
    const item = items[i % items.length];
    return buildChoiceQuestion({
      id,
      topicId: "sec-crypto",
      tier,
      rotateIndex: i,
      prompt: `[Foundation #${i}] ${item.prompt}`,
      correctAnswer: item.correct,
      distractors: item.distractors,
      hint: item.hint,
      explanation: item.explanation,
      misconceptionNote: "Encoding (Base64/Hex) provides zero secrecy; only proper authenticated encryption or salted KDFs protect secrets.",
    });
  }

  if (tier === "application") {
    const bits = [128, 192, 256][i % 3];
    const rounds = bits === 128 ? 10 : bits === 192 ? 12 : 14;
    return buildChoiceQuestion({
      id,
      topicId: "sec-crypto",
      tier,
      rotateIndex: i,
      prompt: `How many internal transformation rounds does standard AES-${bits} perform on each 128-bit state block?`,
      correctAnswer: `${rounds} rounds`,
      distractors: numericDistractors(rounds, "rounds", 0),
      hint: "AES uses 10 rounds for 128-bit keys, 12 for 192-bit, and 14 for 256-bit.",
      explanation: `AES-${bits} executes ${rounds} rounds on 128-bit (16-byte) blocks.`,
      misconceptionNote: "Key sizes vary (128/192/256 bits) while AES block size is always fixed at 128 bits.",
    });
  }

  if (tier === "synthesis") {
    const items = [
      {
        prompt: "Why does AES-GCM strictly forbid ever reusing the same (Key, Nonce/IV) pair across two messages?",
        correct: "Nonce reuse cancels the keystream under XOR, leaking plaintext XOR differences and forging the GHASH authentication key H",
        distractors: [
          "Nonce reuse doubles bandwidth consumption",
          "GCM mode converts SHA-256 back into MD5",
          "AES-GCM fails to pad inputs under 1 KB",
        ],
        hint: "CTR mode keystream + GMAC key forgery hazard.",
        explanation: "With AES-GCM, repeating an IV/nonce under the same key completely breaks both confidentiality and integrity.",
      },
      {
        prompt: "Why should secret HMAC or passkey hash comparisons use constant-time `crypto.timingSafeEqual` instead of `===`?",
        correct: "String `===` exits on the first mismatched byte, allowing attackers to recover secrets byte-by-byte via statistical timing side channels",
        distractors: [
          "`===` refuses to compare hexadecimal strings",
          "timingSafeEqual encrypts the database on disk",
          "`===` truncates buffers to 8 bytes",
        ],
        hint: "Consider early-exit microsecond variance.",
        explanation: "Constant-time comparison runs identically regardless of where bytes differ.",
      },
    ];
    const item = items[i % items.length];
    return buildChoiceQuestion({
      id,
      topicId: "sec-crypto",
      tier,
      rotateIndex: i,
      prompt: `[Synthesis #${i}] ${item.prompt}`,
      correctAnswer: item.correct,
      distractors: item.distractors,
      hint: item.hint,
      explanation: item.explanation,
      misconceptionNote: "Use authenticated encryption (AEAD) with unique nonces and timing-safe checks.",
    });
  }

  // challenge: RSA key math small numeric practice
  const p = [5, 7, 11][i % 3];
  const q = [11, 13, 17][i % 3];
  const phi = (p - 1) * (q - 1);
  return buildChoiceQuestion({
    id,
    topicId: "sec-crypto",
    tier,
    rotateIndex: i,
    prompt: `In toy RSA key generation with distinct primes p = ${p} and q = ${q}, what is Euler's totient phi(n) used to find d = e^(-1) mod phi(n)?`,
    correctAnswer: `${phi}`,
    distractors: [`${p * q}`, `${phi + 1}`, `${p + q}`],
    hint: "Compute phi(p*q) = (p - 1) * (q - 1).",
    explanation: `phi(${p * q}) = (${p} - 1) * (${q} - 1) = ${p - 1} * ${q - 1} = ${phi}.`,
    misconceptionNote: "Never use n = p*q directly as the modulus for computing d; use phi(n) or lambda(n).",
  });
}

function genSecAppSec(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const items = [
    {
      prompt: "Which defense eliminates SQL Injection fundamentally at the query driver level?",
      correct: "Parameterized queries / prepared statements separating SQL syntax from bound user parameter data",
      distractors: [
        "Escaping single quotes client-side in JavaScript only",
        "Renaming database tables every Sunday",
        "Hiding API routes behind Base64 URL encoding",
      ],
      hint: "Keep SQL parse tree fixed before user input binds.",
      explanation: "Prepared statements ensure user values can never alter SQL command structure.",
    },
    {
      prompt: "How does Same-Origin header verification (`Origin` matching `Host`) mitigate Cross-Site Request Forgery (CSRF) alongside `SameSite=Lax` cookies?",
      correct: "Malicious third-party sites sending state-changing POST requests attach their attacker `Origin` and get rejected with HTTP 403",
      distractors: [
        "It encrypts localStorage tokens using RSA-4096",
        "It disables HTTPS certificate validation",
        "It removes Content-Type headers from GET images",
      ],
      hint: "Browser-enforced `Origin` cannot be spoofed by attacker frontend JavaScript.",
      explanation: "Validating Origin / Sec-Fetch-Site plus anti-CSRF tokens stops forged cross-site mutations.",
    },
    {
      prompt: "Why does `script-src 'self'` in a Content-Security-Policy (CSP) header dramatically contain Stored/Reflected XSS blast radius?",
      correct: "It forbids execution of injected inline `<script>` tags and external untrusted script origins in the browser",
      distractors: [
        "It prevents SQL syntax errors on PostgreSQL servers",
        "It forces every user to rotate passwords every 5 minutes",
        "It compresses CSS stylesheets over HTTP/3",
      ],
      hint: "CSP whitelists allowed script execution sources inside the browser.",
      explanation: "Strict CSP + DOM escaping neutralizes inline script payload execution.",
    },
    {
      prompt: "Why should JSON body validators explicitly reject keys named `__proto__`, `constructor`, and `prototype`?",
      correct: "To block Prototype Pollution attacks that could inject properties onto Object.prototype across Node.js objects",
      distractors: [
        "Because JSON does not allow string keys longer than 8 characters",
        "To speed up CSS flexbox rendering",
        "Because HTTPS automatically drops nested JSON keys",
      ],
      hint: "Recursive object merges on untrusted JSON can mutate shared prototypes.",
      explanation: "Filtering prototype keys recursively in request firewalls prevents privilege/logic tampering.",
    },
    {
      prompt: "Which SSRF (Server-Side Request Forgery) risk occurs if a backend fetches arbitrary user-supplied URLs without IP filtering?",
      correct: "Attackers can probe internal localhost services or cloud metadata endpoints like 169.254.169.254",
      distractors: [
        "Users gain physical BIOS access over Wi-Fi",
        "Browser dark-mode CSS stops loading",
        "AES-GCM keys shrink to 8 bits",
      ],
      hint: "Think cloud IAM metadata IPs & private RFC1918 ranges reachable only from inside the server VPC.",
      explanation: "Allowlist hosts and block loopback, link-local (169.254.x.x), and private CIDR blocks cleanly.",
    },
  ];
  const item = items[i % items.length];
  const prefix =
    tier === "foundation"
      ? `[OWASP Core #${i}]`
      : tier === "application"
      ? `[AppSec Drill #${i}]`
      : tier === "synthesis"
      ? `[WAF Architecture #${i}]`
      : `[Security Audit #${i}]`;

  return buildChoiceQuestion({
    id,
    topicId: "sec-appsec",
    tier,
    rotateIndex: i,
    prompt: `${prefix} ${item.prompt}`,
    correctAnswer: item.correct,
    distractors: item.distractors,
    hint: item.hint,
    explanation: item.explanation,
    misconceptionNote: "Client-side validation improves UX only; real security controls MUST run server-side.",
  });
}

function genSecZeroTrust(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  if (tier === "application" || tier === "challenge") {
    const limit = 20 + (i % 4) * 10;
    const reqNum = limit + 1;
    return buildChoiceQuestion({
      id,
      topicId: "sec-zero-trust",
      tier,
      rotateIndex: i,
      prompt: `A sliding-window API firewall allows ${limit} requests per 60s per client IP. When request #${reqNum} arrives within the same 60s window, which HTTP status code and header should return?`,
      correctAnswer: "HTTP 429 Too Many Requests with Retry-After",
      distractors: [
        "HTTP 200 OK with truncated JSON",
        "HTTP 301 Moved Permanently",
        "HTTP 500 Internal Server Error with stack trace",
      ],
      hint: "Standard RFC 6585 rate-limiting response.",
      explanation: `Request #${reqNum} > limit ${limit} triggers HTTP 429 + Retry-After without leaking server internals.`,
      misconceptionNote: "Never expose internal stack traces or API keys in error responses.",
    });
  }

  const scenarios = [
    {
      prompt: "What core principle defines Zero-Trust Architecture ('Never Trust, Always Verify')?",
      correct: "No request is trusted automatically by network location; every call must be authenticated, authorized per least privilege, and inspected",
      distractors: [
        "Trust every request once it passes an office Wi-Fi router",
        "Disable TLS internally to maximize microservice latency",
        "Grant admin root roles by default inside private subnets",
      ],
      hint: "Eliminate implicit perimeter trust.",
      explanation: "Zero-Trust applies identity, device posture, mTLS, and least-privilege checks inside and outside the perimeter.",
    },
    {
      prompt: "Why must provider credentials (GEMINI_API_KEY, OPENAI_API_KEY, GROQ_API_KEY) NEVER be prefixed with `NEXT_PUBLIC_`?",
      correct: "`NEXT_PUBLIC_*` vars are bundled into browser JavaScript where any visitor can steal and abuse your paid API keys",
      distractors: [
        "`NEXT_PUBLIC_` variables cannot contain underscores",
        "Browsers automatically hash `NEXT_PUBLIC_` variables with Argon2",
        "Vercel blocks server routes from reading non-public env vars",
      ],
      hint: "Client bundle = public source code.",
      explanation: "Secrets belong strictly in server-side runtime environment variables accessed only via authenticated API routes.",
    },
    {
      prompt: "How does Mutual TLS (mTLS) improve security between internal API gateways and backend services over one-way TLS?",
      correct: "Both client service and server service present X.509 certificates and authenticate each other cryptographically",
      distractors: [
        "mTLS removes encryption certificates completely",
        "mTLS allows anonymous HTTP/1.0 traffic",
        "mTLS compresses PNG images automatically",
      ],
      hint: "Mutual = bidirectional certificate verification.",
      explanation: "mTLS binds strong cryptographic workload identity to both ends of every service-to-service connection.",
    },
  ];
  const item = scenarios[i % scenarios.length];
  return buildChoiceQuestion({
    id,
    topicId: "sec-zero-trust",
    tier,
    rotateIndex: i,
    prompt: `[${tier.toUpperCase()} #${i}] ${item.prompt}`,
    correctAnswer: item.correct,
    distractors: item.distractors,
    hint: item.hint,
    explanation: item.explanation,
    misconceptionNote: "Combine edge WAF + server rate limiting + strict header policies (CSP, HSTS, X-Frame-Options: DENY).",
  });
}

function genSecNetworks(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  if (tier === "foundation") {
    const items = [
      {
        prompt: "Which OSI Layer handles IP logical addressing and packet routing (L3) vs MAC physical-link framing (L2)?",
        correct: "Layer 3 (Network Layer) handles IP routing; Layer 2 (Data Link Layer) handles MAC frames",
        distractors: [
          "Layer 4 handles MAC addresses; Layer 7 handles IP routing",
          "Layer 1 handles TLS encryption; Layer 2 handles HTTP DNS queries",
          "Layer 6 handles Ethernet switching; Layer 3 handles cables",
        ],
        hint: "Please Do Not Throw Sausage Pizza Away: L1 Physical, L2 Data Link (MAC), L3 Network (IP), L4 Transport (TCP/UDP).",
        explanation: "Routers forward IP packets at L3; switches forward Ethernet frames via MAC tables at L2.",
      },
      {
        prompt: "What exact 3-packet sequence establishes a reliable TCP connection?",
        correct: "SYN -> SYN-ACK -> ACK",
        distractors: [
          "ACK -> SYN -> FIN",
          "UDP -> DNS -> RST",
          "GET -> POST -> 200 OK",
        ],
        hint: "Client synchronizes, server acknowledges+synchronizes, client acknowledges.",
        explanation: "The TCP 3-way handshake synchronizes initial sequence numbers and negotiates window parameters cleanly.",
      },
      {
        prompt: "Which protocol maps human-readable domains like `master-ai-nu.vercel.app` to IP addresses, and which standard ports serve DNS vs HTTPS?",
        correct: "DNS maps domains to IPs (port 53); HTTPS serves TLS-encrypted HTTP (port 443)",
        distractors: [
          "ARP maps domains to IPs (port 22); HTTPS uses port 21",
          "DHCP serves web pages on port 80; DNS uses port 3389",
          "BGP translates domains on port 443; SSH uses port 53",
        ],
        hint: "DNS = port 53, HTTP = 80, HTTPS = 443, SSH = 22.",
        explanation: "DNS resolves hostnames on port 53 while HTTPS encrypts web traffic via TLS on TCP port 443.",
      },
    ];
    const s = items[i % items.length];
    return buildChoiceQuestion({
      id,
      topicId: "sec-networks",
      tier,
      rotateIndex: i,
      prompt: `[Networks Foundation #${i}] ${s.prompt}`,
      correctAnswer: s.correct,
      distractors: s.distractors,
      hint: s.hint,
      explanation: s.explanation,
      misconceptionNote: "Distinguish TCP (reliable ordered stream, L4) from IP (best-effort packet routing, L3).",
    });
  }

  if (tier === "application" || tier === "challenge") {
    const cidrs = [
      { prefix: 24, hosts: 254, mask: "255.255.255.0" },
      { prefix: 25, hosts: 126, mask: "255.255.255.128" },
      { prefix: 26, hosts: 62, mask: "255.255.255.192" },
      { prefix: 27, hosts: 30, mask: "255.255.255.224" },
      { prefix: 28, hosts: 14, mask: "255.255.255.240" },
      { prefix: 29, hosts: 6, mask: "255.255.255.248" },
    ];
    const c = cidrs[i % cidrs.length];
    if (tier === "application") {
      return buildChoiceQuestion({
        id,
        topicId: "sec-networks",
        tier,
        rotateIndex: i,
        prompt: `How many USABLE IPv4 host addresses exist inside an IPv4 /${c.prefix} CIDR subnet (${c.mask}) after subtracting network and broadcast addresses?`,
        correctAnswer: `${c.hosts} usable hosts`,
        distractors: [
          `${c.hosts + 2} usable hosts`,
          `${c.hosts * 2} usable hosts`,
          `${Math.max(2, c.hosts - 4)} usable hosts`,
        ],
        hint: `Compute 2^(32 - ${c.prefix}) - 2.`,
        explanation: `With ${32 - c.prefix} host bits, 2^${32 - c.prefix} - 2 = ${c.hosts + 2} - 2 = ${c.hosts} usable host IPs.`,
        misconceptionNote: "Always subtract 2 (network ID and broadcast IP) in standard IPv4 host subnets.",
      });
    }
    return buildChoiceQuestion({
      id,
      topicId: "sec-networks",
      tier,
      rotateIndex: i,
      prompt: `Which dotted-decimal IPv4 subnet mask corresponds exactly to CIDR prefix /${c.prefix}?`,
      correctAnswer: c.mask,
      distractors: cidrs.filter((x) => x.mask !== c.mask).slice(0, 3).map((x) => x.mask),
      hint: `Set the first ${c.prefix} bits to 1 (3 octets of 255 plus ${c.prefix - 24} high bits in the 4th octet).`,
      explanation: `/${c.prefix} keeps ${c.prefix - 24} leading bits on in the 4th octet -> ${c.mask}.`,
      misconceptionNote: "Verify bit weights from MSB to LSB: 128, 64, 32, 16, 8, 4, 2, 1.",
    });
  }

  // synthesis
  const netSynthesis = [
    {
      prompt: "How does TLS 1.3 improve handshake latency and security compared to TLS 1.2?",
      correct: "Removes obsolete static RSA/CBC ciphers, requires ephemeral PFS key exchange, and reduces full handshake to 1-RTT",
      distractors: [
        "Uses 0 encryption keys on LAN routers",
        "Drops all server certificates from HTTPS websites",
        "Increases full handshake latency to 4 round trips",
      ],
      hint: "Think 1-RTT + mandatory Perfect Forward Secrecy (ECDHE).",
      explanation: "TLS 1.3 eliminates legacy vulnerable ciphers and completes key exchange in 1 round-trip.",
    },
    {
      prompt: "How does DNSSEC protect users against DNS cache poisoning / spoofing attacks?",
      correct: "Cryptographically signs DNS resource records using asymmetric key hierarchies (RRSIG/DNSKEY) so resolvers verify authenticity",
      distractors: [
        "Replaces IPv4 addresses with MAC addresses",
        "Encrypts payload HTTP bodies at Layer 1",
        "Disables port 443 on edge firewalls",
      ],
      hint: "Integrity signatures for DNS answers.",
      explanation: "DNSSEC binds signed RRSIG records to zone DNSKEYs so forged DNS replies fail validation.",
    },
  ];
  const s = netSynthesis[i % netSynthesis.length];
  return buildChoiceQuestion({
    id,
    topicId: "sec-networks",
    tier,
    rotateIndex: i,
    prompt: `[Network Defense #${i}] ${s.prompt}`,
    correctAnswer: s.correct,
    distractors: s.distractors,
    hint: s.hint,
    explanation: s.explanation,
    misconceptionNote: "Layer 7 defense works alongside L3/L4 firewall ACLs and cryptographic DNS/TLS guarantees.",
  });
}

export function generateCybersecurityQuestions(topicId: string): AssessmentQuestion[] {
  const out: AssessmentQuestion[] = [];
  let seq = 0;

  for (const { tier, count } of TIER_PLAN) {
    for (let k = 0; k < count; k++) {
      seq += 1;
      const id = `${topicId}-${tier}-${k + 1}`;
      if (topicId === "sec-crypto") {
        out.push(genSecCrypto(tier, seq, id));
      } else if (topicId === "sec-appsec") {
        out.push(genSecAppSec(tier, seq, id));
      } else if (topicId === "sec-zero-trust") {
        out.push(genSecZeroTrust(tier, seq, id));
      } else {
        out.push(genSecNetworks(tier, seq, id));
      }
    }
  }
  return out;
}

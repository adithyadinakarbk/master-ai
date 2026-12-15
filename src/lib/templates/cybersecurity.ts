import type { SubjectTemplate } from "../types.ts";

export const CYBERSECURITY_TEMPLATE: SubjectTemplate = {
  key: "cybersecurity",
  title: "Cybersecurity & Networks",
  subtitle: "Cryptography, Zero-Trust Architecture, Firewalls & OWASP AppSec",
  badge: "Cyber & Networks • 4 Topics",
  accentColor: "lime",
  iconName: "Cog",
  defaultGoal: "Design hardened systems using applied cryptography, network defense, and OWASP security best practices.",
  recommendedExamId: "exam-cybersecurity",
  chapters: [
    {
      id: "sec-ch-1",
      title: "Applied Cryptography & Zero-Trust Defense",
      description: "Symmetric/asymmetric encryption, hashing, TLS handshakes, and OWASP mitigation.",
      order: 1,
    },
  ],
  topics: [
    {
      id: "sec-crypto",
      chapterId: "sec-ch-1",
      title: "Encryption, Hashing & Password Security",
      summary: "AES-GCM, RSA/ECC key exchange, SHA-256 integrity, and salted scrypt/Argon2 hashing.",
      estimatedMinutes: 25,
      prerequisites: [],
      objectives: [
        "Distinguish reversible encryption from one-way cryptographic hashing.",
        "Explain why password storage needs per-user random salts and slow KDFs (scrypt/Argon2).",
      ],
      examTags: ["CompTIA Security+", "B.Tech CSE", "AppSec"],
      lesson: {
        intuition: "Encryption protects secrecy reversibly with a key; cryptographic hashing proves integrity and passwords irreversibly.",
        coreConcepts: [
          "Symmetric (AES-256-GCM) encrypts bulk data fast; Asymmetric (ECDHE/RSA) exchanges session keys safely.",
          "Passwords must use slow memory-hard KDFs like scrypt or Argon2 with unique random salts—never plain SHA-256.",
          "Timing-safe comparison prevents byte-by-byte side-channel timing leaks.",
        ],
        workedExample: {
          problem: "Why should a login system store scrypt(password, salt) instead of SHA-256(password)?",
          steps: [
            "Fast SHA-256 allows billions of GPU guesses per second and shares hashes across identical passwords.",
            "Unique random salts defeat rainbow tables.",
            "Memory-hard scrypt dramatically slows brute-force attacks.",
          ],
          answer: "Salted slow KDFs defeat rainbow tables and GPU brute-force cracking.",
        },
        realWorldLink: "MASTER AI's Passkey Vault hashes keys locally using random 16-byte salts + crypto.scryptSync.",
        commonMistake: "Thinking Base64 encoding or unsalted MD5/SHA-1 protects sensitive secrets.",
        checkQuestion: "Why is AES used for payload encryption after an ECDHE/RSA handshake rather than RSA alone?",
      },
      questions: [],
      flashcards: [
        {
          id: "fc-sec-1",
          topicId: "sec-crypto",
          front: "Symmetric vs Asymmetric Encryption",
          back: "Symmetric uses 1 shared secret key (fast bulk data); Asymmetric uses public/private keys (authentication & key exchange).",
          tag: "Cryptography",
        },
      ],
    },
    {
      id: "sec-appsec",
      chapterId: "sec-ch-1",
      title: "OWASP Top 10, XSS, CSRF & Injection Defense",
      summary: "Input sanitization, parameterized queries, CSP headers, and prototype-pollution guards.",
      estimatedMinutes: 30,
      prerequisites: ["sec-crypto"],
      objectives: [
        "Mitigate XSS using strict Content-Security-Policy and React auto-escaping.",
        "Prevent CSRF and prototype pollution (__proto__) in API handlers.",
      ],
      examTags: ["OWASP", "Web Security", "WAF"],
      lesson: {
        intuition: "Treat every byte coming across the network as untrusted until validated for type, origin, size, and structure.",
        coreConcepts: [
          "Parameterized queries bind inputs as data so SQL/NoSQL syntax cannot be injected.",
          "XSS defense combines React safe DOM rendering with strict Content-Security-Policy and frame-ancestors 'none'.",
          "Rejecting __proto__, constructor, and prototype JSON keys blocks prototype pollution.",
        ],
        workedExample: {
          problem: "How does Same-Origin verification stop Cross-Site Request Forgery (CSRF)?",
          steps: [
            "Browser mutations attach Origin and Sec-Fetch-Site headers.",
            "Server verifies Origin matches the trusted Host before executing state changes.",
          ],
          answer: "Cross-origin requests from attacker sites fail origin matching and are blocked with HTTP 403.",
        },
        realWorldLink: "Modern API gateways combine sliding-window rate limits with CSP headers and payload inspection.",
        commonMistake: "Relying only on client-side form validation instead of enforcing checks on the backend.",
        checkQuestion: "Why can blocking only '<script>' fail to stop XSS if attributes like 'onerror=' are allowed?",
      },
      questions: [],
      flashcards: [
        {
          id: "fc-sec-2",
          topicId: "sec-appsec",
          front: "Prototype Pollution Guard",
          back: "Reject __proto__, constructor, and prototype keys recursively during JSON request validation.",
          tag: "WAF",
        },
      ],
    },
    {
      id: "sec-zero-trust",
      chapterId: "sec-ch-1",
      title: "Firewalls, TLS 1.3 & Zero-Trust Architecture",
      summary: "Least privilege, sliding-window rate limiting, mTLS, and network segmentation.",
      estimatedMinutes: 25,
      prerequisites: ["sec-appsec"],
      objectives: [
        "Apply 'never trust, always verify' across services and user sessions.",
        "Design sliding-window rate limiters to prevent brute-force & quota abuse.",
      ],
      examTags: ["Network Security", "Cloud Architecture"],
      lesson: {
        intuition: "Zero-Trust eliminates implicit trust inside the network perimeter—every request is authenticated and authorized explicitly.",
        coreConcepts: [
          "Keep third-party AI API keys strictly server-side; never ship raw provider secrets to browser bundles.",
          "Enforce per-IP and per-user rate limits plus explicit body size caps.",
          "Least privilege scopes every token to the minimum resource and lifetime needed.",
        ],
        workedExample: {
          problem: "If a user tries 11 image generations inside a 5-minute window capped at 10, what HTTP status returns?",
          steps: [
            "Track timestamps in a sliding 300-second window.",
            "Reject request #11 cleanly with HTTP 429 Too Many Requests and Retry-After.",
          ],
          answer: "HTTP 429 Too Many Requests",
        },
        realWorldLink: "Cloudflare Workers, Vercel Firewall, and Zero-Trust reverse proxies inspect L7 headers at the edge.",
        commonMistake: "Assuming HTTPS alone prevents unauthorized API access or SSRF.",
        checkQuestion: "Why should sensitive provider API keys stay in server environment variables instead of NEXT_PUBLIC_* vars?",
      },
      questions: [],
      flashcards: [
        {
          id: "fc-sec-3",
          topicId: "sec-zero-trust",
          front: "Core Rule of Zero-Trust",
          back: "Never trust, always verify—authenticate, authorize, and rate-limit every request continuously.",
          tag: "Architecture",
        },
      ],
    },
    {
      id: "sec-networks",
      chapterId: "sec-ch-1",
      title: "Computer Networks: OSI, TCP/IP, CIDR & DNS/TLS",
      summary: "OSI 7 layers vs TCP/IP, SYN/SYN-ACK/ACK handshake, CIDR subnetting math, DNSSEC, and TLS 1.3.",
      estimatedMinutes: 30,
      prerequisites: ["sec-crypto"],
      objectives: [
        "Map Ethernet MAC frames (L2), IP routing (L3), TCP/UDP sockets (L4), and DNS/HTTP/TLS (L7).",
        "Calculate usable IPv4 hosts and subnet masks quickly for any CIDR prefix (/24–/30).",
        "Explain how DNSSEC and TLS 1.3 1-RTT PFS handshakes secure network transport.",
      ],
      examTags: ["Computer Networks", "CCNA / Network+", "B.Tech CSE"],
      lesson: {
        intuition: "Every web click crosses layered contracts: DNS resolves the IP, TCP opens a reliable ordered stream, TLS encrypts & authenticates, and CIDR/routers move the packets.",
        coreConcepts: [
          "Usable hosts in IPv4 /p subnet = 2^(32 - p) - 2 (excluding network and broadcast addresses).",
          "TCP establishes reliable streams via 3-way handshake: SYN -> SYN-ACK -> ACK.",
          "DNS runs on port 53, HTTP on 80, HTTPS (TLS) on 443, SSH on 22.",
        ],
        workedExample: {
          problem: "Find the usable IPv4 host count and subnet mask for CIDR /26.",
          steps: [
            "Host bits = 32 - 26 = 6 bits.",
            "Usable hosts = 2^6 - 2 = 64 - 2 = 62 hosts.",
            "Last octet keeps top 2 bits (128 + 64 = 192) -> 255.255.255.192.",
          ],
          answer: "62 usable hosts; Subnet Mask 255.255.255.192",
        },
        realWorldLink: "Powers VPC subnet design, Kubernetes network policies, CDN routing, and Wireshark packet diagnostics.",
        commonMistake: "Forgetting to subtract 2 (network ID & broadcast address) when sizing IPv4 CIDR host capacity.",
        checkQuestion: "Why does TLS 1.3 enforce ephemeral ECDHE key exchange instead of static RSA key transport?",
      },
      questions: [],
      flashcards: [
        {
          id: "fc-sec-4",
          topicId: "sec-networks",
          front: "IPv4 CIDR Usable Hosts",
          back: "Hosts = 2^(32 - prefix) - 2 (subtract network address and broadcast address).",
          tag: "Networking",
        },
      ],
    },
  ],
};

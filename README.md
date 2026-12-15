<div align="center">

<img src="./public/master-ai-logo.png" alt="MASTER AI" width="260" />

# MASTER AI

### **Learn Anything. Master Everything.**

*Universal AI-Powered Skill Mastery, Multimodal Voice Tutoring & Examination Operating System*

[![Live Production](https://img.shields.io/badge/Live%20App-master--ai--nu.vercel.app-56E2C5?style=for-the-badge&logo=vercel&logoColor=080B12)](https://master-ai-nu.vercel.app/)
[![Next.js 16](https://img.shields.io/badge/Next.js-16.1-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19.1-2563EB?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript 5.8](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tests](https://img.shields.io/badge/Unit%20Tests-21%2F21%20Passing-A3E635?style=for-the-badge)](#testing--verification)

**[Launch Live App](https://master-ai-nu.vercel.app/) • [Architecture](#architecture) • [Core Modules](#core-modules) • [API Reference](#api-endpoints) • [Quick Start](#local-development) • [Team](#team)**

</div>

---

## Overview

**MASTER AI** bridges passive content consumption and verifiable conceptual mastery across the full academic spectrum — from **Class 6 Standard** foundations through **Undergraduate (UG / B.Tech)**, **Postgraduate (PG / M.Tech)**, and **Doctoral (Ph.D)** research tracks.

Instead of handing out shallow checkmarks or unverified LLM guesses, MASTER AI combines **deterministic symbolic verification**, **Tri-AI provider orchestration (Google Gemini, Groq AI, OpenAI ChatGPT)**, **prerequisite-aware curriculum graphs**, **timed mock examination analytics**, and a **5-state Motion AI Voice Studio** inside a frosted glassmorphism workspace hardened by an application-layer firewall.

---

## Core Modules

| Module | What It Delivers |
| --- | --- |
| **5-Step AI Mastery Mode** | Subject & goal intake → Diagnostic check → Topological curriculum tree (`Subject → Chapters → Topics → Subtopics`) → Structured lesson reader → Mastery verification requiring **≥ 70% independent accuracy** across Foundation, Application, Synthesis & Expert tiers (`100+` tiered questions per preset topic). |
| **Personal Motion AI Tutor** | Real-time streaming chat (`SSE`) paired with a reactive **5-state Motion Core Orb** (`Idle`, `Listening`, `Thinking`, `Responding`, `Completed`), **7-language voice synthesis & microphone recognition**, multiline `Shift+Enter` composer, clean Markdown/table/formula rendering, and **`.txt` / `.md` study-notes grounding**. |
| **Exam Preparation Mode** | **12 exam profiles** (`Math`, `Physics`, `Chemistry`, `Computer Science`, `Engineering Graphics & CAD`, `Mechanical Engineering`, `EVS`, `Design Thinking`, `English`, `Kannada Kali`, `AI & ML`, `Cybersecurity`) with organized syllabi, timed distraction-free mock tests, weak-topic radar, and shared mastery-to-exam readiness transfer. |
| **Universal Problem Solver** | Computes deterministic symbolic ground truth first (arithmetic, radicals, linear systems, quadratics, calculus integrals, combinatorics, determinants, statistics, prime factorization, binary conversion, geometry) before formatting clear step-by-step derivations across Class 6 to Ph.D levels. |
| **Course Catalog (Class 6 → Ph.D)** | Structured learning paths spanning Middle/High School, JEE/NEET, B.Tech/B.Sc/BBA (UG), M.Tech/M.Sc/MCA/MBA (PG), and Ph.D formal verification & causal inference tracks. |
| **Edge WAF & Passkey Vault** | Hardened security headers (`CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`), CSRF Origin validation, SSRF/XSS/path-traversal/prototype-pollution blocking, sliding-window rate limiting, HMAC-signed learner sessions, and `scrypt` SHA-512 Passkey Vault protection for runtime API keys. |

---

## Architecture

```mermaid
flowchart LR
    UI["Glassmorphism Workspace (Next.js App Router + React 19 + GSAP)"]
    WAF["Security Firewall & Proxy Middleware (CSP • CSRF • Rate Limit • Input Sanitizer)"]
    ROUTER["AI Orchestrator (Groq • Google Gemini • OpenAI ChatGPT • Offline Fallback)"]
    EXACT["Deterministic Exact Solver (Calculus • Algebra • Logic • Conversions)"]
    MASTERY["Topological Prerequisite & Evidence-Based Mastery Engine"]
    EXAM["Exam Readiness & Timed Mock Analytics"]

    UI --> WAF
    WAF --> ROUTER
    WAF --> MASTERY
    WAF --> EXAM
    ROUTER --> EXACT
    MASTERY --> EXAM
```

### Project Structure

```text
src/
├── app/
│   ├── api/v1/
│   │   ├── assessments/{generate,submit}/route.ts  # Tiered quiz generation & independent mastery grading
│   │   ├── auth/route.ts                          # HMAC-signed learner access & lockout protection
│   │   ├── exams/route.ts                         # Exam profiles & readiness intelligence
│   │   ├── health/{route.ts,test-provider/route.ts}
│   │   ├── journeys/{route.ts,[id]/route.ts}      # Learning journeys CRUD & progression
│   │   ├── profile/route.ts                       # Learner preferences & study streak stats
│   │   ├── security/{route.ts,vault/route.ts}     # Live WAF telemetry & scrypt Passkey Vault
│   │   ├── solve/route.ts                         # Universal Problem Solver API
│   │   ├── tasks/route.ts                         # Daily revision & planner tasks
│   │   ├── teach/lesson/route.ts                  # Adaptive concept lesson synthesis
│   │   ├── templates/route.ts                     # 12 preset curriculum templates
│   │   └── tutor/{chat,speech,transcribe}/route.ts # Streaming AI Tutor, TTS & voice transcription
│   ├── layout.tsx & globals.css                   # Frosted glassmorphism tokens & typography
│   └── page.tsx                                   # Application entry shell
├── components/
│   ├── MasterAiWorkspace.tsx                      # Responsive shell, collapsible glass nav & mobile drawer
│   ├── DashboardView.tsx                          # Personalized metrics, active journeys & weak-topic cards
│   ├── MasteryView.tsx                            # 5-step AI Mastery experience & prerequisite tree
│   ├── ExamView.tsx                               # Exam syllabus & distraction-free timed mock runner
│   ├── TutorView.tsx                              # Motion AI Voice Tutor, notes upload & SSE streaming UI
│   ├── TutorMotionOrb.tsx                         # Interactive 5-state circular AI core visualization
│   ├── FormattedMessage.tsx                       # Code-safe Markdown tables, formula cards & Unicode math
│   ├── ProblemSolverView.tsx                      # Academic-ladder solver workspace (Class 6 → Ph.D)
│   ├── CyberneticPortraitStage.tsx                # Visual hero portrait stage
│   ├── GsapScrollChoreographer.tsx                # GPU-friendly scroll & reveal choreography
│   ├── RevisionView.tsx & WorkspaceViews.tsx      # Revision queue, Settings, Vault & Course Catalog views
│   └── AboutTeamView.tsx                          # Platform mission & core engineering team profiles
└── lib/
    ├── aiEngine.ts                                # Tri-AI routing, streaming & notes grounding
    ├── localSolver.ts                             # Deterministic math & STEM verification engine
    ├── mastery.ts & toposort.ts                   # Evidence-based grading & Kahn topological sort
    ├── securityFirewall.ts & vaultStorage.ts      # Request WAF & scrypt Passkey Vault persistence
    ├── maleVoice.ts & voiceCommands.ts            # Voice selection, speech sanitization & command parser
    └── academicLadder.ts & teamData.ts            # Class 6 → Ph.D curricula & team catalog
```

---

## Tech Stack

- **Framework:** Next.js `16.1.x` (App Router, Turbopack, Route Handlers, Proxy Middleware)
- **Frontend:** React `19.1`, TypeScript `5.8`, Tailwind CSS `4`, Lucide Icons, GSAP (`gsap` + ScrollTrigger)
- **AI Providers:** `@google/genai`, OpenAI ChatGPT REST integration, Groq Cloud fast inference + deterministic offline fallback
- **Security & Testing:** Node.js `crypto` (`scrypt`, HMAC-SHA256), custom WAF ruleset, native `node --experimental-strip-types --test` suite

---

## Local Development

### 1. Clone & Install

```bash
git clone https://github.com/adithyadinakarbk/master-ai.git
cd master-ai
npm install
```

### 2. Configure `.env.local`

Create `.env.local` in the project root with the providers you want active:

```env
# Optional — link one or more AI providers (never commit real secrets)
GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash

GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b

OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4o-mini

# Optional provider routing mode ("auto", "gemini", "groq", or "chatgpt")
LLM_PROVIDER=auto

# Recommended in production for signing learner sessions
MASTER_AI_AUTH_SECRET=replace_with_a_long_random_secret
```

### 3. Run & Verify

```bash
# Type-check with TypeScript
npm run lint

# Run all 21 automated tests across 3 suites
npm test

# Build for production & start locally on http://localhost:3000
npm run build
npm start
```

---

## API Endpoints

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/v1/health` | `GET` | Server health and configured AI provider readiness |
| `/api/v1/templates` | `GET` | 12 pre-built STEM, AI/ML & Cybersecurity curriculum presets |
| `/api/v1/journeys` | `GET`, `POST` | List or generate prerequisite-ordered learning journeys |
| `/api/v1/exams` | `GET` | Exam profiles, syllabi & cross-mode mastery readiness |
| `/api/v1/solve` | `POST` | Step-by-step universal problem solver (`Class 6 → Ph.D`) |
| `/api/v1/tutor/chat` | `POST` | Streaming/JSON AI Tutor with `notes` grounding & exact verification |
| `/api/v1/tutor/speech` | `POST` | Speech synthesis audio generation for AI Tutor voice |
| `/api/v1/tutor/transcribe` | `POST` | Audio-to-text transcription for microphone voice commands |
| `/api/v1/security` | `GET` | WAF policy metadata & blocked-probe statistics |
| `/api/v1/security/vault` | `GET`, `POST` | Scrypt-protected Passkey Vault management |

---

## Testing & Verification

Every core engine and security guard is covered under `tests/` (`21` tests across `3` suites):
- Preset templates & topological prerequisite cycle detection (`tests/master_ai.test.ts`)
- Evidence-based mastery progression, scoped difficulty grading & exam readiness transfer
- Deterministic exact math/calculus/combinatorics/linear-algebra ground truth & student-notes grounding
- Security headers (`CSP`, `X-Frame-Options: DENY`, `nosniff`), XSS/SSRF/traversal/prototype-pollution blocking, CSRF validation, sliding-window rate limits, HMAC sessions, and `scrypt` Passkey Vault verification

---

## Team

| Member | Role | Primary Focus |
| --- | --- | --- |
| **Rita Prabha** | Lead Systems Architect & Academic Curriculum Director | Mastery Engine • UG/PG/Ph.D Curricula • Prerequisite Graphs |
| **Adithya Dinakar** | AI Intelligence & Problem Solver Engineering Lead | Google Gemini • Groq • ChatGPT Routing • Deterministic Problem Solver |
| **Ajay Kateri** | Motion AI, Voice Interface & Glassmorphism Design Lead | 5-State Motion Core • Speech Pipeline • Frosted Glass UI |
| **Suchir** | Security Firewall, Exam Systems & Platform Reliability Lead | Web Application Firewall • Rate Limiting • Timed Mock Runner |

---

<div align="center">

Built with precision by the **MASTER AI** Engineering Team • **[Visit Live App →](https://master-ai-nu.vercel.app/)**

</div>

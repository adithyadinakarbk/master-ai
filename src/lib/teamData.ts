export interface TeamMemberProfile {
  id: string;
  name: string;
  initials: string;
  role: string;
  focus: string;
  briefing: string;
  accent: string;
}

export const WEBSITE_BRIEFING = {
  productName: "MASTER AI",
  tagline: "Learn Anything. Master Everything.",
  headline:
    "Universal AI-Powered Skill Mastery, Multimodal Voice Tutoring & Examination Operating System",
  overview:
    "MASTER AI is built to bridge the gap between passive reading and verifiable conceptual mastery. Spanning Class 6 Standard foundations through Undergraduate (UG), Postgraduate (PG), and Doctoral (Ph.D) research disciplines, the platform combines Google Gemini and OpenAI ChatGPT reasoning with topological prerequisite roadmaps, 100+ tiered practice items per topic, timed exam simulations, and a real-time 5-state Motion AI Voice Tutor.",
  pillars: [
    {
      title: "5-Step Evidence-Based Mastery",
      detail:
        "No fake checkmarks: learners diagnose prerequisites, follow a structured curriculum tree, read tailored AI lessons, and prove ≥70% independent accuracy across Foundation, Application, Synthesis, and Expert tiers.",
    },
    {
      title: "Motion AI Multimodal Voice Studio",
      detail:
        "Low-latency bidirectional voice interaction across 7 languages (Indian/US/UK English, Hindi, Kannada, Tamil, Telugu) with reactive 5-state orb visualization, studio male TTS, and automatic Web Speech / server failover.",
    },
    {
      title: "Complete Academic Ladder (Class 6 → UG → PG → Ph.D)",
      detail:
        "Covers school boards, JEE/NEET, B.Tech/B.Sc/BBA UG tracks, M.Tech/M.Sc/MCA/MBA PG tracks, Ph.D formal methods & causal research, and universal step-by-step problem solving.",
    },
    {
      title: "Hardened Application Firewall & Security Shield",
      detail:
        "Protected at every request boundary by strict Content-Security-Policy, CSRF Origin enforcement, WAF injection/traversal/prototype-pollution blocking, and sliding-window API rate limiting.",
    },
  ],
};

export const TEAM_MEMBERS: TeamMemberProfile[] = [
  {
    id: "rita-prabha",
    name: "Rita Prabha",
    initials: "RP",
    role: "Lead Systems Architect & Academic Curriculum Director",
    focus: "Mastery Engine • UG/PG/Ph.D Curricula • Prerequisite Graphs",
    briefing:
      "Guides the pedagogical backbone and academic progression from Class 6 foundations to UG, PG, and Ph.D research tracks, ensuring every syllabus node maps to rigorous concept checks and authentic mastery evidence.",
    accent: "#38BDF8",
  },
  {
    id: "adithya-dinakar",
    name: "Adithya Dinakar",
    initials: "AD",
    role: "AI Intelligence & Problem Solver Engineering Lead",
    focus: "Google Gemini • ChatGPT Routing • Universal Problem Solver",
    briefing:
      "Designed the multi-engine AI orchestration pipeline, Socratic teaching synthesis, and deterministic symbolic verification engine that adapts explanations cleanly across school, engineering, and doctoral levels.",
    accent: "#2563EB",
  },
  {
    id: "ajay-kateri",
    name: "Ajay Kateri",
    initials: "AK",
    role: "Motion AI, Voice Interface & Glassmorphism Design Lead",
    focus: "5-State Motion Core • Speech Pipeline • Frosted Glass UI",
    briefing:
      "Crafted the MASTER AI futuristic glassmorphism visual identity, interactive 5-state holographic orb, low-latency multilingual speech pipeline, and responsive cross-device interface.",
    accent: "#A3E635",
  },
  {
    id: "suchir",
    name: "Suchir",
    initials: "SU",
    role: "Security Firewall, Exam Systems & Platform Reliability Lead",
    focus: "Web Application Firewall • Rate Limiting • Timed Mock Runner",
    briefing:
      "Built the zero-trust Edge WAF, CSRF origin guards, strict header policies, and distraction-free timed mock examination infrastructure connecting exam readiness directly back to topic mastery.",
    accent: "#B6F542",
  },
];

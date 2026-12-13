import type { SubjectTemplate } from "../types.ts";

export const DESIGN_THINKING_TEMPLATE: SubjectTemplate = {
  key: "design-thinking",
  title: "Design Thinking & Idea Lab",
  subtitle: "Self-Awareness, Kolb's Learning Cycle, Empathy, Ideation, Prototyping & Strategic Innovation",
  badge: "Unit 1-2 • 3 Topics",
  accentColor: "rose",
  iconName: "Lightbulb",
  defaultGoal: "Master human-centered problem solving from empathy interviews and divergent ideation to rapid prototyping and iteration.",
  recommendedExamId: "exam-dt-core",
  chapters: [
    {
      id: "dt-ch-1",
      title: "Mindset, Memory & Experiential Learning",
      description: "Internal/external self-awareness, Emotional Intelligence, Memory encoding/retrieval, and Kolb's 4 styles.",
      order: 1,
    },
    {
      id: "dt-ch-2",
      title: "Human-Centered Design & Innovation",
      description: "The 5-stage Design Thinking loop, lateral thinking, biomimicry, and iterative prototyping.",
      order: 2,
    },
  ],
  topics: [
    {
      id: "dt-self-learning",
      chapterId: "dt-ch-1",
      title: "Self-Awareness, Memory & Kolb's Learning Cycle",
      summary: "Internal vs External self-awareness, Encoding->Storage->Retrieval, and Kolb's 4-stage experiential styles.",
      estimatedMinutes: 20,
      prerequisites: [],
      objectives: [
        "Distinguish Internal self-awareness (emotions, values) from External self-awareness (how others perceive you).",
        "Apply memory retention stages (Encoding -> Storage -> Retrieval) with Mind Maps and Association.",
        "Classify Kolb's 4 learning stages (CE -> RO -> AC -> AE) and 4 learner styles (Diverger, Assimilator, Converger, Accommodator).",
      ],
      examTags: ["Design Thinking Unit 1", "Kolb's Cycle"],
      lesson: {
        intuition:
          "Before designing solutions for others, innovative engineers tune their own thinking—understanding how they encode memories, manage stress (EQ), and transform concrete experience into action.",
        coreConcepts: [
          "Self-Awareness & EQ: Internal self-awareness examines personal values, triggers, and strengths; External self-awareness checks how teammates and users perceive our behavior.",
          "Memory Process: Encoding (taking in via association & radiant mind maps) -> Storage -> Retrieval (recalling when needed during problem solving).",
          "Kolb's Experiential Learning Cycle: 4 stages—Concrete Experience (Doing) -> Reflective Observation (Watching) -> Abstract Conceptualization (Thinking) -> Active Experimentation (Applying). Four styles: Divergers (brainstorm/reflect), Assimilators (theory/lectures), Convergers (practical problem solving), Accommodators (hands-on experimentation).",
        ],
        workedExample: {
          problem: "Match a student who loves open-ended group brainstorming vs one who thrives on building hands-on experiments to Kolb's styles.",
          steps: [
            "Open-ended brainstorming & reflecting/watching from multiple angles -> Diverger.",
            "Hands-on experimentation & trying new things dynamically -> Accommodator.",
            "Applying theoretical models directly to solve practical technical problems -> Converger.",
          ],
          answer: "Brainstormer = Diverger; Hands-on experimenter = Accommodator.",
        },
        realWorldLink: "Improves multidisciplinary engineering capstone teamwork and user-interview listening discipline.",
        commonMistake: "Treating Divergers and Convergers as identical—Divergers generate varied ideas while Convergers narrow down to practical answers.",
        checkQuestion: "Which stage of Kolb's cycle translates theories back into real-world testing?",
      },
      questions: [
        {
          id: "dt-sl-q1",
          topicId: "dt-self-learning",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "What is the correct sequence of the human memory process?",
          options: [
            "Storage -> Retrieval -> Encoding",
            "Encoding -> Storage -> Retrieval",
            "Retrieval -> Encoding -> Storage",
            "Encoding -> Retrieval -> Storage",
          ],
          correctIndex: 1,
          hint: "You must encode info first before storing and later recalling it.",
          explanation: "Information flows Encoding -> Storage -> Retrieval (Design Thinking Q4).",
          misconceptionNote: "Passive reading skips deep associative encoding, hurting retrieval.",
        },
      ],
      flashcards: [
        { id: "fc-dt-1", topicId: "dt-self-learning", front: "Kolb's 4 Learning Styles", back: "Diverger (reflect + imagine), Assimilator (theory + logic), Converger (practical solver), Accommodator (do + experiment).", tag: "Kolb" },
      ],
    },
    {
      id: "dt-process",
      chapterId: "dt-ch-2",
      title: "The 5-Stage Design Thinking Process",
      summary: "Empathize, Define ('OrAnGe'), Ideate (Defer Judgment), Low-Fidelity Prototype & Iterative Testing.",
      estimatedMinutes: 25,
      prerequisites: ["dt-self-learning"],
      objectives: [
        "Explain all 5 iterative stages: Empathize -> Define -> Ideate -> Prototype -> Test.",
        "Formulate human-centered Problem Statements focusing on user, need, and insight (Define stage).",
        "Apply 'Defer Judgment' during brainstorming and use cheap low-fidelity cardboard/paper prototypes for authentic testing.",
      ],
      examTags: ["Design Thinking Unit 1-2", "5-Stage HCD"],
      lesson: {
        intuition:
          "Design Thinking is not linear perfectionism—it is a fast, human-centered feedback loop where building a rough cardboard mockup in an hour reveals flaws you would miss in a year of spreadsheets.",
        coreConcepts: [
          "Empathize: Observe users in their real usage environment, encourage personal stories, and experience their perspective (role-play) without leading them into rushed yes/no answers.",
          "Define: Synthesize empathy observations into a sharp Problem Statement anchored on User + Need + Insight (supported by the 'OrAnGe' mnemonic in Unit 2).",
          "Ideate, Prototype & Test: Defer judgment to encourage wild ideas via radiant Mind Mapping & Mash-ups (Divergent -> Convergent clustering). Build low-fidelity prototypes (cardboard, paper mockups) to let authentic users interact so flaws surface early and feed iteration.",
        ],
        workedExample: {
          problem: "A team generates over 100 ideas in an Ideate session and then builds cardboard models of three different canteen-order flows. Identify the two actions shown.",
          steps: [
            "First step after generating 100+ ideas: categorize/cluster related ideas before voting or prototyping.",
            "Building multiple simple paper/cardboard models to compare user confusion -> parallel low-fidelity prototyping & Testing.",
          ],
          answer: "Categorize ideas first, compare multiple low-fidelity prototypes, and iterate from real user behavior.",
        },
        realWorldLink: "Powers product UX sprints, medical device ergonomics, and Idea Lab hardware MVP fabrication.",
        commonMistake: "Trying to polish a Prototype to match the final commercial product before testing with real users.",
        checkQuestion: "Why is 'Defer Judgment' essential during the Ideate stage?",
      },
      questions: [
        {
          id: "dt-pr-q1",
          topicId: "dt-process",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "What is the correct sequence of the 5-stage Design Thinking process?",
          options: [
            "Understand -> Draw -> Ideate -> Create -> Test",
            "Empathize -> Define -> Ideate -> Prototype -> Test",
            "Empathize -> Design -> Implement -> Produce -> Test",
            "Define -> Ideate -> Empathize -> Prototype -> Test",
          ],
          correctIndex: 1,
          hint: "Start with human understanding before framing the problem.",
          explanation: "The 5 canonical stages are Empathize -> Define -> Ideate -> Prototype -> Test (Design Thinking Q65).",
          misconceptionNote: "Even though listed sequentially, the loop is iterative.",
        },
      ],
      flashcards: [
        { id: "fc-dt-2", topicId: "dt-process", front: "Why Cardboard/Paper Prototypes?", back: "Low-cost tangible models let authentic users interact quickly so teams discover hidden usability/hygiene flaws early.", tag: "Prototyping" },
      ],
    },
    {
      id: "dt-innovation",
      chapterId: "dt-ch-2",
      title: "Lateral Thinking, Biomimicry & Strategic Innovation",
      summary: "Thinking outside the box, Velcro/Biomimicry, organizational readiness & iterative user feedback loops.",
      estimatedMinutes: 20,
      prerequisites: ["dt-process"],
      objectives: [
        "Contrast Divergent (creative expansion), Convergent (refining/selecting), and Lateral (logic + creativity outside the box) thinking.",
        "Recognize Biomimicry examples (e.g., Velcro inspired by burdock burrs).",
        "Evaluate strategic innovation scope (Managed Innovation, Strategic Alignment, Industry Foresight) and cross-functional collaboration.",
      ],
      examTags: ["Design Thinking Question Bank Q56-95", "Strategic Innovation"],
      lesson: {
        intuition:
          "True innovation combines nature-tested patterns (Biomimicry) with disciplined iteration—expecting users to reveal unexpected behaviors (like forgetting to clean a bottle station) so the design evolves cleanly.",
        coreConcepts: [
          "Thinking Modes: Divergent thinking uses imagination to produce many options; Convergent thinking uses logic to narrow/refine; Lateral thinking blends creativity and logic to jump outside habitual assumptions.",
          "Biomimicry & Mind Mapping: Nature inspires engineered breakthroughs (burrs -> Velcro hook-and-loop). Mind Mapping uses radiant thinking from a central problem node.",
          "Strategic Innovation & Readiness: Spans products, strategies, and processes via cross-team collaboration, strategic alignment, and continuous iteration after Test observations.",
        ],
        workedExample: {
          problem: "Students build a reusable water-bottle station; testing shows users rarely clean their bottles, creating hygiene risk. What should the Design Thinking team conclude?",
          steps: [
            "Testing is NOT the finish line—user behavior exposed an unanticipated hygiene problem.",
            "Return to Ideate/Prototype to add self-cleaning UV/rinse features or automated reminders.",
          ],
          answer: "User behavior reveals hidden needs; iterate back to Ideate & Prototype with new features.",
        },
        realWorldLink: "Drives medical robotics, sustainable packaging, and cross-functional SaaS/hardware Idea Lab startups.",
        commonMistake: "Treating Design Thinking as a rigid one-way waterfall where Test means 'done forever'.",
        checkQuestion: "How does Velcro exemplify Biomimicry in engineering design?",
      },
      questions: [
        {
          id: "dt-in-q1",
          topicId: "dt-innovation",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "Velcro hook-and-loop fasteners were invented using which innovation method inspired by burdock burrs?",
          options: ["Brainstorming", "Biomimicry", "Reverse thinking", "Convergent elimination"],
          correctIndex: 1,
          hint: "Look at the bio- prefix: imitating nature.",
          explanation: "George de Mestral studied burrs sticking to dog fur—a classic Biomimicry invention (Design Thinking Q62).",
          misconceptionNote: "Biomimicry adapts biological mechanisms to engineering problems.",
        },
      ],
      flashcards: [
        { id: "fc-dt-3", topicId: "dt-innovation", front: "Radiant Thinking Tool", back: "Mind Mapping radiates sub-branches outward from a core theme for holistic association.", tag: "Ideation" },
      ],
    },
  ],
};

import type { AcademicLevelId, SubjectKey } from "./types.ts";

export interface AcademicSubjectSpec {
  id: string;
  name: string;
  domain: string;
  recommendedLevel: "beginner" | "intermediate" | "advanced";
  linkedTemplateKey?: Exclude<SubjectKey, "custom">;
  concepts: string[];
  goal: string;
  sampleProblem: string;
}

export interface AcademicBand {
  id: AcademicLevelId;
  title: string;
  shortLabel: string;
  badge: string;
  summary: string;
  subjects: AcademicSubjectSpec[];
}

export const ACADEMIC_BANDS: AcademicBand[] = [
  {
    id: "class-6",
    title: "Class 6 Standard",
    shortLabel: "Class 6",
    badge: "Middle School Foundations",
    summary:
      "Core building blocks in whole numbers, fractions, geometry, everyday science, light, electricity, grammar, and earth geography.",
    subjects: [
      {
        id: "c6-math",
        name: "Class 6 Mathematics",
        domain: "Mathematics",
        recommendedLevel: "beginner",
        concepts: [
          "Knowing Our Numbers & Place Value",
          "HCF & LCM",
          "Fractions & Decimals",
          "Ratio & Proportion",
          "Basic Geometry, Perimeter & Area",
          "Integers & Simple Algebra",
        ],
        goal: "Build rock-solid arithmetic, fractions, ratios, and geometry intuition for Class 6.",
        sampleProblem: "Find the LCM and HCF of 24 and 36 step by step.",
      },
      {
        id: "c6-science",
        name: "Class 6 Integrated Science",
        domain: "Physics & Biology",
        recommendedLevel: "beginner",
        concepts: [
          "Components of Food & Nutrition",
          "Separation of Substances",
          "Motion & Measurement of Distances",
          "Light, Shadows & Reflections",
          "Electricity & Simple Circuits",
          "Magnets & Their Properties",
        ],
        goal: "Understand everyday physical phenomena, circuits, light, and living organisms.",
        sampleProblem:
          "Why does a bulb not glow if there is an air gap or a plastic scale in a simple circuit?",
      },
      {
        id: "c6-social-english",
        name: "Class 6 English, History & Earth",
        domain: "Humanities & Languages",
        recommendedLevel: "beginner",
        concepts: [
          "Parts of Speech & Tenses",
          "Paragraph & Letter Writing",
          "Motions of the Earth & Latitudes",
          "Ancient Civilizations",
          "Local Self-Government & Civics",
        ],
        goal: "Master clear writing structure, grammar accuracy, and foundational geography/civics.",
        sampleProblem:
          "Explain the difference between rotation and revolution of the Earth with one real effect of each.",
      },
      {
        id: "c6-cs",
        name: "Class 6 Computing & Logic",
        domain: "Computer Science",
        recommendedLevel: "beginner",
        concepts: [
          "Binary Basics & Data",
          "Flowcharts & Stepwise Logic",
          "Scratch Block Loops",
          "Safe Internet Habits",
        ],
        goal: "Think algorithmically using flowcharts, loops, and foundational digital literacy.",
        sampleProblem:
          "Write a simple 5-step algorithm and flowchart logic to find whether a number is even or odd.",
      },
    ],
  },
  {
    id: "class-7-8",
    title: "Class 7–8 Standard",
    shortLabel: "Class 7–8",
    badge: "Upper Primary STEM",
    summary:
      "Transition from arithmetic to algebraic identities, linear equations, force/pressure, acids & bases, cell biology, and introductory coding.",
    subjects: [
      {
        id: "c78-math",
        name: "Class 7–8 Algebra & Geometry",
        domain: "Mathematics",
        recommendedLevel: "beginner",
        concepts: [
          "Rational Numbers & Exponents",
          "Linear Equations in One Variable",
          "Algebraic Identities",
          "Congruence of Triangles",
          "Comparing Quantities & Compound Interest",
          "Mensuration & Data Handling",
        ],
        goal: "Solve linear equations, exponents, percentages, and geometric proofs confidently.",
        sampleProblem: "Solve the linear equation 5x - 9 = 2x + 12 and verify the solution.",
      },
      {
        id: "c78-physics-chem",
        name: "Class 7–8 Physics & Chemistry",
        domain: "Physics & Chemistry",
        recommendedLevel: "beginner",
        concepts: [
          "Heat & Temperature Scales",
          "Acids, Bases & Indicators",
          "Physical vs Chemical Changes",
          "Force, Friction & Pressure",
          "Sound Waves & Frequency",
          "Coal, Petroleum & Combustion",
        ],
        goal: "Connect force, pressure, heat, sound, and acid-base reactions to measurable experiments.",
        sampleProblem:
          "If a force of 120 N acts perpendicular on an area of 0.4 m^2, calculate the pressure in Pascals.",
      },
      {
        id: "c78-bio",
        name: "Class 7–8 Biology & Environment",
        domain: "Biology",
        recommendedLevel: "beginner",
        concepts: [
          "Plant & Animal Cell Organelles",
          "Respiration & Circulation",
          "Microorganisms: Friend & Foe",
          "Crop Production & Soil Conservation",
        ],
        goal: "Distinguish cell organelles, respiration pathways, and ecological conservation.",
        sampleProblem:
          "Compare plant cells and animal cells across 3 key structural differences.",
      },
      {
        id: "c78-python",
        name: "Class 7–8 Python & Web Basics",
        domain: "Computer Science",
        recommendedLevel: "beginner",
        concepts: [
          "Variables, Strings & Lists",
          "Conditionals & Loops",
          "HTML/CSS Page Structure",
          "Debugging Syntax Errors",
        ],
        goal: "Write interactive Python scripts and clean web pages.",
        sampleProblem:
          "Convert binary number 101101 to decimal and explain each positional power of 2.",
      },
    ],
  },
  {
    id: "class-9-10",
    title: "Class 9–10 Standard",
    shortLabel: "Class 9–10",
    badge: "Secondary Board & NTSE",
    summary:
      "Board exam mastery in quadratics, trigonometry, Newton's laws, mole concept, carbon chemistry, genetics, and structured programming.",
    subjects: [
      {
        id: "c910-math",
        name: "Class 9–10 Quadratics & Trigonometry",
        domain: "Mathematics",
        recommendedLevel: "intermediate",
        concepts: [
          "Polynomials & Pair of Linear Equations",
          "Quadratic Equations & Discriminant",
          "Arithmetic Progressions",
          "Triangles & Circle Theorems",
          "Trigonometric Ratios & Identities",
          "Coordinate Geometry & Probability",
        ],
        goal: "Ace Class 9–10 Board mathematics including quadratics, circles, and trigonometry.",
        sampleProblem: "Solve 2x^2 - 7x + 3 = 0 using the quadratic formula and verify both roots.",
      },
      {
        id: "c910-physics",
        name: "Class 9–10 Mechanics, Optics & Circuits",
        domain: "Physics",
        recommendedLevel: "intermediate",
        linkedTemplateKey: "physics",
        concepts: [
          "Laws of Motion & Momentum",
          "Universal Gravitation",
          "Work, Energy & Power",
          "Reflection, Refraction & Lenses",
          "Ohm's Law & Series/Parallel Resistors",
          "Magnetic Effects of Current",
        ],
        goal: "Solve kinematics, optics mirror/lens problems, and resistor circuits cleanly.",
        sampleProblem:
          "Two resistors of 6 ohm and 3 ohm are connected in parallel across a 12 V battery. Find total current.",
      },
      {
        id: "c910-chem",
        name: "Class 9–10 Atoms, Reactions & Carbon",
        domain: "Chemistry",
        recommendedLevel: "intermediate",
        linkedTemplateKey: "chemistry",
        concepts: [
          "Mole Concept & Atomic Mass",
          "Balancing Chemical Equations",
          "Metals, Non-Metals & Reactivity Series",
          "pH Scale & Salt Chemistry",
          "Homologous Series & Functional Groups",
        ],
        goal: "Master chemical equations, stoichiometry basics, and IUPAC naming.",
        sampleProblem:
          "Balance the chemical equation: Fe + H2O -> Fe3O4 + H2 and explain atom conservation.",
      },
      {
        id: "c910-bio",
        name: "Class 9–10 Life Processes & Genetics",
        domain: "Biology",
        recommendedLevel: "intermediate",
        concepts: [
          "Cell Division (Mitosis vs Meiosis)",
          "Photosynthesis & Human Digestion",
          "Nervous & Endocrine Control",
          "Mendelian Heredity & Monohybrid Cross",
          "Food Webs & Ozone Layer",
        ],
        goal: "Analyze physiological systems and solve Mendelian inheritance Punnett squares.",
        sampleProblem:
          "Show the F2 phenotypic and genotypic ratios of a Mendelian monohybrid cross Tt x Tt.",
      },
    ],
  },
  {
    id: "class-11-12",
    title: "Class 11–12 / Senior Secondary",
    shortLabel: "Class 11–12",
    badge: "Pre-University / JEE & NEET",
    summary:
      "Calculus, vectors, rotational mechanics, electromagnetism, organic mechanisms, chemical thermodynamics, and OOP/SQL.",
    subjects: [
      {
        id: "c1112-math",
        name: "Class 11–12 Calculus, Vectors & Matrices",
        domain: "Mathematics",
        recommendedLevel: "intermediate",
        linkedTemplateKey: "math",
        concepts: [
          "Limits, Continuity & Differentiability",
          "Integrals & Differential Equations",
          "Matrices & Determinants",
          "Vectors & 3D Lines/Planes",
          "Permutations, Combinations & Bayes Theorem",
          "Conic Sections",
        ],
        goal: "Master JEE/Board calculus, vector algebra, matrices, and conditional probability.",
        sampleProblem: "Find the derivative d/dx of (3x^4 - 5x^2 + 7x - 2) and evaluate at x = 1.",
      },
      {
        id: "c1112-physics",
        name: "Class 11–12 Electromagnetism & Modern Physics",
        domain: "Physics",
        recommendedLevel: "intermediate",
        linkedTemplateKey: "physics",
        concepts: [
          "Rotational Inertia & Torque",
          "Electrostatics & Gauss Law",
          "Kirchhoff's Laws & Faraday Induction",
          "Wave Optics & Interference",
          "Photoelectric Effect & Nuclear Decay",
        ],
        goal: "Derive and solve problems in rotational dynamics, Maxwell/Faraday induction, and quanta.",
        sampleProblem:
          "Calculate the de Broglie wavelength of an electron accelerated from rest through 100 V.",
      },
      {
        id: "c1112-chem",
        name: "Class 11–12 Physical & Organic Chemistry",
        domain: "Chemistry",
        recommendedLevel: "intermediate",
        linkedTemplateKey: "chemistry",
        concepts: [
          "Thermodynamics (ΔG = ΔH - TΔS)",
          "Chemical Equilibrium & Electrochemistry",
          "SN1 vs SN2 & E1/E2 Mechanisms",
          "Aldol, Cannizzaro & Coordination Complexes",
        ],
        goal: "Predict reaction spontaneity, electrode potentials, and organic reaction pathways.",
        sampleProblem:
          "Compare SN1 and SN2 nucleophilic substitution mechanisms with stereochemistry and solvent effects.",
      },
      {
        id: "c1112-cs",
        name: "Class 11–12 Data Structures & SQL",
        domain: "Computer Science",
        recommendedLevel: "intermediate",
        linkedTemplateKey: "computer-science",
        concepts: [
          "Stacks, Queues & File Handling",
          "Recursion & Binary Search",
          "Relational Algebra & SQL Joins",
          "Computer Networks (TCP/IP Basics)",
        ],
        goal: "Write recursive algorithms, stack evaluators, and multi-table SQL queries.",
        sampleProblem:
          "Write an SQL query using INNER JOIN and GROUP BY to count orders per customer.",
      },
    ],
  },
  {
    id: "btech",
    title: "UG / Undergraduate Degrees (B.Tech, B.Sc, B.E, BCA, BBA)",
    shortLabel: "UG Courses",
    badge: "Complete UG Catalog",
    summary:
      "Complete undergraduate curricula across CSE, AI & Data Science, ECE, EEE, Mechanical, Civil, Aerospace, Biotechnology, B.Sc Sciences, BCA, and BBA Analytics.",
    subjects: [
      {
        id: "bt-math",
        name: "B.Tech Engineering Mathematics (LA, Laplace, PDE)",
        domain: "Engineering Math",
        recommendedLevel: "advanced",
        linkedTemplateKey: "math",
        concepts: [
          "Eigenvalues & Diagonalization",
          "Laplace & Fourier Transforms",
          "Partial Differential Equations",
          "Vector Calculus (Stokes & Divergence)",
          "Numerical Methods (Newton-Raphson, RK4)",
        ],
        goal: "Apply Laplace transforms, eigenvalues, and numerical methods to engineering systems.",
        sampleProblem:
          "Find the eigenvalues and eigenvectors of the 2x2 matrix [[4, 1], [2, 3]].",
      },
      {
        id: "bt-cs",
        name: "B.Tech CSE & BCA — DSA, OS, DBMS & Networks",
        domain: "Computer Science",
        recommendedLevel: "advanced",
        linkedTemplateKey: "computer-science",
        concepts: [
          "Dynamic Programming & Graph Algorithms",
          "CPU Scheduling, Deadlocks & Paging",
          "ACID Transactions & B+ Trees",
          "TCP Congestion Control & Routing",
        ],
        goal: "Design optimal algorithms and reason about OS concurrency, DBMS indexing, and networks.",
        sampleProblem:
          "Solve the recurrence T(n) = 2T(n/2) + n log n using the Master Theorem or recursion tree.",
      },
      {
        id: "ug-aiml",
        name: "B.Tech AI, Machine Learning & Data Science",
        domain: "Artificial Intelligence",
        recommendedLevel: "advanced",
        concepts: [
          "Linear & Logistic Regression",
          "Support Vector Machines & Decision Trees",
          "Neural Networks & Backpropagation",
          "PCA, Clustering & Feature Engineering",
        ],
        goal: "Build end-to-end supervised and unsupervised machine learning pipelines.",
        sampleProblem:
          "Compare L1 (Lasso) and L2 (Ridge) regularization with respect to feature sparsity and weight decay.",
      },
      {
        id: "bt-mech-eg",
        name: "B.Tech Mechanical Engineering, CAD & Thermofluids",
        domain: "Mechanical & CAD",
        recommendedLevel: "advanced",
        linkedTemplateKey: "mechanical-engineering",
        concepts: [
          "Orthographic & Isometric Projections",
          "Entropy, Rankine & Brayton Cycles",
          "Strength of Materials (Bending & Torsion)",
          "Bernoulli & Boundary Layer Flow",
        ],
        goal: "Analyze power cycles, stress/strain diagrams, and 3D engineering projections.",
        sampleProblem:
          "A Carnot engine operates between 600 K and 300 K, absorbing 800 J of heat. Find work output and efficiency.",
      },
      {
        id: "bt-ece",
        name: "B.Tech ECE & EEE — Signals, VLSI, Power & Control",
        domain: "Electronics & Electrical",
        recommendedLevel: "advanced",
        concepts: [
          "Z-Transform & DFT/FFT",
          "Bode Plots & Routh-Hurwitz Stability",
          "CMOS Logic, Op-Amps & Three-Phase Power",
          "RTOS Interrupts & Embedded ARM/RISC-V",
        ],
        goal: "Evaluate system stability in Laplace/Z domains and design embedded hardware pipelines.",
        sampleProblem:
          "Determine stability using the Routh-Hurwitz criterion for s^3 + 4s^2 + 5s + 2 = 0.",
      },
      {
        id: "ug-civil-aero",
        name: "B.Tech Civil & Aerospace Structures & Propulsion",
        domain: "Civil & Aerospace",
        recommendedLevel: "advanced",
        concepts: [
          "Structural Analysis, Shear Force & Bending Moment",
          "Soil Mechanics & Geotechnical Bearing Capacity",
          "Compressible Aerodynamics & Lift-Drag Polar",
          "Turbojet & Rocket Isp Propulsion",
        ],
        goal: "Analyze beams, foundations, airfoil lift curves, and aerospace propulsion cycles.",
        sampleProblem:
          "Find the maximum bending moment of a simply supported beam of span L under central point load W.",
      },
      {
        id: "ug-biotech",
        name: "B.Tech Biotechnology & B.Sc Chemistry / Life Sciences",
        domain: "Biotechnology & Sciences",
        recommendedLevel: "advanced",
        linkedTemplateKey: "chemistry",
        concepts: [
          "Molecular Biology, PCR & CRISPR-Cas9",
          "Enzyme Kinetics (Michaelis-Menten)",
          "Bioprocess Reactors & Fermentation",
          "Spectroscopy & Organic Synthesis",
        ],
        goal: "Model enzyme kinetics, genetic engineering workflows, and bioprocess mass transfer.",
        sampleProblem:
          "Derive the Michaelis-Menten equation v = Vmax[S]/(Km + [S]) and state what Km represents.",
      },
      {
        id: "ug-bsc-bba",
        name: "B.Sc Physics/Math & BBA / B.Com Quantitative Economics",
        domain: "Pure Sciences & Commerce",
        recommendedLevel: "intermediate",
        linkedTemplateKey: "physics",
        concepts: [
          "Quantum Mechanics & Statistical Physics",
          "Abstract Algebra & Real Analysis",
          "Micro/Macroeconomics & Financial Accounting",
          "Business Analytics & Corporate Valuation (NPV/IRR)",
        ],
        goal: "Master rigorous undergraduate physics, pure mathematics, and quantitative finance.",
        sampleProblem:
          "Evaluate NPV and IRR for a 3-year investment costing $10,000 returning $4,000, $4,500, and $5,000 at 10% discount rate.",
      },
    ],
  },
  {
    id: "mtech",
    title: "PG / Postgraduate Degrees (M.Tech, M.Sc, MCA, MBA)",
    shortLabel: "PG Courses",
    badge: "Complete PG Catalog",
    summary:
      "Postgraduate specializations in Deep Learning Transformers, Distributed Cloud Systems, Cybersecurity, VLSI/FEA, Data Science, Quantitative Finance, and MBA Strategy.",
    subjects: [
      {
        id: "mt-ai-ml",
        name: "M.Tech AI, Deep Learning & Generative Foundation Models",
        domain: "AI & Machine Learning",
        recommendedLevel: "advanced",
        concepts: [
          "Scaled Dot-Product Self-Attention & LoRA",
          "Transformers, FlashAttention & KV-Cache",
          "Diffusion Models & Flow Matching",
          "RLHF, PPO, DPO & Multimodal Alignment",
        ],
        goal: "Derive gradients, attention complexity, and distributed training schedules.",
        sampleProblem:
          "Derive why Scaled Dot-Product Attention divides QK^T by sqrt(d_k) using variance analysis.",
      },
      {
        id: "mt-dist",
        name: "M.Tech / MCA Distributed Systems & Cloud Architecture",
        domain: "Systems Engineering",
        recommendedLevel: "advanced",
        concepts: [
          "Lamport Clocks & Vector Timestamps",
          "Raft & Paxos Consensus Safety",
          "CAP / PACELC & Two-Phase Commit",
          "Kubernetes Scheduling & Microservices Resilience",
        ],
        goal: "Prove safety and liveness invariants in fault-tolerant replicated state machines.",
        sampleProblem:
          "Explain how Raft guarantees Leader Completeness during split votes and network partitions.",
      },
      {
        id: "pg-cybersec",
        name: "M.Tech Cybersecurity, Network Defense & Cryptography",
        domain: "Cybersecurity",
        recommendedLevel: "advanced",
        concepts: [
          "Zero-Trust Architecture & TLS 1.3 Handshake",
          "Web Application Firewalls, CSP & OWASP Top 10",
          "Public Key Infrastructure, AES-GCM & Elliptic Curves",
          "Threat Modeling & Memory Safety (ASLR/CFI)",
        ],
        goal: "Architect resilient zero-trust backends, defend against injections, and prove protocol security.",
        sampleProblem:
          "Contrast symmetric authenticated encryption (AES-GCM) with ECDHE key exchange in TLS 1.3.",
      },
      {
        id: "mt-opt",
        name: "M.Tech Data Science, Convex Optimization & Stochastic Control",
        domain: "Applied Mathematics",
        recommendedLevel: "advanced",
        concepts: [
          "Lagrangian Duality & KKT Conditions",
          "Stochastic Gradient Descent, AdamW & Proximal Methods",
          "Markov Decision Processes & Kalman Filters",
          "Bayesian Inference & Time-Series Forecasting",
        ],
        goal: "Formulate constrained optimization duals and convergence proofs.",
        sampleProblem:
          "State and apply the KKT conditions to minimize x^2 + y^2 subject to x + y >= 4.",
      },
      {
        id: "mt-vlsi-fea",
        name: "M.Tech VLSI Design, Robotics & Computational FEA/CFD",
        domain: "Hardware & Robotics",
        recommendedLevel: "advanced",
        concepts: [
          "Static Timing Analysis (Setup/Hold Slack)",
          "Weak Form Galerkin & Stiffness Assembly",
          "Navier-Stokes FVM Discretization",
          "SLAM, Inverse Kinematics & ROS2 Control",
        ],
        goal: "Verify multi-GHz ASIC timing closure, autonomous robot kinematics, and finite element solvers.",
        sampleProblem:
          "Given clock period 2 ns, launch clk-to-q 0.3 ns, logic 1.4 ns, setup 0.25 ns, calculate setup slack.",
      },
      {
        id: "pg-mba-quant",
        name: "MBA Strategy, Supply Chain & Quantitative Finance",
        domain: "Management & Finance",
        recommendedLevel: "advanced",
        concepts: [
          "Black-Scholes Option Pricing & Greeks",
          "Portfolio Optimization (Markowitz Efficient Frontier)",
          "Operations Research, Linear Programming & Six Sigma",
          "Product Strategy, Unit Economics & Market Design",
        ],
        goal: "Solve stochastic valuation, portfolio hedging, and operations optimization models.",
        sampleProblem:
          "Explain the economic meaning of Delta and Vega in the Black-Scholes European call pricing model.",
      },
      {
        id: "pg-msc-phys-bio",
        name: "M.Sc Advanced Physics, Computational Chemistry & Genomics",
        domain: "Postgraduate Sciences",
        recommendedLevel: "advanced",
        concepts: [
          "Density Functional Theory & Molecular Dynamics",
          "Relativistic Quantum Mechanics (Dirac Equation)",
          "Next-Gen Sequencing & Protein Folding Models",
          "Ultrafast Spectroscopy & Nanomaterials",
        ],
        goal: "Apply computational chemistry, Dirac theory, and bioinformatics to experimental systems.",
        sampleProblem:
          "Explain the Kohn-Sham theorem in Density Functional Theory and why exchange-correlation approximations matter.",
      },
    ],
  },
  {
    id: "phd",
    title: "Ph.D / Doctoral Research & Frontier Programs",
    shortLabel: "Ph.D Courses",
    badge: "Complete Ph.D Catalog",
    summary:
      "Complete doctoral tracks across Formal Verification, Theoretical CS, AI Alignment & Causal Inference, Functional Analysis, QFT, Computational Biology, and Dissertation Research.",
    subjects: [
      {
        id: "phd-math",
        name: "Ph.D Pure & Applied Mathematics (Functional Analysis & PDEs)",
        domain: "Pure & Applied Math",
        recommendedLevel: "advanced",
        concepts: [
          "Lebesgue Measure & Dominated Convergence",
          "Banach & Hilbert Spaces",
          "Spectral Theorem for Self-Adjoint Operators",
          "Sobolev Spaces & Weak Solutions to PDEs",
        ],
        goal: "Construct rigorous measure-theoretic and operator-theoretic proofs.",
        sampleProblem:
          "Prove the existence and uniqueness part of the Banach Fixed-Point Theorem on a complete metric space.",
      },
      {
        id: "phd-cs-theory",
        name: "Ph.D Theoretical CS, Post-Quantum Crypto & Formal Methods",
        domain: "Theoretical CS",
        recommendedLevel: "advanced",
        concepts: [
          "Cook-Levin & Interactive Proofs (IP = PSPACE)",
          "Zero-Knowledge SNARKs & Post-Quantum Lattices",
          "Dependent Type Theory & Curry-Howard",
          "Differential Privacy & Formal Program Verification",
        ],
        goal: "Analyze hardness reductions, cryptographic soundness, and formal verification invariants.",
        sampleProblem:
          "Outline the intuition and completeness/soundness guarantee of a zero-knowledge proof protocol.",
      },
      {
        id: "phd-ai-causal",
        name: "Ph.D Causal Inference, AI Alignment & Statistical Learning",
        domain: "Frontier AI Research",
        recommendedLevel: "advanced",
        concepts: [
          "Pearl Do-Calculus & Structural Causal Models",
          "PAC-Bayes Generalization & Rademacher Complexity",
          "Mechanistic Interpretability & Superposition",
          "Empirical Risk vs Distributional Robustness",
        ],
        goal: "Derive identifiability proofs, generalization bounds, and experimental ablation designs.",
        sampleProblem:
          "Explain when back-door adjustment identifies P(Y | do(X)) in a directed acyclic causal graph.",
      },
      {
        id: "phd-physics",
        name: "Ph.D Theoretical Physics (QFT, Condensed Matter & Cosmology)",
        domain: "Theoretical Physics",
        recommendedLevel: "advanced",
        concepts: [
          "Path Integral Quantization & Feynman Diagrams",
          "Renormalization Group Flow & Fixed Points",
          "Gauge Symmetries & Spontaneous Symmetry Breaking",
          "Topological Quantum Phases & Many-Body Localization",
        ],
        goal: "Derive partition functions, RG beta functions, and symmetry-breaking Goldstone modes.",
        sampleProblem:
          "Explain Goldstone's theorem when a continuous global symmetry is spontaneously broken.",
      },
      {
        id: "phd-bio-comp",
        name: "Ph.D Computational Biology, Structural Proteomics & Neuroscience",
        domain: "Life Sciences Research",
        recommendedLevel: "advanced",
        concepts: [
          "Single-Cell RNA-seq Trajectory Inference",
          "Equivariant Graph Neural Nets for Protein Docking",
          "Hodgkin-Huxley & Spiking Neural Dynamics",
          "Evolutionary Game Theory & Phylogenetics",
        ],
        goal: "Design statistical and biophysical models for cellular dynamics and macromolecular folding.",
        sampleProblem:
          "Explain why SE(3)-equivariance improves 3D molecular conformation and protein docking prediction.",
      },
      {
        id: "phd-research-methods",
        name: "Ph.D Research Methodology, LaTeX, Peer Review & Ethics",
        domain: "Doctoral Methodology",
        recommendedLevel: "advanced",
        concepts: [
          "Hypothesis Formulation & Statistical Power Analysis",
          "Systematic Literature Synthesis & Citation Graphs",
          "Reproducible Benchmarks, p-Hacking Prevention & Ethics",
          "Grant Proposals & Top-Venue Paper Structuring",
        ],
        goal: "Design statistically sound experiments, write referee-proof proofs, and structure dissertations.",
        sampleProblem:
          "Design an ablation study and Bonferroni-corrected hypothesis test to validate a novel neural architecture.",
      },
    ],
  },
];

export function getAcademicBand(id?: string): AcademicBand {
  return ACADEMIC_BANDS.find((b) => b.id === id) || ACADEMIC_BANDS[0];
}

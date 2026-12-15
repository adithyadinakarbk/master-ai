/**
 * Curated Subject & Google Drive Study Notes Knowledge Base
 * Grounds AI Tutor answers, Lesson Generation, and 100+ Topic MCQ banks across:
 * 1) Synced Google Drive B.Tech study folders (1z0XOzIMNnNle8DgwU3SfiUeEKCiNpjge)
 * 2) Class 6–12 School Foundations, UG (B.Tech/B.Sc/BBA), PG (M.Tech/M.Sc/MCA/MBA), and Ph.D research tracks.
 */

import type { AcademicLevelId } from "./types.ts";

export interface SubjectNoteEntry {
  id: string;
  subject: string;
  courseCode?: string;
  band: AcademicLevelId;
  sourceType: "google-drive" | "curriculum";
  driveFolder?: string;
  keywords: string[];
  summary: string;
  keyPoints: string[];
  formulasAndTheorems: string[];
  workedExample: string;
  labOrPracticeHighlights?: string[];
}

export const SUBJECT_NOTES_KB: SubjectNoteEntry[] = [
  // =========================================================================
  // 1. GOOGLE DRIVE B.TECH SUBJECT NOTES
  // =========================================================================
  {
    id: "drive-math-mvt",
    subject: "Engineering Mathematics-1 (Rolle's & LMVT Calculus)",
    courseCode: "MTF101B",
    band: "btech",
    sourceType: "google-drive",
    driveFolder: "engineering maths / Rolle's, Lagranges Theorem.pdf + Tutorials 1–4",
    keywords: [
      "rolle",
      "rolles",
      "lagrange",
      "mean value theorem",
      "lmvt",
      "mtf101b",
      "clairot",
      "clairaut",
      "partial derivative",
      "euler homogeneous",
      "beta",
      "gamma",
      "jacobian",
      "taylor",
      "maclaurin",
    ],
    summary:
      "Differential and multivariable calculus notes covering Rolle's Theorem, Lagrange's Mean Value Theorem (LMVT), partial derivatives, Clairaut's symmetry, Euler's theorem on homogeneous functions, Jacobians, and Beta/Gamma improper integrals.",
    keyPoints: [
      "Rolle's Theorem requires: (1) f continuous on closed [a,b], (2) f differentiable on open (a,b), and (3) f(a) = f(b); then ∃ c ∈ (a,b) with f'(c) = 0.",
      "Rolle's Theorem fails for tan(x) on [0, π] (infinite discontinuity at π/2) and (x-2)^(2/3) on [1, 3] (cusp non-differentiability at x = 2).",
      "Lagrange's Mean Value Theorem (LMVT): if f is continuous on [a,b] and differentiable on (a,b), ∃ c ∈ (a,b) such that f'(c) = [f(b) - f(a)] / (b - a).",
      "Clairaut's Theorem: continuous second partial derivatives imply mixed partial symmetry f_xy = f_yx.",
      "Euler's Homogeneous Theorem: for degree n homogeneous u(x,y), x(∂u/∂x) + y(∂u/∂y) = n·u.",
    ],
    formulasAndTheorems: [
      "Rolle's condition: f(a)=f(b) ⇒ f'(c)=0 for some c ∈ (a,b)",
      "LMVT: f'(c) = [f(b) - f(a)] / (b - a)",
      "Beta-Gamma relation: B(m, n) = Γ(m)Γ(n) / Γ(m+n), Γ(1/2) = √π",
      "Clairaut: ∂²f/∂x∂y = ∂²f/∂y∂x",
    ],
    workedExample:
      "Exothermic batch reactor T(t) = 50 + 12t - 1.5t² on [0, 8]: T(0) = T(8) = 50°C and T(t) is polynomial ⇒ T'(c) = 12 - 3c = 0 gives c = 4 min and T_max = 74°C.",
    labOrPracticeHighlights: [
      "Speeding Proof via LMVT: 180 km in 2 hr ⇒ average velocity 90 km/h ⇒ instantaneous speed = 90 km/h > 70 km/h limit at some instant.",
      "Beam deflection y(x) = Kx(x⁴ - 120x² + 3024) on [0, 6]: y(0)=y(6)=0 ⇒ peak deflection at x = √(36 - 24√30/5) ≈ 3.12 m.",
    ],
  },
  {
    id: "drive-phys-pyb101a",
    subject: "Engineering Physics (Rigid Body, LASER, Optical Fibre, Crystals, Fluids)",
    courseCode: "PYB101A / PYF102B",
    band: "btech",
    sourceType: "google-drive",
    driveFolder: "engineering physics / Notes pdf (Dr. Darshan G P)",
    keywords: [
      "rigid body",
      "flywheel",
      "moment of inertia",
      "parallel axis",
      "perpendicular axis",
      "laser",
      "einstein coefficients",
      "population inversion",
      "optical fibre",
      "numerical aperture",
      "acceptance angle",
      "crystal structure",
      "bragg",
      "miller indices",
      "fluid dynamics",
      "bernoulli",
      "pyb101a",
      "pyf102b",
    ],
    summary:
      "Lecture notes by Dr. Darshan G P covering Moment of Inertia & Flywheel dynamics, Crystal lattices & Bragg diffraction, LASER quantum transitions, Optical Fibre waveguiding, and Fluid Dynamics.",
    keyPoints: [
      "Perpendicular Axis Theorem (planar lamina): I_z = I_x + I_y. Parallel Axis Theorem: I = I_cm + M·a².",
      "Flywheel Moment of Inertia: falling mass m accelerates at a = 2S/t² giving I = m·r²((g/a) - 1) = m·r²((g·t²)/(2S) - 1).",
      "LASER action requires stimulated emission > spontaneous emission via population inversion (metastable state + optical pumping + resonant cavity).",
      "Optical Fibre total internal reflection occurs when θ_i < θ_accept; Numerical Aperture NA = √(n₁² - n₂²) ≈ n₁√(2Δ).",
      "Cubic Atomic Packing Factors: Simple Cubic (SC) = 0.52, Body-Centered Cubic (BCC) = 0.68, Face-Centered Cubic (FCC) = 0.74.",
    ],
    formulasAndTheorems: [
      "Disc perpendicular M.I: I = MR²/2; Parallel diameter: I = MR²/4",
      "Rectangular plate M.I: I_zz = M(L² + B²)/12",
      "Flywheel: I = m r² (g t² / (2S) - 1)",
      "Bragg's Law: nλ = 2d sinθ; Interplanar d_hkl = a / √(h² + k² + l²)",
      "Numerical Aperture: NA = n₀ sinθ₀ = √(n₁² - n₂²); V = (2πa/λ)·NA",
    ],
    workedExample:
      "If core index n₁ = 1.50 and cladding index n₂ = 1.48 in air (n₀ = 1), NA = √(1.50² - 1.48²) = √(2.25 - 2.1904) ≈ 0.244, and acceptance angle θ₀ = arcsin(0.244) ≈ 14.1°.",
    labOrPracticeHighlights: [
      "Torsional pendulum modulus of rigidity, Flywheel M.I experiment, Diode Laser diffraction grating wavelength, Optical Fibre attenuation & bending loss.",
    ],
  },
  {
    id: "drive-chem-cyb102a",
    subject: "Chemistry of Materials for Emerging Technologies",
    courseCode: "CYB102A",
    band: "btech",
    sourceType: "google-drive",
    driveFolder: "engineering chemistry / CS_B.Tech_CSEAIML_revised.docx + Sessions 1–30",
    keywords: [
      "cyb102a",
      "battery",
      "batteries",
      "lithium",
      "solid state battery",
      "corrosion",
      "tafel",
      "display",
      "liquid crystal",
      "lcd",
      "oled",
      "p3ht",
      "pvk",
      "sensor",
      "band theory",
      "semiconductor",
      "pn junction",
      "dielectric",
      "gaas",
      "gan",
      "graphene",
      "cnt",
      "cvd",
      "moore",
      "nanofluid",
      "shape memory",
      "ewaste",
      "e-waste",
    ],
    summary:
      "CYB102A Theory & 18-Lab Manual covering Batteries & Corrosion protection, LCD/OLED Optoelectronic Displays & Sensors, Band Theory & Si/GaAs/GaN Semiconductors & Dielectrics, and Graphene/CNT/CVD/Shape-Memory/e-Waste Sustainability.",
    keyPoints: [
      "Unit 1 (Energy & Corrosion): Primary dry cells vs Li-ion intercalation (LiCoO₂/graphite) & solid-state electrolytes; differential aeration & galvanic corrosion of PCBs/IC leads protected via conformal coatings, cathodic protection & electroless plating.",
      "Unit 2 (Display & Sensors): Thermotropic liquid crystals (nematic, smectic, cholesteric) for TN-LCDs; OLED electroluminescence using conjugated polymers polythiophene (P3HT) & polyvinylcarbazole (PVK); potentiometric & amperometric electrochemical sensors.",
      "Unit 3 (Electronic Materials): Band gap classifies conductors, semiconductors (Si indirect 1.12 eV vs GaAs direct 1.42 eV for high-speed optoelectronics, GaN wide 3.4 eV for power electronics), n/p-type doping, p-n depletion barrier & dielectric polarization.",
      "Unit 4 (Advanced Nanomaterials & Sustainability): Graphene sp² honeycomb, SWCNT/MWCNT chirality, Chemical Vapor Deposition (CVD), lithography at physical limits of Moore's Law, Nitinol (Ni-Ti) shape-memory thermoelastic martensite transformation, e-waste hydrometallurgical recovery.",
    ],
    formulasAndTheorems: [
      "Nernst Equation: E = E° - (0.0591/n) log₁₀(Q) at 298 K",
      "Conductivity of semiconductor: σ = n·e·μ_e + p·e·μ_h; Mass action: n·p = n_i²",
      "Clausius-Mossotti dielectric relation & Beer-Lambert colorimetry: A = ε·c·l",
      "Direct bandgap (GaAs) emits photons efficiently; indirect bandgap (Si) requires phonon assistance",
    ],
    workedExample:
      "Why is Gallium Arsenide (GaAs, 1.42 eV direct bandgap) chosen over Silicon (1.12 eV indirect bandgap) for LEDs and laser diodes? Direct electron-hole recombination conserves crystal momentum without a lattice phonon, giving high radiative efficiency.",
    labOrPracticeHighlights: [
      "Key CYB102A Labs: Conductometric acid mixture titration, pKa via Glass/Ag-AgCl electrode, FAS vs K₂Cr₂O₇ potentiometric redox titration, Tafel corrosion rate of Cu/Al, Quantum Dot synthesis, PCB fabrication, Cyclic Voltammetry & EIS.",
    ],
  },
  {
    id: "drive-cs-csf106b",
    subject: "Introduction to Computer Science & Python Programming",
    courseCode: "CSF106B",
    band: "btech",
    sourceType: "google-drive",
    driveFolder: "introduction to computer science / theory + CSE_LabManual.docx",
    keywords: [
      "csf106b",
      "flowchart",
      "algorithm",
      "python",
      "conditional",
      "if else",
      "loop",
      "while",
      "for loop",
      "list",
      "tuple",
      "string",
      "slicing",
      "immutable",
      "mutable",
      "operator",
      "file handling",
      "function",
      "data type",
    ],
    summary:
      "B.Tech Semester 1 CSF106B theory PDFs (01–18) and 9-experiment Python Lab Manual covering algorithms, flowcharts, Python variables/types, operators, I/O, conditionals, loops, strings, lists, tuples, functions, and file handling.",
    keyPoints: [
      "Algorithms must satisfy 5 properties: Finiteness, Definiteness, Input, Output, and Effectiveness.",
      "Flowchart symbols: Oval (Start/Stop), Parallelogram (Input/Output), Rectangle (Process), Diamond (Decision), Arrows (Flow).",
      "Python Mutable vs Immutable: Lists (`[]`, `.append()`, `.sort()`) are mutable; Strings (`'...'`) and Tuples (`(...)`) are immutable.",
      "Operator precedence: `()` → `**` → unary `+/-` → `* / // %` → `+ -` → comparisons → `not` → `and` → `or`.",
      "File handling best practice: `with open('data.txt', 'r', encoding='utf-8') as f:` guarantees automatic closing even on exceptions.",
    ],
    formulasAndTheorems: [
      "Floor division `7 // 2 == 3`, Modulo `7 % 2 == 1`, Power `2 ** 3 == 8`",
      "Slice `s[start:stop:step]`: `s[::-1]` reverses sequence in O(n)",
      "Single-element tuple MUST include trailing comma: `t = (42,)` (not `(42)`)",
    ],
    workedExample:
      "Compare `list` vs `tuple` in Python: `nums = [1, 2, 3]; nums[0] = 9` succeeds (lists are mutable), whereas `pt = (1, 2); pt[0] = 9` raises `TypeError` (tuples are immutable and hashable as dictionary keys when elements are immutable).",
    labOrPracticeHighlights: [
      "9 CSF106B Labs: IDE interactive vs script mode, data types/expressions, formatted I/O, branching logic, loops/primes/patterns, string palindrome/vowel counts, functions/recursion, file word-count, list/tuple operations.",
    ],
  },
  {
    id: "drive-eg-mef103b",
    subject: "Engineering Graphics & CAD",
    courseCode: "MEF103B",
    band: "btech",
    sourceType: "google-drive",
    driveFolder: "engineering graphics / MEF103B Lectures 00–12",
    keywords: [
      "mef103b",
      "engineering graphics",
      "orthographic",
      "first angle",
      "third angle",
      "projection",
      "true length",
      "hp",
      "vp",
      "section of solids",
      "development of surfaces",
      "isometric",
      "isometric scale",
      "apparent angle",
    ],
    summary:
      "MEF103B Lectures 00–12 covering First-Angle Orthographic Projections, Projections of Points, Straight Lines (True Length vs Apparent Length), Planes, Solids, Sectioning & Surface Development, and Isometric Drawings.",
    keyPoints: [
      "In First-Angle Projection (BIS standard): Object sits in Quadrant I (in front of VP, above HP); Front View is above XY line, Top View is below XY line.",
      "True Length (TL) of an inclined line lies flat when rotated parallel to the reference plane; apparent inclinations α > θ and β > φ when inclined to both HP and VP.",
      "Development methods: Parallel-line method for prisms/cylinders; Radial-line method for pyramids/cones; Triangulation for transition pieces.",
      "Isometric Projection foreshortens edges using Isometric Scale = √(2/3) ≈ 0.8165 (~81.6% of true length); Isometric View draws true lengths at 30°.",
    ],
    formulasAndTheorems: [
      "Isometric Scale Ratio = Isometric Length / True Length = √2 / √3 ≈ 0.8165",
      "Angle between isometric axes = 120°; horizontal base inclinations = 30°",
      "Octant sign rule: Quadrant I (above HP ⇒ y_FV > 0, in front of VP ⇒ y_TV < 0 below XY)",
    ],
    workedExample:
      "A 60 mm square prism edge appears as 60 × 0.8165 = 49.0 mm in Isometric Projection along a 30° isometric axis, whereas in an Isometric View it is drawn at full 60 mm.",
  },
  {
    id: "drive-mech-med101a",
    subject: "Elements of Mechanical Engineering & Workshop",
    courseCode: "MED101A",
    band: "btech",
    sourceType: "google-drive",
    driveFolder: "Introduction to mechanical engineering / IC Engines, Energy, Belt & Gear, Lathe",
    keywords: [
      "med101a",
      "ic engine",
      "four stroke",
      "two stroke",
      "otto",
      "diesel",
      "ev",
      "hybrid",
      "belt drive",
      "gear train",
      "velocity ratio",
      "pelton",
      "kaplan",
      "francis",
      "nuclear",
      "tidal",
      "lathe",
      "drilling",
      "welding",
      "soldering",
      "brazing",
    ],
    summary:
      "MED101A Theory & Workshop Manual covering Thermal/Hydro/Tidal/Nuclear/Solar/Wind Energy Systems, 4-Stroke & 2-Stroke IC Engines, EV/Hybrid vehicles, Belt/Gear Drives numericals, and Lathe/Drilling/Welding joining processes.",
    keyPoints: [
      "4-Stroke IC Engine completes 1 power stroke every 2 crankshaft revolutions (720°): Suction, Compression, Power/Expansion, Exhaust; 2-Stroke fires every 1 revolution (360°).",
      "SI (Petrol/Otto) ignites air-fuel mixture via spark plug; CI (Diesel) compresses pure air to high temperature for self-ignition.",
      "Belt Drive Velocity Ratio (with thickness t): N₂/N₁ = (d₁ + t) / (d₂ + t) × (1 - slip/100); Open belt length L = π(r₁+r₂) + 2C + (r₁-r₂)²/C.",
      "Spur Gear center distance C = m(T₁ + T₂)/2 where module m = pitch circle diameter / teeth.",
      "Joining thermal hierarchy: Soldering (< 450°C filler), Brazing (> 450°C capillary non-ferrous filler), Arc/Gas Welding (melts base metal edge).",
    ],
    formulasAndTheorems: [
      "Indicated Power IP = (P_m · L · A · n · k) / 60,000 kW; Brake Power BP = 2πNT / 60,000 kW",
      "Mechanical Efficiency η_mech = BP / IP",
      "Belt tension ratio: T₁ / T₂ = e^(μ·θ)",
      "Gear Train Velocity Ratio: ω_driver / ω_driven = T_driven / T_driver",
    ],
    workedExample:
      "A 400 mm driver pulley rotates at 1200 rpm driving a 200 mm follower with 2% belt slip: N₂ = 1200 × (400/200) × (1 - 0.02) = 2400 × 0.98 = 2352 rpm.",
  },
  {
    id: "drive-design-thinking",
    subject: "Design Thinking & Idea Lab",
    courseCode: "DTIL",
    band: "btech",
    sourceType: "google-drive",
    driveFolder: "Design thinking and idea lab / Theory (95-Question Bank + PPTX)",
    keywords: [
      "design thinking",
      "kolb",
      "empathize",
      "define",
      "ideate",
      "prototype",
      "test",
      "orange",
      "biomimicry",
      "velcro",
      "convergent",
      "divergent",
      "lateral thinking",
      "self-awareness",
      "diverger",
      "assimilator",
      "converger",
      "accommodator",
    ],
    summary:
      "Human-Centered Design & Innovation notes covering Self-Awareness, Kolb's Experiential Learning Cycle, 5-Stage Design Thinking (`Empathize → Define → Ideate → Prototype → Test`), Lateral/Radiant thinking, and Biomimicry.",
    keyPoints: [
      "5 Stages of Design Thinking: Empathize (user interviews/observation) → Define (User-Need-Insight / OrAnGe statement) → Ideate (defer judgment, encourage wild ideas) → Prototype (low-fidelity cardboard/wireframes to test fast) → Test (authentic user feedback & iteration).",
      "Kolb's 4-Stage Learning Cycle: Concrete Experience (Doing) → Reflective Observation (Watching) → Abstract Conceptualization (Thinking) → Active Experimentation (Applying).",
      "Kolb's 4 Learning Styles: Diverger (reflecting/discussing), Assimilator (theory/reading), Converger (practical problem solving), Accommodator (hands-on experimentation & risk).",
      "Lateral Thinking combines creativity + logic ('thinking outside the box'); Mind Mapping uses radiant thinking; Biomimicry adapts nature's designs (e.g., burrs inspiring Velcro).",
    ],
    formulasAndTheorems: [
      "Problem Statement Template: [User] needs a way to [User's Need] because [Insight]",
      "Memory Pipeline: Encoding → Storage → Retrieval",
      "Ideation Golden Rule: Defer judgment (Divergent) before Filtering (Convergent)",
    ],
    workedExample:
      "When a team designs a cardboard school bag mock-up to test strap weight comfort before manufacturing, they are executing Low-Fidelity Prototyping so user behavior reveals hidden flaws cheaply.",
  },
  {
    id: "drive-evs-mcc102a",
    subject: "Environmental Studies & Sustainability",
    courseCode: "MCC102A",
    band: "btech",
    sourceType: "google-drive",
    driveFolder: "EVS / Sessions 01–22 + Term Test-2 Question Bank",
    keywords: [
      "evs",
      "mcc102a",
      "biodiversity",
      "hotspot",
      "western ghats",
      "ecosystem",
      "eutrophication",
      "bod",
      "cod",
      "air pollution",
      "acid rain",
      "ozone",
      "wildlife protection act",
      "epa 1986",
      "chipko",
    ],
    summary:
      "MCC102A Environmental Studies covering Natural Resources, Ecosystem Energy Flow (10% Law), Indian Biodiversity Hotspots, Pollution Indices (BOD/COD/AQI), and Environmental Legislation.",
    keyPoints: [
      "Ecosystems follow Lindeman's 10% energy transfer law across trophic levels; pyramid of energy is always upright.",
      "India's 4 Global Biodiversity Hotspots: Western Ghats & Sri Lanka, Eastern Himalayas, Indo-Burma, and Sundaland (Nicobar).",
      "In-situ conservation (National Parks, Wildlife Sanctuaries, Biosphere Reserves) vs Ex-situ conservation (Seed banks, Zoos, Botanical Gardens).",
      "Key Indian Acts: Wildlife Protection Act (1972), Water Act (1974), Forest Conservation Act (1980), Air Act (1981), Environment Protection Act (1986).",
    ],
    formulasAndTheorems: [
      "Ecological Efficiency: E_(n+1) ≈ 0.10 × E_n",
      "High BOD (Biochemical Oxygen Demand) indicates heavy biodegradable organic pollution causing oxygen sag & fish kills",
    ],
    workedExample:
      "Excess nitrate/phosphate agricultural runoff into a lake triggers algal blooms; bacterial decomposition depletes dissolved oxygen (high BOD) — a process called cultural eutrophication.",
  },
  {
    id: "drive-english-kannada",
    subject: "Professional English (Precis) & Kannada Kali",
    courseCode: "19TSH120A / KAN",
    band: "btech",
    sourceType: "google-drive",
    driveFolder: "English (Precis Writing) + Kannada (Kannada Kali Deck)",
    keywords: [
      "precis",
      "19tsh120a",
      "english",
      "condensation",
      "indirect speech",
      "kannada",
      "kannada kali",
      "varnamale",
      "swaragalu",
      "vyanjanagalu",
      "yogavaaha",
      "namaskara",
    ],
    summary:
      "Communication notes combining 19TSH120A Precis Writing standards (1/3rd length, 5 Cs, third-person indirect past tense) and Kannada Kali basics (49 Varnamale letters, numerals, everyday greetings & opposites).",
    keyPoints: [
      "Precis Golden Rules: Reduce passage to ~1/3rd of original word count, give a crisp title, write strictly in third-person indirect speech & past tense, omit illustrations/direct quotes/personal opinions, and preserve the 5 Cs (Completeness, Clarity, Conciseness, Coherence, Correctness).",
      "Kannada Varnamale has 49 letters: 13 Swaragalu (vowels ಅ..ಔ), 2 Yogavaahagalu (ಂ, ಃ), and 34 Vyanjanagalu (25 Vargiya + 9 Avargiya consonants).",
      "Core Kannada greetings & words: ನಮಸ್ಕಾರ (Namaskara - Hello), ಧನ್ಯವಾದಗಳು (Dhanyavaadagalu - Thank you), ಹೌದು (Haudu - Yes), ಇಲ್ಲ (Illa - No), ನೀರು (Neeru - Water), ಬಾ (Baa - Come), ಹೋಗು (Hogu - Go).",
    ],
    formulasAndTheorems: [
      "Precis target words ≈ Original words ÷ 3 (±5%)",
      "Varnamale total = 13 Swara + 2 Yogavaaha + 34 Vyanjana = 49 aksharagalu",
    ],
    workedExample:
      "Direct: The manager said, 'We will ship the module tomorrow.' → Precis Indirect Form: The manager stated that they would ship the module the following day.",
  },

  // =========================================================================
  // 2. UG, PG, Ph.D & SCHOOL SPECIALIZED SUBJECT NOTES
  // =========================================================================
  {
    id: "ug-ece-eee-notes",
    subject: "B.Tech ECE & EEE — Signals, VLSI, Power & Control",
    band: "btech",
    sourceType: "curriculum",
    keywords: [
      "z-transform",
      "dft",
      "fft",
      "routh",
      "hurwitz",
      "bode",
      "cmos",
      "op-amp",
      "three-phase",
      "rtos",
      "ece",
      "eee",
      "nyquist",
    ],
    summary:
      "Undergraduate Electronics, Electrical, Signals & Control Systems notes covering Laplace/Z transforms, FFT, Routh-Hurwitz & Bode stability, CMOS/Op-Amp analog/digital design, Three-Phase AC power, and Real-Time Operating Systems.",
    keyPoints: [
      "Routh-Hurwitz Criterion: a linear time-invariant system is BIBO stable iff every entry in the first column of the Routh array is strictly positive (no sign changes).",
      "Discrete LTI BIBO stability requires all poles z_p of H(z) to lie strictly inside the unit circle (|z_p| < 1); continuous LTI requires all poles in the open left-half s-plane (Re(s_p) < 0).",
      "Cooley-Tukey Radix-2 FFT drops N-point DFT complexity from O(N²) to O(N log₂ N).",
      "Balanced Three-Phase Star (Y): V_line = √3 V_phase, I_line = I_phase; Delta (Δ): V_line = V_phase, I_line = √3 I_phase; Total Active Power P = √3 V_L I_L cos φ.",
    ],
    formulasAndTheorems: [
      "Ideal Inverting Op-Amp Gain: A_v = -R_f / R_in; Non-Inverting: 1 + R_f / R_in",
      "Nyquist Sampling Theorem: f_s > 2 f_max to prevent aliasing",
      "Three-Phase Power: P = √3 V_L I_L cos φ",
    ],
    workedExample:
      "For s³ + 4s² + 5s + 2 = 0, the Routh first column is [1, 4, (4×5 - 1×2)/4 = 4.5, 2]. Zero sign changes ⇒ strictly stable (all roots in open left-half s-plane).",
  },
  {
    id: "ug-civil-aero-notes",
    subject: "B.Tech Civil & Aerospace Structures & Propulsion",
    band: "btech",
    sourceType: "curriculum",
    keywords: [
      "bending moment",
      "shear force",
      "terzaghi",
      "soil mechanics",
      "aerodynamics",
      "lift",
      "drag",
      "mach",
      "rocket",
      "isp",
      "tsiolkovsky",
      "propulsion",
      "civil",
      "aerospace",
    ],
    summary:
      "Civil & Aerospace Structural and Propulsion notes covering Shear Force & Bending Moment diagrams, Terzaghi Bearing Capacity, Compressible Subsonic/Supersonic Aerodynamics, and Jet/Rocket Propulsion cycles.",
    keyPoints: [
      "Euler-Bernoulli beam equation: EI (d⁴w/dx⁴) = q(x); Bending stress σ = -My / I; Maximum bending moment for simply supported beam under central load W is M_max = WL / 4.",
      "Terzaghi Ultimate Bearing Capacity for strip footing: q_u = c·N_c + γ·D_f·N_q + 0.5·γ·B·N_γ.",
      "Isentropic Mach relations govern choking (M = 1 at converging-diverging Laval nozzle throat); specific impulse I_sp = Thrust / (ṁ g₀) = v_e / g₀.",
    ],
    formulasAndTheorems: [
      "Simply supported central load: M_max = WL/4; UDL w over span L: M_max = wL²/8",
      "Tsiolkovsky Rocket Equation: Δv = I_sp · g₀ · ln(m₀ / m_f)",
      "Lift Coefficient: L = ½ ρ v² S C_L",
    ],
    workedExample:
      "For a 6 m simply supported beam with central load W = 12 kN, reaction R_A = R_B = 6 kN and M_max = WL/4 = (12 × 6)/4 = 18 kN·m at midspan.",
  },
  {
    id: "pg-ai-ml-notes",
    subject: "M.Tech AI, Deep Learning & Generative Foundation Models",
    band: "mtech",
    sourceType: "curriculum",
    keywords: [
      "self-attention",
      "scaled dot-product",
      "transformer",
      "lora",
      "flashattention",
      "kv-cache",
      "diffusion",
      "flow matching",
      "rlhf",
      "ppo",
      "dpo",
      "deep learning",
    ],
    summary:
      "Postgraduate Deep Learning notes covering Scaled Dot-Product Attention, LoRA parameter-efficient fine-tuning, FlashAttention IO-aware tiling & KV-cache, Diffusion/Flow Matching, and RLHF/PPO/DPO alignment.",
    keyPoints: [
      "Scaled Dot-Product Attention computes softmax(QKᵀ / √d_k) V; dividing by √d_k keeps dot-product variance at 1 when Q, K components have unit variance, preventing softmax gradient saturation.",
      "LoRA (Low-Rank Adaptation) freezes base weights W₀ ∈ ℝ^{d×k} and learns low-rank update ΔW = BA (rank r ≪ min(d,k)), slashing optimizer memory.",
      "FlashAttention fuses QKᵀ, online softmax rescaling, and V multiplication inside GPU SRAM tiles to avoid quadratic HBM materialization while staying exact.",
      "DPO (Direct Preference Optimization) optimizes a closed-form Bradley-Terry preference loss directly on policy vs reference log-probs without training a separate reward model.",
    ],
    formulasAndTheorems: [
      "Attention(Q,K,V) = softmax(Q Kᵀ / √d_k) V",
      "KL-Regularized RLHF Objective: max_π E[r(x,y)] - β D_KL(π || π_ref)",
      "KV-Cache size per token ≈ 2 · n_layers · n_kv_heads · d_head · bytes",
    ],
    workedExample:
      "If Q, K ∈ ℝ^{d_k} have i.i.d. N(0,1) entries, q·k = Σ_{i=1}^{d_k} q_i k_i has mean 0 and variance d_k (std √d_k); scaling by 1/√d_k normalizes variance back to 1.",
  },
  {
    id: "pg-dist-cyber-opt-notes",
    subject: "M.Tech Distributed Systems, Cybersecurity & Convex Optimization",
    band: "mtech",
    sourceType: "curriculum",
    keywords: [
      "lamport",
      "vector clock",
      "raft",
      "paxos",
      "cap theorem",
      "pacelc",
      "two-phase commit",
      "tls 1.3",
      "aes-gcm",
      "owasp",
      "kkt",
      "lagrangian",
      "adamw",
      "kalman",
      "mdp",
    ],
    summary:
      "M.Tech Systems, Security & Optimization notes covering Lamport/Vector clocks, Raft safety, CAP/PACELC, TLS 1.3 & OWASP Top 10, Lagrangian KKT optimality, AdamW, MDPs, and Kalman Filtering.",
    keyPoints: [
      "Vector clocks decide causal ordering cleanly (A → B iff V(A) < V(B)); Lamport clocks only guarantee A → B ⇒ L(A) < L(B).",
      "Raft Leader Completeness guarantees every committed log entry is present in the log of every future leader via majority quorum intersection + term/index voting checks.",
      "TLS 1.3 mandates forward-secret (EC)DHE key exchange + AEAD ciphers (AES-GCM/ChaCha20-Poly1305) in a 1-RTT handshake.",
      "KKT First-Order Necessary Conditions for min f(x) s.t. g_i(x) ≤ 0: Stationarity (∇f + Σλ_i∇g_i = 0), Primal feasibility (g_i ≤ 0), Dual feasibility (λ_i ≥ 0), Complementary slackness (λ_i g_i(x*) = 0).",
    ],
    formulasAndTheorems: [
      "KKT Stationarity: ∇f(x*) + Σ λ_i ∇g_i(x*) + Σ ν_j ∇h_j(x*) = 0",
      "Kalman Gain: K_k = P_{k|k-1} Hᵀ (H P_{k|k-1} Hᵀ + R)⁻¹",
      "Bellman Optimality: V*(s) = max_a [R(s,a) + γ Σ P(s'|s,a) V*(s')]",
    ],
    workedExample:
      "Minimize x² + y² s.t. x + y ≥ 4 (-x - y + 4 ≤ 0): ∇L = (2x - λ, 2y - λ) = 0 ⇒ x = y = λ/2; active constraint x+y=4 gives λ=4, x*=2, y*=2, minimum = 8.",
  },
  {
    id: "pg-vlsi-mba-msc-notes",
    subject: "M.Tech VLSI/FEA, MBA Quant Finance & M.Sc Computational Sciences",
    band: "mtech",
    sourceType: "curriculum",
    keywords: [
      "setup slack",
      "hold slack",
      "static timing",
      "galerkin",
      "fem",
      "navier-stokes",
      "slam",
      "inverse kinematics",
      "black-scholes",
      "markowitz",
      "dft",
      "kohn-sham",
      "dirac",
    ],
    summary:
      "Postgraduate Hardware/CAD, Quantitative Finance, and Computational Sciences notes covering Static Timing Analysis (Setup/Hold Slack), Galerkin FEM, Black-Scholes Option Greeks, Markowitz Efficient Frontier, and Kohn-Sham DFT.",
    keyPoints: [
      "Setup Slack = Required Time (T_clk + T_skew - T_setup) - Arrival Time (T_clk_to_q + T_logic); Hold Slack = (T_clk_to_q + T_logic) - (T_hold + T_skew). Must be >= 0 for timing closure.",
      "Black-Scholes PDE models risk-neutral GBM option pricing: Delta (Δ = ∂C/∂S = N(d₁)) measures price sensitivity; Vega (ν = ∂C/∂σ) measures volatility sensitivity.",
      "Kohn-Sham DFT replaces the intractable N-electron interacting wavefunction with an exact mapping to non-interacting electrons moving in an effective potential producing identical ground-state electron density ρ(r).",
    ],
    formulasAndTheorems: [
      "Setup Slack = T_clk - (T_clk2q + T_logic + T_setup) + T_skew",
      "Markowitz Portfolio Variance: σ_p² = wᵀ Σ w",
      "Black-Scholes Call: C = S N(d₁) - K e^{-rT} N(d₂)",
    ],
    workedExample:
      "Clock T = 2.0 ns, T_clk2q = 0.3 ns, T_logic = 1.4 ns, T_setup = 0.25 ns, zero skew: Required = 2.0 - 0.25 = 1.75 ns; Arrival = 0.3 + 1.4 = 1.70 ns ⇒ Setup Slack = +0.05 ns (+50 ps pass).",
  },
  {
    id: "phd-frontier-research-notes",
    subject: "Ph.D Frontier Research (Pure Math, TCS, Causal AI, QFT, CompBio, Methods)",
    band: "phd",
    sourceType: "curriculum",
    keywords: [
      "lebesgue",
      "banach",
      "hilbert",
      "spectral theorem",
      "sobolev",
      "cook-levin",
      "zk-snark",
      "lattice",
      "curry-howard",
      "differential privacy",
      "do-calculus",
      "pac-bayes",
      "mechanistic interpretability",
      "path integral",
      "renormalization",
      "goldstone",
      "se(3)",
      "hodgkin-huxley",
      "bonferroni",
    ],
    summary:
      "Doctoral Research notes spanning Functional Analysis & Sobolev PDEs, Post-Quantum Lattice Crypto & zk-SNARKs, Pearl's Do-Calculus & PAC-Bayes bounds, Path Integrals & Goldstone's Theorem, SE(3)-Equivariant Protein Modeling, and Rigorous Experimental Methodology.",
    keyPoints: [
      "Banach Fixed-Point Theorem: every contraction mapping T (d(Tx,Ty) ≤ q·d(x,y), 0 ≤ q < 1) on a non-empty complete metric space possesses a unique fixed point.",
      "Zero-Knowledge proofs guarantee Completeness (honest prover convinces verifier), Soundness (cheating prover fails with high probability), and Zero-Knowledge (simulator reproduces transcript without the secret witness).",
      "Pearl Back-Door Criterion: set Z blocks all non-causal back-door paths from X to Y and contains no descendant of X ⇒ P(Y | do(X)) = Σ_z P(Y | X, Z=z) P(Z=z).",
      "Goldstone's Theorem: spontaneously breaking a continuous global symmetry produces massless scalar Nambu-Goldstone bosons corresponding to broken generators.",
      "SE(3)-equivariant neural networks commute with 3D rotations and translations (f(Rx + t) = R f(x) + t for vector outputs), eliminating exponential data augmentation in protein docking.",
    ],
    formulasAndTheorems: [
      "Back-door formula: P(Y | do(X)) = Σ_z P(Y | X, Z=z) P(Z=z)",
      "ε-Differential Privacy: Pr[M(D₁) ∈ S] ≤ e^ε Pr[M(D₂) ∈ S]",
      "Bonferroni FWER control: reject H_i at α_adj = α / m",
    ],
    workedExample:
      "In a causal DAG Z → X → Y with confounder edge Z → Y, Z satisfies the back-door criterion for (X,Y); conditioning on Z blocks the spurious Z → Y path without creating collider bias.",
  },
  {
    id: "school-k6-k12-notes",
    subject: "Class 6–12 School STEM & Competitive Foundations",
    band: "class-11-12",
    sourceType: "curriculum",
    keywords: [
      "class 6",
      "class 7",
      "class 8",
      "class 9",
      "class 10",
      "class 11",
      "class 12",
      "hcf",
      "lcm",
      "fraction",
      "ohm",
      "trigonometry",
      "mendelian",
      "punnett",
      "electrostatics",
      "gauss",
      "mole",
      "thermodynamics",
      "jee",
      "neet",
    ],
    summary:
      "School Foundation & Competitive Notes spanning Class 6 arithmetic/circuits/earth motions through Class 7–10 algebra, trigonometry, Ohm's law, mole stoichiometry, and Class 11–12 JEE/NEET Mechanics, Electrostatics, Genetics, and Calculus.",
    keyPoints: [
      "For any two positive integers a, b: HCF(a,b) × LCM(a,b) = a × b.",
      "Algebraic identities: (a+b)² = a² + 2ab + b²; (a-b)(a+b) = a² - b².",
      "Ohm's Law V = I·R; Resistors in series add R_eq = R₁ + R₂; in parallel 1/R_eq = 1/R₁ + 1/R₂.",
      "Mendelian dihybrid cross (AaBb × AaBb) yields classic 9:3:3:1 phenotypic ratio under independent assortment.",
    ],
    formulasAndTheorems: [
      "HCF(24, 36) = 12, LCM(24, 36) = 72 (12 × 72 = 864 = 24 × 36)",
      "Trigonometry: sin²θ + cos²θ = 1; tanθ = sinθ / cosθ",
      "Gauss's Law: Φ_E = ∮ E·dA = Q_enc / ε₀",
    ],
    workedExample:
      "Solve 5x - 9 = 2x + 12: subtract 2x ⇒ 3x - 9 = 12 ⇒ 3x = 21 ⇒ x = 7. Check: 5(7)-9 = 26 and 2(7)+12 = 26.",
  },
];

export const DRIVE_SUBJECT_NOTES = SUBJECT_NOTES_KB.filter(
  (entry) => entry.sourceType === "google-drive"
);

const STOPWORDS = new Set([
  "what",
  "when",
  "where",
  "which",
  "why",
  "how",
  "explain",
  "define",
  "brief",
  "give",
  "with",
  "example",
  "examples",
  "the",
  "and",
  "for",
  "from",
  "into",
  "about",
  "that",
  "this",
  "your",
  "notes",
  "note",
  "subject",
  "solve",
]);

export function retrieveSubjectNotesContext(
  query: string,
  subjectHint?: string,
  limit = 2
): SubjectNoteEntry[] {
  const normalizedQuery = `${query} ${subjectHint || ""}`.toLowerCase();
  const tokens = normalizedQuery
    .split(/[^a-z0-9²³]+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));

  const scored = SUBJECT_NOTES_KB.map((entry) => {
    let score = 0;
    const searchable = [
      entry.subject,
      entry.courseCode || "",
      entry.summary,
      ...entry.keywords,
      ...entry.keyPoints,
      ...entry.formulasAndTheorems,
    ]
      .join(" ")
      .toLowerCase();

    for (const kw of entry.keywords) {
      if (normalizedQuery.includes(kw.toLowerCase())) {
        score += kw.length >= 6 ? 8 : 5;
      }
    }
    if (subjectHint && entry.subject.toLowerCase().includes(subjectHint.toLowerCase())) {
      score += 6;
    }
    for (const tok of tokens) {
      if (searchable.includes(tok)) {
        score += 1;
      }
    }
    return { entry, score };
  })
    .filter((item) => item.score >= 4)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((item) => item.entry);
}

export function formatSubjectNotesForPrompt(entries: SubjectNoteEntry[]): string {
  if (entries.length === 0) return "";
  return entries
    .map((e) =>
      [
        `### Reference Notes: ${e.subject}${e.courseCode ? ` (${e.courseCode})` : ""}`,
        e.driveFolder ? `Source: Google Drive (${e.driveFolder})` : `Level: ${e.band.toUpperCase()}`,
        `Key Points: ${e.keyPoints.join(" | ")}`,
        `Formulas/Theorems: ${e.formulasAndTheorems.join(" | ")}`,
        `Worked Example: ${e.workedExample}`,
      ].join("\n")
    )
    .join("\n\n");
}

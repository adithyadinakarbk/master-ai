import type { SubjectTemplate } from "../types.ts";

export const PHYSICS_TEMPLATE: SubjectTemplate = {
  key: "physics",
  title: "Physics",
  subtitle: "Mechanics, E&M, Quantum + PYB101A Engineering Physics (LASER, Fibre, Crystals, Fluids)",
  badge: "STEM + B.Tech • 9 Topics",
  accentColor: "cyan",
  iconName: "Atom",
  defaultGoal: "Understand physical laws from first principles, free-body diagrams, conservation laws, and fields.",
  recommendedExamId: "exam-phys-core",
  chapters: [
    {
      id: "phys-ch-1",
      title: "Classical Mechanics",
      description: "Motion, forces, conservation of energy and momentum.",
      order: 1,
    },
    {
      id: "phys-ch-2",
      title: "Fields, Waves & Modern Physics",
      description: "Electricity, magnetism, wave optics, and quantum concepts.",
      order: 2,
    },
    {
      id: "phys-ch-3",
      title: "B.Tech Engineering Physics Notes (PYB101A / PYF102B)",
      description: "LASERs, Optical Fibres, Crystal Structure & Bragg's Law, Rigid Body Flywheel & Fluid Dynamics from Dr. Darshan's notes.",
      order: 3,
    },
  ],
  topics: [
    {
      id: "phys-kin",
      chapterId: "phys-ch-1",
      title: "Vectors, Units & Kinematics",
      summary: "Displacement, velocity, acceleration, projectile motion, and dimensional analysis.",
      estimatedMinutes: 25,
      prerequisites: [],
      objectives: [
        "Decompose 2D vectors into horizontal and vertical components.",
        "Apply constant-acceleration kinematic equations accurately.",
        "Verify equations using dimensional analysis.",
      ],
      examTags: ["AP Physics 1", "JEE Physics"],
      lesson: {
        intuition:
          "Kinematics describes *how* objects move without yet asking *why*. Breaking 2D motion into independent x and y axes turns complex arcs into two simple 1D problems.",
        coreConcepts: [
          "v = v₀ + a·t and Δx = v₀·t + ½a·t² for constant acceleration.",
          "In projectile motion (ignoring air drag), horizontal velocity vₓ stays constant while a_y = -g.",
          "Velocity is the slope of x-t; displacement is the area under v-t.",
        ],
        workedExample: {
          problem: "A ball is dropped from rest (g = 9.8 m/s²). How far does it fall in 2.0 s?",
          steps: [
            "Identify v₀ = 0, a = 9.8 m/s², t = 2.0 s.",
            "Use Δy = v₀t + ½gt² = 0 + 0.5(9.8)(2.0)².",
            "Compute 0.5 × 9.8 × 4 = 19.6 m.",
          ],
          answer: "19.6 meters downward.",
        },
        realWorldLink:
          "GPS navigation, spacecraft orbital insertion, and drone flight stabilization depend on vector kinematics.",
        commonMistake:
          "Assuming acceleration is zero at the peak of a thrown ball's trajectory. Velocity is zero there, but gravity (9.8 m/s² down) never turns off!",
        checkQuestion: "At the top of a projectile's flight, what are its velocity and acceleration?",
      },
      questions: [
        {
          id: "phys-kin-q1",
          topicId: "phys-kin",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "A ball is thrown straight up at 20 m/s (take g = 10 m/s²). At the highest point, what is its acceleration?",
          options: ["0 m/s²", "10 m/s² upward", "10 m/s² downward", "20 m/s² downward"],
          correctIndex: 2,
          hint: "Gravity continues pulling downward even when instantaneous vertical velocity hits 0.",
          explanation: "Velocity is 0 at the peak, but acceleration due to gravity remains 10 m/s² downward.",
          misconceptionNote: "Zero velocity does NOT imply zero acceleration.",
        },
      ],
      flashcards: [
        {
          id: "fc-phys-1",
          topicId: "phys-kin",
          front: "Kinematic Equation without Time (t)",
          back: "v² = v₀² + 2aΔx",
          tag: "Kinematics",
        },
      ],
    },
    {
      id: "phys-dyn",
      chapterId: "phys-ch-1",
      title: "Newton's Laws, Work & Conservation of Energy",
      summary: "Free-body diagrams, F = ma, kinetic/potential energy, and momentum conservation.",
      estimatedMinutes: 35,
      prerequisites: ["phys-kin"],
      objectives: [
        "Draw accurate free-body diagrams and apply ΣF = ma.",
        "Distinguish conservative forces from non-conservative friction work.",
        "Choose between energy conservation and momentum conservation.",
      ],
      examTags: ["AP Physics 1", "JEE Physics", "MCAT Physics"],
      lesson: {
        intuition:
          "Forces cause *changes* in motion (acceleration), not motion itself. When forces get messy, tracking energy and momentum often reveals shortcuts.",
        coreConcepts: [
          "Newton's 2nd Law: ΣF = m·a (net force, not single force, determines acceleration).",
          "Work-Energy Theorem: W_net = ΔKE = ½mv² - ½mv₀².",
          "Momentum p = m·v is conserved in any isolated system, even during inelastic collisions.",
        ],
        workedExample: {
          problem: "A 2 kg block slides down a frictionless ramp of height 5 m (g = 10 m/s²). Find its bottom speed.",
          steps: [
            "No friction → mechanical energy conserved: mgh = ½mv².",
            "Cancel m: v = √(2gh) = √(2 × 10 × 5) = √100.",
          ],
          answer: "10 m/s",
        },
        realWorldLink:
          "Car crumple zones lengthen collision time Δt to reduce peak force F = Δp/Δt.",
        commonMistake:
          "Thinking Newton's 3rd Law action-reaction pairs cancel each other out. They act on DIFFERENT objects!",
        checkQuestion: "Why is kinetic energy not conserved in a car crash even though momentum is?",
      },
      questions: [
        {
          id: "phys-dyn-q1",
          topicId: "phys-dyn",
          tier: "application",
          source: "official-syllabus",
          prompt: "A 4 kg cart moving at 3 m/s collides and sticks to a stationary 2 kg cart on a frictionless track. What is their combined speed?",
          options: ["1.5 m/s", "2.0 m/s", "3.0 m/s", "6.0 m/s"],
          correctIndex: 1,
          hint: "Use conservation of momentum: m₁v₁ = (m₁ + m₂)v_final.",
          explanation: "Initial momentum = 4 × 3 = 12 kg·m/s. Total mass = 6 kg, so v_final = 12 / 6 = 2.0 m/s.",
          misconceptionNote: "Never use ½mv² conservation for a sticky (completely inelastic) collision.",
        },
      ],
      flashcards: [
        {
          id: "fc-phys-2",
          topicId: "phys-dyn",
          front: "Impulse-Momentum Theorem",
          back: "J = F_avg · Δt = Δp = m(v_f - v_i)",
          tag: "Dynamics",
        },
      ],
    },
    {
      id: "phys-em",
      chapterId: "phys-ch-2",
      title: "Electrostatics, Circuits & Magnetism",
      summary: "Electric fields, voltage, Ohm's law, Kirchhoff loops, and magnetic induction.",
      estimatedMinutes: 35,
      prerequisites: ["phys-dyn"],
      objectives: [
        "Relate electric force, field, and potential difference.",
        "Analyze series and parallel resistor circuits.",
        "Explain Faraday's law of electromagnetic induction.",
      ],
      examTags: ["AP Physics C", "JEE Physics", "Electrical Foundations"],
      lesson: {
        intuition:
          "Charges reshape the space around them into electric fields. Voltage is electric elevation—charges flow down voltage drops like water downhill, while changing magnetic fields generate electricity.",
        coreConcepts: [
          "Coulomb's Law: F = k·q₁q₂ / r²; Electric Field E = F / q.",
          "Ohm's Law: V = I·R; Power P = I·V = I²R.",
          "Faraday's Law: Induced EMF is proportional to the rate of change of magnetic flux (-dΦ_B / dt).",
        ],
        workedExample: {
          problem: "Two 6 Ω resistors are connected in parallel across a 12 V battery. Find total current.",
          steps: [
            "Equivalent resistance: 1/R_eq = 1/6 + 1/6 = 2/6 → R_eq = 3 Ω.",
            "Use Ohm's Law: I = V / R_eq = 12 / 3 = 4 A.",
          ],
          answer: "4 Amperes (2 A through each branch).",
        },
        realWorldLink:
          "Power grids, electric motors, wireless charging, and MRI scanners all operate via Maxwell's electromagnetic laws.",
        commonMistake:
          "Assuming a battery always outputs constant current regardless of circuit resistance. An ideal battery maintains constant VOLTAGE, not current.",
        checkQuestion: "Why does adding a parallel resistor decrease total circuit resistance?",
      },
      questions: [
        {
          id: "phys-em-q1",
          topicId: "phys-em",
          tier: "application",
          source: "official-syllabus",
          prompt: "Two 10 Ω resistors are connected in parallel to a 10 V source. What is the total current drawn from the source?",
          options: ["0.5 A", "1.0 A", "2.0 A", "5.0 A"],
          correctIndex: 2,
          hint: "Find R_eq = 5 Ω first, or sum branch currents I₁ + I₂.",
          explanation: "Each branch gets 10 V / 10 Ω = 1 A, so total current is 1 A + 1 A = 2.0 A.",
          misconceptionNote: "In parallel, voltage across each branch is identical.",
        },
      ],
      flashcards: [
        {
          id: "fc-phys-3",
          topicId: "phys-em",
          front: "Parallel Equivalent Resistance (2 resistors)",
          back: "R_eq = (R₁ · R₂) / (R₁ + R₂)",
          tag: "Circuits",
        },
      ],
    },
    {
      id: "phys-wave",
      chapterId: "phys-ch-2",
      title: "Waves, Sound & Optics",
      summary: "Wave equation v = fλ, superposition, interference, refraction, and diffraction.",
      estimatedMinutes: 30,
      prerequisites: ["phys-kin"],
      objectives: [
        "Distinguish wave speed (set by medium) from frequency (set by source).",
        "Predict constructive vs. destructive interference via path difference.",
        "Apply Snell's law across media boundaries.",
      ],
      examTags: ["AP Physics 2", "JEE Optics"],
      lesson: {
        intuition:
          "A wave transports energy and information across space without permanently transporting matter. When waves meet, their amplitudes simply add.",
        coreConcepts: [
          "v = f · λ: wave speed equals frequency times wavelength.",
          "Constructive interference occurs when path difference Δr = mλ; destructive when Δr = (m + ½)λ.",
          "Snell's Law: n₁ sin(θ₁) = n₂ sin(θ₂).",
        ],
        workedExample: {
          problem: "Sound travels at 340 m/s. What is the wavelength of a 680 Hz tone?",
          steps: [
            "Use λ = v / f = 340 / 680.",
          ],
          answer: "0.5 meters",
        },
        realWorldLink:
          "Noise-canceling headphones use destructive interference; fiber-optic internet uses total internal reflection.",
        commonMistake:
          "Thinking increasing wave frequency increases wave speed in the same medium. Speed depends on the medium, so wavelength shrinks instead.",
        checkQuestion: "When light enters glass from air, what stays constant: frequency, wavelength, or speed?",
      },
      questions: [
        {
          id: "phys-wave-q1",
          topicId: "phys-wave",
          tier: "foundation",
          source: "ai-generated",
          prompt: "When a light wave enters water (higher refractive index) from air, which quantity remains unchanged?",
          options: ["Speed", "Wavelength", "Frequency", "Direction"],
          correctIndex: 2,
          hint: "Oscillations at the boundary must match in time.",
          explanation: "Frequency is determined by the source and stays constant; speed and wavelength decrease.",
          misconceptionNote: "Speed and wavelength change proportionally while f stays fixed.",
        },
      ],
      flashcards: [
        {
          id: "fc-phys-4",
          topicId: "phys-wave",
          front: "Universal Wave Relation",
          back: "v = f · λ (medium sets v; source sets f)",
          tag: "Waves",
        },
      ],
    },
    {
      id: "phys-qm",
      chapterId: "phys-ch-2",
      title: "Quantum Foundations & Relativity",
      summary: "Photons, photoelectric effect, de Broglie matter waves, and Heisenberg uncertainty.",
      estimatedMinutes: 30,
      prerequisites: ["phys-em", "phys-wave"],
      objectives: [
        "Explain why photon energy E = hf solves the photoelectric effect.",
        "Compute de Broglie wavelength λ = h / p.",
        "Interpret wave-particle duality and energy quantization.",
      ],
      examTags: ["Modern Physics", "JEE Modern Physics"],
      lesson: {
        intuition:
          "At atomic scales, energy arrives in discrete packets (quanta) and particles exhibit wave interference—resolving puzzles classical physics could not explain.",
        coreConcepts: [
          "Photon energy: E = h·f = h·c / λ.",
          "Photoelectric KE_max = h·f - φ (depends on frequency, not light brightness, above threshold).",
          "Uncertainty principle: Δx · Δp ≥ ħ / 2.",
        ],
        workedExample: {
          problem: "If photon frequency doubles, what happens to its energy?",
          steps: ["Since E = h·f and Planck's constant h is fixed, doubling f doubles E."],
          answer: "Photon energy doubles.",
        },
        realWorldLink:
          "Solar cells, LEDs, lasers, semiconductors, and quantum computing rely directly on quantum mechanics.",
        commonMistake:
          "Thinking brighter red light can eject electrons below the threshold frequency. Intensity only increases photon count, not single-photon energy.",
        checkQuestion: "Why does UV light eject electrons from a metal when intense red light cannot?",
      },
      questions: [
        {
          id: "phys-qm-q1",
          topicId: "phys-qm",
          tier: "synthesis",
          source: "official-syllabus",
          prompt: "In the photoelectric effect, increasing the intensity (brightness) of light above the threshold frequency increases:",
          options: [
            "Maximum kinetic energy of each electron",
            "Work function of the metal",
            "Number of electrons emitted per second",
            "Threshold frequency",
          ],
          correctIndex: 2,
          hint: "Higher intensity means more photons arriving per second, each with the same energy hf.",
          explanation: "Each photon ejects at most one electron, so higher intensity increases the photocurrent (count), not max KE.",
          misconceptionNote: "Max kinetic energy depends only on frequency hf and work function φ.",
        },
      ],
      flashcards: [
        {
          id: "fc-phys-5",
          topicId: "phys-qm",
          front: "Photoelectric Equation",
          back: "KE_max = h·f - φ (work function)",
          tag: "Quantum",
        },
      ],
    },
    {
      id: "phys-laser",
      chapterId: "phys-ch-3",
      title: "LASER Physics, Einstein Coefficients & He-Ne Laser",
      summary: "Stimulated emission, temporal/spatial coherence, metastable states, population inversion, A21/B21 ratio & LiDAR/cutting.",
      estimatedMinutes: 30,
      prerequisites: ["phys-wave", "phys-qm"],
      objectives: [
        "Contrast stimulated absorption, spontaneous emission (incoherent, ~10^-8 s), and stimulated emission (coherent, twin photons).",
        "Derive Einstein's relation A21/B21 = 8*pi*h*nu^3 / c^3 and B12 = B21 at thermal equilibrium.",
        "Explain the 10:1 He-Ne laser resonant energy transfer producing 632.8 nm continuous plane-polarized red beam.",
      ],
      examTags: ["PYB101A Unit 1", "LASER-Updated.pdf"],
      lesson: {
        intuition:
          "Thermal sources emit photons randomly like an unruly crowd (spontaneous emission); a LASER locks excited atoms in a long-lived Metastable State (~10^-3 s) and triggers an optical avalanche of phase-locked twin photons.",
        coreConcepts: [
          "Coherence & Directionality: Temporal coherence tracks phase correlation along propagation; Spatial coherence tracks phase across a perpendicular wavefront.",
          "Metastable State & Population Inversion: Normal excited lifetime ~10^-8 s is too brief; pumping fills a ~10^-3 s metastable level until upper density N2 exceeds ground density N1 (non-equilibrium).",
          "He-Ne Laser & Applications: 10:1 He:Ne mixture pumped by electric discharge transfers energy collisionally to Neon 5s->3p (632.8 nm red), amplified in L = n*lambda/(2*mu) cavity; applied in atmospheric LiDAR and CNC laser cutting.",
        ],
        workedExample: {
          problem: "Why is lasing impossible under ordinary thermal equilibrium?",
          steps: [
            "By Boltzmann's law N1 / N2 = exp[(E2 - E1) / (k_B * T)] > 1.",
            "Lower state N1 always outnumbers excited state N2, so Stimulated Absorption (B12 N1 U_nu) dominates Stimulated Emission (B21 N2 U_nu).",
            "Population Inversion (N2 > N1) via external Pumping + a long-lived Metastable State (~10^-3 s) is mandatory.",
          ],
          answer: "Population inversion (N2 > N1) cannot exist in thermal equilibrium, so external pumping is essential.",
        },
        realWorldLink: "Drives fiber-optic transceivers, atmospheric aerosol LiDAR sensing, and CNC precision metal cutting.",
        commonMistake: "Believing Helium atoms directly emit the 632.8 nm laser photons—Neon is the active lasing atom while Helium serves as the pumping transfer medium.",
        checkQuestion: "What is the role of the Brewster windows and 99%-reflecting mirror in a He-Ne discharge tube?",
      },
      questions: [
        {
          id: "phys-las-q1",
          topicId: "phys-laser",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "In a Helium-Neon (10:1) gas laser, what is the primary output wavelength and which gas emits it?",
          options: ["632.8 nm emitted by Neon", "632.8 nm emitted by Helium", "10.6 um emitted by CO2", "532 nm emitted by Argon"],
          correctIndex: 0,
          hint: "Helium pumps Neon through atomic collisions.",
          explanation: "Helium excites Neon to its 5s level, and the 5s -> 3p transition in Neon emits the continuous 632.8 nm red laser beam.",
          misconceptionNote: "Helium is only the pumping agent despite making up 10 parts of the 10:1 mixture.",
        },
      ],
      flashcards: [
        { id: "fc-phys-6", topicId: "phys-laser", front: "Resonant Cavity Condition", back: "L = n * lambda / (2 * mu) — optical standing wave between 100% and 99% mirrors.", tag: "LASER" },
      ],
    },
    {
      id: "phys-fibre",
      chapterId: "phys-ch-3",
      title: "Optical Fibres: TIR, Numerical Aperture & Attenuation",
      summary: "Total internal reflection, Acceptance Angle, NA, Fractional Index Change (Delta), V-Number, GRIN fibres & signal loss (dB/km).",
      estimatedMinutes: 30,
      prerequisites: ["phys-wave"],
      objectives: [
        "Derive Acceptance Angle & Numerical Aperture NA = sin(theta_0) = sqrt(n1^2 - n2^2) / n0 = n1*sqrt(2*Delta).",
        "Compute normalized frequency V = (pi*d/lambda)*NA and guided mode count N ≈ V^2 / 2.",
        "Differentiate Single-Mode Step Index, Multimode Step Index, and Graded Index (GRIN) fibres plus Absorption, Rayleigh Scattering (1/lambda^4) & Bending attenuation alpha = -(10/L)log10(Pout/Pin).",
      ],
      examTags: ["PYB101A Unit 2", "6. Optical Fibre notes.pdf"],
      lesson: {
        intuition:
          "An optical fibre traps light photons inside an ultra-pure glass core (n1 > n2 cladding) via lossless Total Internal Reflection, achieving massive bandwidth with complete immunity to electromagnetic interference.",
        coreConcepts: [
          "Propagation Condition: Rays entering within Acceptance Cone sin(theta_i) < NA strike the core-cladding wall above Critical Angle theta_c = arcsin(n2/n1).",
          "Fibre Types & V-Number: Single-Mode (8-10 um core) eliminates intermodal dispersion; Graded Index (GRIN) bends off-axis rays smoothly in outer lower-index layers so pulses arrive synchronized.",
          "Attenuation Loss (dB/km): alpha = -(10/L)*log10(P_out / P_in), caused by OH-/metal-ion absorption, Rayleigh scattering (~1/lambda^4), and macro/micro-bending.",
        ],
        workedExample: {
          problem: "Calculate Numerical Aperture and acceptance angle in air for an optical fibre with n1 = 1.48 and n2 = 1.45.",
          steps: [
            "NA = sqrt(n1^2 - n2^2) = sqrt(1.48^2 - 1.45^2) = sqrt(2.1904 - 2.1025) = sqrt(0.0879) ≈ 0.296.",
            "Acceptance angle theta_0 = arcsin(0.296) ≈ 17.2 deg.",
          ],
          answer: "NA ≈ 0.296, Acceptance Angle ≈ 17.2 degrees.",
        },
        realWorldLink: "Subsea transoceanic internet cables, FTTH broadband, and medical endoscopes.",
        commonMistake: "Maximizing fractional index change Delta indefinitely—larger Delta boosts NA light gathering but worsens intermodal dispersion!",
        checkQuestion: "Why does Graded-Index (GRIN) fibre dramatically lower modal pulse broadening compared to Step-Index multimode fibre?",
      },
      questions: [
        {
          id: "phys-fib-q1",
          topicId: "phys-fibre",
          tier: "application",
          source: "official-syllabus",
          prompt: "Rayleigh scattering attenuation loss in silica optical fibres scales with wavelength lambda as:",
          options: ["Proportional to lambda^2", "Inversely proportional to lambda", "Inversely proportional to lambda^4", "Independent of wavelength"],
          correctIndex: 2,
          hint: "Longer infrared wavelengths (like 1550 nm) suffer vastly lower scattering loss.",
          explanation: "Rayleigh scattering scales as 1 / lambda^4, which is why telecom fibres operate at 1310 nm and 1550 nm IR windows.",
          misconceptionNote: "Visible wavelengths scatter much more strongly than near-IR carrier windows.",
        },
      ],
      flashcards: [
        { id: "fc-phys-7", topicId: "phys-fibre", front: "Fibre Attenuation Formula", back: "alpha = -(10 / L) * log10(P_out / P_in) dB/km", tag: "Optical Fibre" },
      ],
    },
    {
      id: "phys-crystal",
      chapterId: "phys-ch-3",
      title: "Crystal Structure, Miller Indices, APF & Bragg's Law",
      summary: "7 crystal systems, 14 Bravais lattices, SC/BCC/FCC/Diamond packing factors, interplanar spacing d_hkl & 2d sin(theta) = n*lambda.",
      estimatedMinutes: 30,
      prerequisites: ["phys-qm"],
      objectives: [
        "Determine coordination numbers (6, 8, 12, 4), effective atoms/unit cell (1, 2, 4, 8), and APFs (52%, 68%, 74%, 34% Diamond).",
        "Compute Miller indices (h k l) from intercepts and interplanar spacing d_hkl = a / sqrt(h^2 + k^2 + l^2).",
        "Apply Bragg's X-ray diffraction law 2d sin(theta) = n * lambda.",
      ],
      examTags: ["PYB101A Module 4", "Crystal Structure-Notes.pdf"],
      lesson: {
        intuition:
          "Crystals equal Space Lattice + Basis: a tiny unit cell repeating along 3 vectors determines a metal's density, ductility, and silicon's diamond-cubic electronic band structure.",
        coreConcepts: [
          "Cubic Unit Cells: SC (Z=1, CN=6, a=2r, APF=0.52), BCC (Z=2, CN=8, a=4r/sqrt(3), APF=0.68), FCC (Z=4, CN=12, a=2*sqrt(2)*r, APF=0.74), Diamond (2 interpenetrating FCC sublattices: Z=8, CN=4, APF=0.34).",
          "Miller Indices (h k l): Take intercepts (p, q, s) in lattice units -> reciprocals (1/p, 1/q, 1/s) -> clear fractions with LCM; 0 means parallel to that axis.",
          "Bragg's Law: Constructive X-ray interference off parallel crystal planes spaced by d requires path difference 2d sin(theta) = n * lambda.",
        ],
        workedExample: {
          problem: "Find Miller indices (h k l) of a plane cutting axes at 2a, 1b, and parallel to the z-axis (inf c).",
          steps: [
            "Intercepts in lattice units: 2, 1, infinity.",
            "Reciprocals: 1/2, 1/1, 1/inf = 1/2, 1, 0.",
            "Multiply by LCM (2): (1 2 0).",
          ],
          answer: "(1 2 0).",
        },
        realWorldLink: "X-ray crystallography of alloys, single-crystal Silicon wafer cleavage planes (100)/(111), and diamond semiconductor lattices.",
        commonMistake: "Forgetting to take reciprocals first or keeping raw fractions inside Miller index notation.",
        checkQuestion: "Why is Silicon's Diamond Cubic APF only 34% compared to 74% for pure FCC metals?",
      },
      questions: [
        {
          id: "phys-cry-q1",
          topicId: "phys-crystal",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "What are the Atoms per Unit Cell (Z), Coordination Number (CN), and Atomic Packing Factor (APF) for an FCC crystal?",
          options: ["Z=2, CN=8, APF=68%", "Z=4, CN=12, APF=74%", "Z=1, CN=6, APF=52%", "Z=8, CN=4, APF=34%"],
          correctIndex: 1,
          hint: "Corners contribute 8*(1/8)=1 and 6 face centers contribute 6*(1/2)=3.",
          explanation: "FCC has 4 atoms per unit cell, 12 nearest neighbors, and peak sphere packing factor pi/(3*sqrt(2)) ≈ 74%.",
          misconceptionNote: "Z=2, CN=8, APF=68% corresponds to BCC; Z=8, CN=4, 34% is Diamond Cubic.",
        },
      ],
      flashcards: [
        { id: "fc-phys-8", topicId: "phys-crystal", front: "SC / BCC / FCC Interplanar Ratios", back: "Primitive Cubic d100:d110:d111 = 1 : 1/sqrt(2) : 1/sqrt(3); FCC scales d111 by 2; BCC scales d110 by 2.", tag: "Crystals" },
      ],
    },
    {
      id: "phys-fluid-rigid",
      chapterId: "phys-ch-3",
      title: "Fluid Dynamics & Rigid Body Rotational Inertia",
      summary: "Reynolds number, Bernoulli's theorem, Venturimeter, Magnus effect, Stokes law + Parallel/Perpendicular Axis & Flywheel M.I.",
      estimatedMinutes: 30,
      prerequisites: ["phys-dyn"],
      objectives: [
        "Classify laminar (Re < 2000), transitional, and turbulent pipe flows via Re = rho*v*D / eta.",
        "Apply Bernoulli's principle (P + 1/2 rho v^2 + rho g h = const), Venturimeter flow Q, Magnus spin lift, and Stokes drag F_d = 6*pi*eta*r*v.",
        "Use Perpendicular (Iz = Ix + Iy) & Parallel (Iz = Iz' + M a^2) Axis Theorems for Discs (MR^2/2), Plates, and Flywheel I = m*r^2*(g*t^2/(2S) - 1).",
      ],
      examTags: ["PYB101A Fluids & Rigid Body", "Dr. Darshan Notes"],
      lesson: {
        intuition:
          "Moving fluids obey energy conservation (faster flow drops static pressure via Bernoulli, resisted by viscosity eta), while rotating rigid bodies resist angular acceleration through Moment of Inertia I = sum m_i r_i^2.",
        coreConcepts: [
          "Fluids & Bernoulli: Horizontal flow satisfies P + 1/2 rho v^2 = const (explaining Venturi pressure drop and cricket/football Magnus spin curve). Viscous force F = eta * A * dv/dx; spherical drag at low Re obeys Stokes' law F_d = 6*pi*eta*r*v.",
          "Moment of Inertia Theorems: Perpendicular Axis (2D lamina): Iz = Ix + Iy -> Thin Disc center perp M.I. = MR^2/2, in-plane diameter M.I. = MR^2/4. Parallel Axis (any rigid body): I = I_cm + M*a^2.",
          "Flywheel Dynamics: Smooths reciprocating engine torque; experimentally I = m*r^2 * (g/a - 1) = m*r^2 * (g*t^2/(2S) - 1).",
        ],
        workedExample: {
          problem: "Compute Reynolds number for water (rho = 1000 kg/m^3, eta = 1.0e-3 Pa.s) flowing at v = 0.2 m/s through a D = 0.01 m pipe (Notes Example).",
          steps: [
            "Re = (rho * v * D) / eta.",
            "Re = (1000 * 0.2 * 0.01) / (1.0e-3) = 2 / 0.001 = 2000.",
          ],
          answer: "Re = 2000 (right at the laminar-to-transitional boundary).",
        },
        realWorldLink: "Underpins pipeline sizing, tribology/lubrication viscosity selection, aerodynamic lift, and engine flywheel balancing.",
        commonMistake: "Applying the Perpendicular Axis Theorem (Iz = Ix + Iy) to 3D solids—it strictly holds ONLY for flat 2D plane laminae!",
        checkQuestion: "If dynamic viscosity eta is too low in a journal bearing vs too high, what trade-off occurs in Tribology?",
      },
      questions: [
        {
          id: "phys-fr-q1",
          topicId: "phys-fluid-rigid",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "What is the Moment of Inertia of a uniform circular disc (mass M, radius R) about a diameter lying IN its own plane?",
          options: ["M*R^2", "M*R^2 / 2", "M*R^2 / 4", "M*R^2 / 12"],
          correctIndex: 2,
          hint: "Perpendicular axis I_z = MR^2 / 2 = I_x + I_y = 2 * I_x.",
          explanation: "By Perpendicular Axis Theorem, I_x = I_y = I_z / 2 = (MR^2/2)/2 = MR^2/4 (Rigid Body Notes p.3).",
          misconceptionNote: "MR^2/2 is about the perpendicular central z-axis, not an in-plane diameter.",
        },
      ],
      flashcards: [
        { id: "fc-phys-9", topicId: "phys-fluid-rigid", front: "Bernoulli Head Form", back: "v^2 / (2g) + h + P / (rho * g) = constant (Velocity + Elevation + Pressure heads)", tag: "Fluids" },
      ],
    },
  ],
};

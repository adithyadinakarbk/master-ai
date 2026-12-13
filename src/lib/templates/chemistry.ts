import type { SubjectTemplate } from "../types.ts";

export const CHEMISTRY_TEMPLATE: SubjectTemplate = {
  key: "chemistry",
  title: "Chemistry",
  subtitle: "Bonding, Kinetics, Organic + CYB102A Emerging Materials (Batteries, OLEDs, Band Theory, Nanotech)",
  badge: "STEM + B.Tech • 9 Topics",
  accentColor: "emerald",
  iconName: "FlaskConical",
  defaultGoal: "Connect atomic structure and electron behavior to chemical bonding, equilibrium, reaction rates, and organic synthesis.",
  recommendedExamId: "exam-chem-core",
  chapters: [
    {
      id: "chem-ch-1",
      title: "Matter, Orbitals & Bonding",
      description: "Periodic trends, molecular geometry, and quantitative stoichiometry.",
      order: 1,
    },
    {
      id: "chem-ch-2",
      title: "Energetics, Equilibrium & Organic",
      description: "Thermodynamics, kinetics, acids/bases, and carbon reaction mechanisms.",
      order: 2,
    },
    {
      id: "chem-ch-3",
      title: "B.Tech Chemistry of Emerging Materials (CYB102A)",
      description: "Batteries & Corrosion, Display Materials (LCD/OLED/Sensors), Electronic Band Theory & Nanomaterials/E-Waste.",
      order: 3,
    },
  ],
  topics: [
    {
      id: "chem-atom",
      chapterId: "chem-ch-1",
      title: "Atomic Structure, Orbitals & Periodicity",
      summary: "Electron configurations, quantum numbers, ionization energy, and periodic trends.",
      estimatedMinutes: 25,
      prerequisites: [],
      objectives: [
        "Write ground-state electron configurations using Aufbau, Pauli, and Hund's rules.",
        "Explain atomic radius and ionization energy trends via effective nuclear charge (Z_eff).",
        "Identify valence electrons from periodic group numbers.",
      ],
      examTags: ["AP Chemistry", "JEE Chemistry", "MCAT Chem"],
      lesson: {
        intuition:
          "Chemistry is governed by the outermost (valence) electrons. Periodic trends are not arbitrary memorization—they all follow from how strongly the nucleus pulls on outer electrons vs. inner-shell shielding.",
        coreConcepts: [
          "Across a period (left → right): Z_eff increases → atomic radius shrinks and ionization energy rises.",
          "Down a group: new electron shells increase distance and shielding → radius grows.",
          "Hund's rule: electrons occupy degenerate orbitals singly with parallel spins before pairing.",
        ],
        workedExample: {
          problem: "Write the electron configuration of Oxygen (Z = 8) and count its valence electrons.",
          steps: [
            "Fill 1s² (2e⁻), 2s² (2e⁻), 2p⁴ (4e⁻).",
            "Outermost shell n = 2 holds 2 + 4 = 6 valence electrons.",
          ],
          answer: "1s² 2s² 2p⁴ (6 valence electrons).",
        },
        realWorldLink:
          "Lithium-ion batteries, LED colors, and silicon semiconductor doping depend on orbital energy gaps.",
        commonMistake:
          "Thinking atomic radius increases from left to right across a period because more protons/electrons are added. Higher nuclear pull actually pulls the same shell tighter!",
        checkQuestion: "Why does Fluorine have a smaller radius than Carbon even though Fluorine has more electrons?",
      },
      questions: [
        {
          id: "chem-atom-q1",
          topicId: "chem-atom",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "Moving from left to right across Period 2 (Li to F), atomic radius generally:",
          options: ["Increases", "Decreases", "Remains constant", "Doubles then halves"],
          correctIndex: 1,
          hint: "Electrons enter the same n=2 shell while nuclear charge Z increases.",
          explanation: "Higher effective nuclear charge pulls the valence shell closer, decreasing atomic radius.",
          misconceptionNote: "More electrons in the SAME shell do not shield each other effectively.",
        },
      ],
      flashcards: [
        {
          id: "fc-chem-1",
          topicId: "chem-atom",
          front: "Effective Nuclear Charge Trend",
          back: "Increases left → right across a period → smaller radius, higher ionization energy, higher electronegativity.",
          tag: "Periodicity",
        },
      ],
    },
    {
      id: "chem-bond",
      chapterId: "chem-ch-1",
      title: "Chemical Bonding, VSEPR & Stoichiometry",
      summary: "Ionic vs. covalent bonds, Lewis structures, VSEPR shapes, polarity, and mole ratios.",
      estimatedMinutes: 30,
      prerequisites: ["chem-atom"],
      objectives: [
        "Predict 3D molecular geometry using VSEPR electron domains.",
        "Determine molecular polarity from bond dipoles and symmetry.",
        "Identify limiting reactants using balanced molar stoichiometry.",
      ],
      examTags: ["AP Chemistry", "JEE Chemistry"],
      lesson: {
        intuition:
          "Atoms bond to lower their potential energy by filling valence shells. Electron pairs repel each other in 3D space (VSEPR), giving molecules shapes that dictate everything from water's boiling point to enzyme binding.",
        coreConcepts: [
          "4 electron domains with 0 lone pairs = tetrahedral (109.5°); 2 lone pairs (H₂O) = bent (~104.5°).",
          "Mole bridge: grams ÷ molar mass = moles → use balanced coefficients → product moles.",
          "The limiting reactant runs out first and caps theoretical yield.",
        ],
        workedExample: {
          problem: "In 2H₂ + O₂ → 2H₂O, how many moles of H₂O form from 3 mol H₂ and 1 mol O₂?",
          steps: [
            "3 mol H₂ could make 3 mol H₂O; 1 mol O₂ can make 2 mol H₂O.",
            "O₂ produces less → O₂ is limiting.",
          ],
          answer: "2 moles of H₂O (with 1 mol H₂ left over).",
        },
        realWorldLink:
          "Drug design relies on 3D molecular polarity and hydrogen bonding to dock into target proteins.",
        commonMistake:
          "Comparing reactant masses in grams directly instead of converting to moles first.",
        checkQuestion: "Why is CO₂ linear and nonpolar while H₂O is bent and polar?",
      },
      questions: [
        {
          id: "chem-bond-q1",
          topicId: "chem-bond",
          tier: "application",
          source: "official-syllabus",
          prompt: "What is the molecular geometry of NH₃ (1 lone pair + 3 bonding pairs on nitrogen)?",
          options: ["Trigonal planar", "Tetrahedral", "Trigonal pyramidal", "Bent"],
          correctIndex: 2,
          hint: "Electron domain geometry is tetrahedral (4 domains), with 1 domain being a lone pair.",
          explanation: "With 3 atoms and 1 lone pair around N, the molecular shape is trigonal pyramidal (~107°).",
          misconceptionNote: "Distinguish electron-domain geometry (tetrahedral) from molecular geometry (trigonal pyramidal).",
        },
      ],
      flashcards: [
        {
          id: "fc-chem-2",
          topicId: "chem-bond",
          front: "Limiting Reactant Rule",
          back: "Convert all reactants to moles first; the reactant yielding the fewest moles of product is limiting.",
          tag: "Stoichiometry",
        },
      ],
    },
    {
      id: "chem-thermo",
      chapterId: "chem-ch-2",
      title: "Thermodynamics & Chemical Equilibrium",
      summary: "Enthalpy (ΔH), entropy (ΔS), Gibbs free energy (ΔG), and Le Chatelier's principle.",
      estimatedMinutes: 35,
      prerequisites: ["chem-bond"],
      objectives: [
        "Predict reaction spontaneity using ΔG = ΔH - TΔS.",
        "Write equilibrium constant expressions K_c and compare Q vs. K.",
        "Predict equilibrium shifts under concentration, pressure, or temperature stress.",
      ],
      examTags: ["AP Chemistry", "JEE Physical Chem"],
      lesson: {
        intuition:
          "Thermodynamics tells you *whether* a reaction favors products at equilibrium (ΔG < 0), while equilibrium is dynamic—forward and reverse rates match so concentrations stay steady.",
        coreConcepts: [
          "ΔG = ΔH - TΔS: spontaneous when ΔG < 0.",
          "Pure solids and liquids are omitted from K_eq expressions.",
          "If Q < K, the reaction proceeds forward to reach equilibrium; only temperature changes K itself.",
        ],
        workedExample: {
          problem: "For N₂(g) + 3H₂(g) ⇌ 2NH₃(g) (ΔH < 0), what happens if pressure increases?",
          steps: [
            "Left side has 1 + 3 = 4 moles of gas; right side has 2 moles of gas.",
            "Higher pressure shifts toward fewer gas moles → right (more NH₃).",
          ],
          answer: "Equilibrium shifts right toward NH₃.",
        },
        realWorldLink:
          "The Haber-Bosch process optimizes temperature and pressure to synthesize ammonia fertilizer for global food supply.",
        commonMistake:
          "Thinking a catalyst shifts equilibrium toward products. Catalysts speed up BOTH forward and reverse rates equally—they change time to equilibrium, not K!",
        checkQuestion: "If ΔH > 0 and ΔS > 0, when is a reaction spontaneous?",
      },
      questions: [
        {
          id: "chem-thermo-q1",
          topicId: "chem-thermo",
          tier: "application",
          source: "official-syllabus",
          prompt: "Adding a catalyst to a reversible reaction at equilibrium will:",
          options: [
            "Increase K_eq",
            "Shift equilibrium toward products",
            "Lower activation energy for both forward and reverse reactions equally",
            "Make ΔG more negative",
          ],
          correctIndex: 2,
          hint: "Catalysts affect kinetics (pathway), not thermodynamics (initial/final states).",
          explanation: "A catalyst lowers activation energy equally in both directions without changing ΔG or K_eq.",
          misconceptionNote: "Catalysts speed up reaching equilibrium, not the equilibrium position.",
        },
      ],
      flashcards: [
        {
          id: "fc-chem-3",
          topicId: "chem-thermo",
          front: "Gibbs Free Energy Equation",
          back: "ΔG = ΔH - TΔS (ΔG < 0 means thermodynamically favorable / spontaneous).",
          tag: "Thermodynamics",
        },
      ],
    },
    {
      id: "chem-kin",
      chapterId: "chem-ch-2",
      title: "Kinetics, Acids-Bases & Electrochemistry",
      summary: "Rate laws, pH/buffers, Henderson-Hasselbalch, and galvanic vs. electrolytic cells.",
      estimatedMinutes: 35,
      prerequisites: ["chem-thermo"],
      objectives: [
        "Determine reaction order from initial-rate experimental data.",
        "Calculate pH of strong/weak acids and buffer solutions.",
        "Identify anode (oxidation) and cathode (reduction) in redox cells.",
      ],
      examTags: ["AP Chemistry", "MCAT Chem"],
      lesson: {
        intuition:
          "Kinetics governs *how fast* reactions go via activation barriers; acids/bases track proton transfers (H⁺); electrochemistry harnesses electron transfers (redox) as voltage.",
        coreConcepts: [
          "Rate = k[A]^m[B]^n — exponents m, n come from experiments, NOT balanced coefficients.",
          "pH = -log₁₀[H⁺]; buffer pH ≈ pK_a + log([A⁻]/[HA]).",
          "OIL RIG / Red Cat & An Ox: Oxidation occurs at the Anode, Reduction at the Cathode.",
        ],
        workedExample: {
          problem: "Doubling [A] quadruples the initial rate while [B] is constant. What is the order in A?",
          steps: ["2^m = 4 → m = 2 (second-order in A)."],
          answer: "Second order in A.",
        },
        realWorldLink:
          "Blood bicarbonate buffering keeps human pH near 7.4; lithium cells convert chemical redox into electrical power.",
        commonMistake:
          "Reading stoichiometric coefficients directly as rate-law exponents for multi-step reactions.",
        checkQuestion: "At the half-equivalence point of a weak-acid titration, why does pH = pK_a?",
      },
      questions: [
        {
          id: "chem-kin-q1",
          topicId: "chem-kin",
          tier: "foundation",
          source: "ai-generated",
          prompt: "In an electrochemical cell, where does reduction always occur?",
          options: ["At the anode", "At the cathode", "Inside the salt bridge", "Only in electrolytic cells"],
          correctIndex: 1,
          hint: "Remember 'Red Cat' and 'An Ox'.",
          explanation: "Reduction always occurs at the cathode, and oxidation always occurs at the anode.",
          misconceptionNote: "Electrode sign (+ / -) flips between galvanic and electrolytic cells, but Red Cat / An Ox never changes.",
        },
      ],
      flashcards: [
        {
          id: "fc-chem-4",
          topicId: "chem-kin",
          front: "Henderson-Hasselbalch Equation",
          back: "pH = pK_a + log₁₀([Conjugate Base] / [Weak Acid])",
          tag: "Acids & Buffers",
        },
      ],
    },
    {
      id: "chem-org",
      chapterId: "chem-ch-2",
      title: "Organic Chemistry: Functional Groups & Mechanisms",
      summary: "Hybridization, isomerism, nucleophiles/electrophiles, and SN1/SN2 substitution.",
      estimatedMinutes: 35,
      prerequisites: ["chem-bond"],
      objectives: [
        "Identify sp³, sp², and sp carbon hybridization and functional groups.",
        "Trace curved-arrow electron flow from nucleophile to electrophile.",
        "Contrast SN2 (concerted backside attack) vs. SN1 (carbocation intermediate).",
      ],
      examTags: ["Organic Chem I", "MCAT Orgo", "JEE Organic"],
      lesson: {
        intuition:
          "Organic mechanisms follow one universal rule: electron-rich sites (nucleophiles) attack electron-poor sites (electrophiles). Curved arrows always show where electrons move.",
        coreConcepts: [
          "SN2: single-step, rate = k[Nu][Substrate], favors primary substrates, causes stereochemical inversion.",
          "SN1: two-step via carbocation, rate = k[Substrate], favors tertiary substrates, gives racemization.",
          "More substituted carbocations (3° > 2° > 1°) are stabilized by hyperconjugation.",
        ],
        workedExample: {
          problem: "Will CH₃CH₂Br + NaCN in DMSO proceed mainly by SN1 or SN2?",
          steps: [
            "Substrate is primary (unhindered).",
            "CN⁻ is a strong nucleophile; DMSO is polar aprotic.",
            "All factors strongly favor SN2.",
          ],
          answer: "SN2 mechanism with inversion of configuration.",
        },
        realWorldLink:
          "Pharmaceutical synthesis, polymers, fragrances, and biochemical pathways rely on organic reaction selectivity.",
        commonMistake:
          "Drawing curved arrows starting at an electrophile (positive charge) toward electrons. Arrows ALWAYS start at an electron pair!",
        checkQuestion: "Why does a tertiary alkyl halide fail to undergo SN2 substitution?",
      },
      questions: [
        {
          id: "chem-org-q1",
          topicId: "chem-org",
          tier: "synthesis",
          source: "official-syllabus",
          prompt: "Which feature is characteristic of an SN2 nucleophilic substitution reaction?",
          options: [
            "Carbocation rearrangement",
            "Rate depends only on substrate concentration",
            "Inversion of stereochemical configuration",
            "Favored by tertiary substrates",
          ],
          correctIndex: 2,
          hint: "SN2 proceeds via concerted backside attack in one step.",
          explanation: "Backside attack in a single concerted step inverts the tetrahedral stereocenter.",
          misconceptionNote: "No carbocation intermediate forms in SN2, so no rearrangements occur.",
        },
      ],
      flashcards: [
        {
          id: "fc-chem-5",
          topicId: "chem-org",
          front: "SN1 vs SN2 Quick Split",
          back: "SN2 = 1 step, primary/methyl, strong nucleophile, inversion. SN1 = 2 steps, tertiary, carbocation, racemic.",
          tag: "Organic Mechanisms",
        },
      ],
    },
    {
      id: "chem-batteries",
      chapterId: "chem-ch-3",
      title: "Energy Storage Batteries & Corrosion Control (CYB102A Unit 1)",
      summary: "Primary/Secondary/Reserve cells, Solid-State Li-S batteries (~2500 Wh/kg), Galvanic/Differential Aeration corrosion & PCB protection.",
      estimatedMinutes: 30,
      prerequisites: ["chem-thermo"],
      objectives: [
        "Explain cell voltage E_cell = (E_C - E_A) - |eta_A| - |eta_C| - i*R_cell and capacity Q = (W*n*F)/(M*3600) Ah.",
        "Contrast Primary (Zn-MnO2 dry cell), Secondary (Lead-Acid, Li-ion), Reserve (Mg-AgCl), and Solid-State (LLZO ceramic / PEO polymer) batteries.",
        "Analyze electrochemical corrosion (dry vs wet, Galvanic series in seawater, waterline/pitting differential aeration) and PCB corrosion protection.",
      ],
      examTags: ["CYB102A Unit 1", "Sessions 1-7"],
      lesson: {
        intuition:
          "Both batteries and corrosion are electrochemical redox engines: batteries harness spontaneous anode oxidation and cathode reduction across a controlled separator to power devices, whereas unwanted atmospheric galvanic cells destroy PCB traces.",
        coreConcepts: [
          "Battery Types & Solid-State Evolution: Primary (irreversible single discharge, e.g., Zn-MnO2 ~1.5V), Secondary (reversible storage, e.g., Li-ion), Solid-State Batteries (replace flammable liquid electrolytes with ceramic LLZO/LATP or polymer PEO; Solid-State Li-S hits ~2500 Wh/kg).",
          "Electrochemical Corrosion: Anode oxidizes (Fe -> Fe^2+ + 2e-); Cathode reduces via H2 liberation (deoxygenated/acidic) or O2 absorption (oxygenated/neutral). Small anode + large cathode accelerates galvanic attack dangerously.",
          "Electronic Reliability: Galvanic series (measured in seawater, unlike standard reduction potentials) accounts for alloys & oxide passivity; protected via conformal coatings, corrosion-resistant gold contacts, and moisture sealing.",
        ],
        workedExample: {
          problem: "On a copper-plated steel housing, why does a tiny scratch in a nobler cathodic plating cause severe localized pitting?",
          steps: [
            "Exposed steel acts as a VERY small Anode while the intact plating acts as a LARGE Cathode.",
            "Since total cathodic current concentrates on the tiny anodic scratch, current density spikes dramatically.",
            "Differential aeration underneath dust/moisture further lowers oxygen at the pit bottom, making it even more anodic.",
          ],
          answer: "Small Anode to Large Cathode area ratio drives rapid localized pitting corrosion.",
        },
        realWorldLink: "Vital for EV traction battery pack engineering, smartphone Li-ion design, and server/PCB humidity reliability.",
        commonMistake: "Predicting alloy corrosion from the Standard EMF Series instead of the practical Galvanic Series (which accounts for oxide passivation).",
        checkQuestion: "Why do secondary batteries act as Galvanic cells during discharge and Electrolytic cells during charging?",
      },
      questions: [
        {
          id: "chem-bat-q1",
          topicId: "chem-batteries",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "Which component in a Solid-State Battery replaces flammable liquid/gel electrolytes while conducting Li+ ions?",
          options: ["Liquid H2SO4", "LLZO ceramic or PEO polymer solid electrolyte", "Graphite rod paste", "Molten NaCl"],
          correctIndex: 1,
          hint: "Recall Session 3 types of solid electrolytes.",
          explanation: "Solid-state batteries use inorganic ceramic (LLZO, LATP) or PEO-based polymer solid electrolytes (CYB102A Session 3).",
          misconceptionNote: "Graphite serves as an anode/current collector, not the Li+ solid electrolyte.",
        },
      ],
      flashcards: [
        { id: "fc-chem-6", topicId: "chem-batteries", front: "Anodic Area Effect", back: "Corrosion is fastest when Anode area is SMALL and Cathode area is LARGE.", tag: "Corrosion" },
      ],
    },
    {
      id: "chem-displays",
      chapterId: "chem-ch-3",
      title: "Display Materials, Liquid Crystals, OLEDs & Sensors (CYB102A Unit 2)",
      summary: "Photoactive vs electroactive materials, LCD twisted-nematic modulation, P3HT/PVK OLEDs & electrochemical sensors.",
      estimatedMinutes: 25,
      prerequisites: ["chem-bond"],
      objectives: [
        "Compare photoactive (solar cells, photodiodes) vs electroactive (LEDs, OLEDs) optoelectronic conversions.",
        "Explain liquid crystal mesogens (discovered 1888 by Reinitzer), anisotropy/birefringence, Twisted Nematic (TN) LCD light valves & cholesteric thermometry.",
        "Describe OLED conjugated polymer electronics (P3HT, PVK) and electrochemical sensor transduction.",
      ],
      examTags: ["CYB102A Unit 2", "Sessions 8-15"],
      lesson: {
        intuition:
          "Modern screens either filter backlight through voltage-twisted rod-like Liquid Crystals (LCDs) or directly excite conjugated pi-electron polymers (OLEDs) to emit their own pure photons pixel-by-pixel.",
        coreConcepts: [
          "Liquid Crystals (LCs): Intermediate mesophase possessing liquid fluidity plus crystalline anisotropy & birefringence; TN-LCDs switch polarization via E-field without emitting light themselves; Cholesteric LCs shift helical pitch with temperature to act as optical temperature sensors.",
          "OLEDs (P3HT, PVK): Alternating single/double carbon bonds create delocalized pi-electrons; electrons and holes injected from cathode/anode recombine in the emissive layer as electroluminescent excitons.",
          "Sensors & Optoelectronics: LED/OLED (Electrical -> Optical) vs Solar Cell/Photodiode (Optical -> Electrical); Electrochemical sensors convert selective redox binding into potentiometric/amperometric signals.",
        ],
        workedExample: {
          problem: "Explain the causal chain allowing Cholesteric Liquid Crystals to function as optical skin/PCB temperature sensors.",
          steps: [
            "Cholesteric mesogens arrange in stacked helical sheets with characteristic pitch P.",
            "Temperature change alters intermolecular twist -> helical pitch changes.",
            "Bragg-like selective reflection wavelength lambda = n * P shifts across the visible spectrum (red -> green -> blue).",
          ],
          answer: "Temperature change -> Helical pitch change -> Reflected wavelength/color shift.",
        },
        realWorldLink: "Powers smartphone AMOLED displays, automotive instrument panels, medical patch thermometers, and glucose biosensors.",
        commonMistake: "Thinking liquid crystals generate their own light like OLEDs—LCDs modulate an external backlight using crossed polarizers.",
        checkQuestion: "Why must organic polymers like P3HT possess conjugated pi-bond backbones to work in OLEDs?",
      },
      questions: [
        {
          id: "chem-dis-q1",
          topicId: "chem-displays",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "How do Liquid Crystals enable displays (LCDs) to render images?",
          options: [
            "They emit their own high-energy photons like halogen bulbs",
            "They electrically rotate/modulate polarized backlight transmission without generating light themselves",
            "They undergo irreversible redox corrosion",
            "They melt directly into metallic plasma",
          ],
          correctIndex: 1,
          hint: "Think of an optical shutter between two polarizers.",
          explanation: "Liquid crystals are anisotropic fluids that rotate or pass polarized backlight under electric fields (Session 11-12).",
          misconceptionNote: "OLEDs are self-emissive; LCDs require a backlight.",
        },
      ],
      flashcards: [
        { id: "fc-chem-7", topicId: "chem-displays", front: "Conjugated OLED Polymers (CYB102A)", back: "Polythiophene (P3HT) & Polyvinylcarbazole (PVK) carry delocalized pi-electrons for hole/light transport.", tag: "OLEDs" },
      ],
    },
    {
      id: "chem-electronic",
      chapterId: "chem-ch-3",
      title: "Band Theory, Semiconductors, p-n Junction & Dielectrics (CYB102A Unit 3)",
      summary: "Valence/Conduction band gap Eg, Fermi-Dirac & Nc/Nv carrier density, p-n biasing, Polarization & Si vs GaAs vs GaN.",
      estimatedMinutes: 30,
      prerequisites: ["chem-atom"],
      objectives: [
        "Distinguish Metals (overlapping Eg=0), Semiconductors (Eg ≈ 0.7-1.1 eV), and Insulators (Eg >= 3-7 eV) + Fermi level shifts.",
        "Explain Intrinsic vs Extrinsic n-type (pentavalent)/p-type (trivalent) doping and p-n junction zero/forward/reverse bias depletion behavior.",
        "Contrast Electronic/Ionic/Dipolar polarization in Dielectrics and direct-bandgap GaAs / wide-bandgap GaN (~3.4 eV) vs indirect Silicon (1.1 eV).",
      ],
      examTags: ["CYB102A Unit 3", "Sessions 16-23"],
      lesson: {
        intuition:
          "Packing 10^23 atoms into a crystal splits sharp atomic orbitals via Pauli exclusion into continuous bands—setting Eg, Fermi level, and crystal band symmetry turns Si into logic switches and GaAs/GaN into fast RF/power lasers.",
        coreConcepts: [
          "Band Theory & Carrier Concentration: Allowed valence/conduction states form bands separated by forbidden gap Eg; electron density n combines Density of States g(E) with Fermi-Dirac probability (Boltzmann N_c exp(-(Ec-Ef)/kT)).",
          "p-n Junction Biasing: Forward bias (+p, -n) narrows depletion barrier for current conduction; Reverse bias widens barrier leaving negligible saturation current.",
          "Dielectrics & III-V Semiconductors: Electronic/ionic polarization determines permittivity epsilon in chip capacitors. Indirect-bandgap Si (1.1 eV) dominates CMOS; Direct-bandgap GaAs (1.42 eV) excels at LEDs/HF RF; Wide-bandgap GaN (3.4 eV) handles high voltage/fast EV chargers.",
        ],
        workedExample: {
          problem: "Compare conductivity vs temperature behavior of Copper (Metal) vs Silicon (Intrinsic Semiconductor).",
          steps: [
            "Copper: Free electrons already fill overlapping bands; raising T increases lattice phonon scattering -> conductivity DECREASES.",
            "Silicon: Higher T thermally excites exponentially more electron-hole pairs across Eg=1.1 eV -> conductivity INCREASES exponentially.",
          ],
          answer: "Metal conductivity falls with T; semiconductor conductivity rises exponentially with T.",
        },
        realWorldLink: "Foundation of MOSFET microprocessors, GaN USB-C PD fast chargers, 5G GaAs RF chips, and high-k gate dielectrics.",
        commonMistake: "Assuming semiconductors are good light emitters like Si—Silicon has an INDIRECT band gap (requires phonon momentum assist), whereas GaAs and GaN are DIRECT band gap.",
        checkQuestion: "Which side of a p-n junction connects to the positive battery terminal during Forward Bias, and what happens to depletion width?",
      },
      questions: [
        {
          id: "chem-el-q1",
          topicId: "chem-electronic",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "What happens to discrete atomic orbitals when ~10^23 atoms pack into a crystalline solid (CYB102A Session 16)?",
          options: [
            "They disappear completely",
            "They split via Pauli exclusion into continuous energy bands",
            "They remain completely unchanged",
            "They turn into pure magnetic dipoles",
          ],
          correctIndex: 1,
          hint: "Recall Heitler-London & Bloch band splitting.",
          explanation: "Pauli exclusion forces overlapping atomic levels to split into densely packed continuous bands (Session 16 Q1).",
          misconceptionNote: "No two electrons in the solid can share identical quantum states.",
        },
      ],
      flashcards: [
        { id: "fc-chem-8", topicId: "chem-electronic", front: "Si vs GaAs vs GaN Band Gaps", back: "Si: 1.1 eV (indirect); Ge: 0.72 eV; GaAs: ~1.42 eV (direct HF/LED); GaN: ~3.4 eV (wide-gap power/UV).", tag: "Semiconductors" },
      ],
    },
    {
      id: "chem-nanotech",
      chapterId: "chem-ch-3",
      title: "Nanomaterials, Graphene, Lithography & E-Waste Sustainability (CYB102A Unit 4)",
      summary: "Top-down/Bottom-up sol-gel & CVD, Graphene/CNTs/CQDs, Moore's Law silicon limits, Nanofluids & e-waste recycling.",
      estimatedMinutes: 30,
      prerequisites: ["chem-electronic"],
      objectives: [
        "Contrast Top-Down (lithography/ball milling) vs Bottom-Up (Sol-Gel, CVD) nanofabrication and characterization (SEM, TEM, XRD).",
        "Explain Graphene (sp2 honeycomb monolayer, 200x steel), CNTs (metallic/semiconducting by chirality), Carbon Quantum Dots & Nanofluids.",
        "Analyze Moore's Law scaling limits (quantum tunneling below nanometers) plus nanomaterial toxicity & green e-waste recycling.",
      ],
      examTags: ["CYB102A Unit 4", "Sessions 24-30"],
      lesson: {
        intuition:
          "At 1–100 nm, surface-area-to-volume ratios skyrocket and quantum confinement quantizes energy levels—making gold nanoparticles glow red (SPR), graphene conduct ultra-fast, and sub-5nm silicon gates face quantum tunneling.",
        coreConcepts: [
          "Carbon Nanomaterials & Nanofluids: Graphene (2004 Geim/Novoselov, 1-atom sp2 sheet, 200x steel); CNTs (rolled graphene metallic/semiconductor by chirality); CQDs (<10 nm fluorescence); Nanofluids disperse nanoparticles in base fluids via 1-step/2-step methods to raise thermal conductivity.",
          "Fabrication & Lithography: Bottom-up (Sol-Gel, Chemical Vapor Deposition) assembles atoms/molecules; Top-down + Photolithography patterns wafers down toward Moore's Law limits where Quantum Tunneling & leakage restrict Si scaling.",
          "Toxicity & Green E-Waste: Smaller nanoparticle sizes penetrate cell membranes more easily; heavy metals (Pb, Cd, Hg) in discarded PCBs require safe leaching controls and hydrometallurgical e-waste recycling.",
        ],
        workedExample: {
          problem: "Contrast how Graphene sheets determine Carbon Nanotube (CNT) electronic properties.",
          steps: [
            "A CNT is structurally a seamlessly rolled 2D sp2 Graphene sheet.",
            "Depending on the roll angle (chirality vector) and diameter, quantum boundary conditions open or close the band gap.",
            "Thus CNTs behave either as metallic conductors or tuneable semiconductors for FETs.",
          ],
          answer: "Chirality and tube diameter dictate whether a rolled graphene CNT is metallic or semiconducting.",
        },
        realWorldLink: "EUV microprocessor lithography, EV battery thermal nanofluid cooling, and sustainable urban mining of e-waste.",
        commonMistake: "Calling Sol-Gel or CVD a Top-Down synthesis method—they assemble molecules chemically from the bottom up!",
        checkQuestion: "Which quantum effect limits traditional Silicon transistor shrinking below a few nanometers under Moore's Law?",
      },
      questions: [
        {
          id: "chem-nan-q1",
          topicId: "chem-nanotech",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "Which characterization / synthesis pairing represents a Bottom-Up chemical fabrication technique?",
          options: [
            "Mechanical ball-milling & EUV photolithography",
            "Sol-Gel wet synthesis & Chemical Vapor Deposition (CVD)",
            "Turning & face-milling on a lathe",
            "Bulk ingot slicing with diamond saw",
          ],
          correctIndex: 1,
          hint: "Bottom-up grows nanostructures atom-by-atom or molecule-by-molecule.",
          explanation: "Sol-Gel and CVD assemble nanoscale structures chemically from molecular precursors (CYB102A Session 26).",
          misconceptionNote: "Mechanical grinding and lithography break/etch down bulk material (Top-Down).",
        },
      ],
      flashcards: [
        { id: "fc-chem-9", topicId: "chem-nanotech", front: "Graphene Bonding & Nobel", back: "2D sp2 honeycomb monolayer isolated 2004 (Geim & Novoselov, 2010 Nobel); pi-electrons give high conductivity.", tag: "Nanotech" },
      ],
    },
  ],
};

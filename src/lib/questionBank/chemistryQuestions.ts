import type { AssessmentQuestion, QuestionTier } from "../types.ts";
import { buildChoiceQuestion, numericDistractors, TIER_PLAN } from "./helpers.ts";

const ELEMENTS = [
  { name: "Lithium (Z=3)", valence: 1, config: "1s² 2s¹", period: 2 },
  { name: "Beryllium (Z=4)", valence: 2, config: "1s² 2s²", period: 2 },
  { name: "Boron (Z=5)", valence: 3, config: "1s² 2s² 2p¹", period: 2 },
  { name: "Carbon (Z=6)", valence: 4, config: "1s² 2s² 2p²", period: 2 },
  { name: "Nitrogen (Z=7)", valence: 5, config: "1s² 2s² 2p³", period: 2 },
  { name: "Oxygen (Z=8)", valence: 6, config: "1s² 2s² 2p⁴", period: 2 },
  { name: "Fluorine (Z=9)", valence: 7, config: "1s² 2s² 2p⁵", period: 2 },
  { name: "Neon (Z=10)", valence: 8, config: "1s² 2s² 2p⁶", period: 2 },
];

function genChemAtom(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const el = ELEMENTS[i % ELEMENTS.length];

  if (tier === "foundation") {
    return buildChoiceQuestion({
      id,
      topicId: "chem-atom",
      tier,
      rotateIndex: i,
      prompt: `How many valence electrons does a neutral ${el.name} atom have?`,
      correctAnswer: String(el.valence),
      distractors: numericDistractors(el.valence),
      hint: `Look at its ground-state electron configuration (${el.config}) in shell n = ${el.period}.`,
      explanation: `${el.name} has configuration ${el.config}, giving ${el.valence} valence electron(s) in n = 2.`,
      misconceptionNote: "Inner 1s² core electrons are NOT valence electrons.",
    });
  }

  if (tier === "application") {
    const subshells = [
      { name: "s", max: 2 },
      { name: "p", max: 6 },
      { name: "d", max: 10 },
      { name: "f", max: 14 },
    ];
    const sub = subshells[i % subshells.length];
    return buildChoiceQuestion({
      id,
      topicId: "chem-atom",
      tier,
      rotateIndex: i,
      prompt: `What is the maximum number of electrons that can occupy a complete '${sub.name}' subshell?`,
      correctAnswer: String(sub.max),
      distractors: numericDistractors(sub.max),
      hint: `Recall orbital counts per subshell (s=1, p=3, d=5, f=7) × 2 spins each.`,
      explanation: `A '${sub.name}' subshell holds at most ${sub.max} electrons (2 per orbital).`,
      misconceptionNote: "Confusing number of orbitals with maximum electrons (2 per orbital).",
    });
  }

  if (tier === "synthesis") {
    const left = ELEMENTS[i % 4];
    const right = ELEMENTS[(i % 4) + 4];
    return buildChoiceQuestion({
      id,
      topicId: "chem-atom",
      tier,
      rotateIndex: i,
      prompt: `Comparing ${left.name} and ${right.name} in Period 2, which has the SMALLER atomic radius and WHY?`,
      correctAnswer: `${right.name}, because higher effective nuclear charge (Z_eff) pulls the same n=2 shell tighter`,
      distractors: [
        `${left.name}, because it has fewer electrons`,
        `${right.name}, because electrons move into a brand-new n=3 shell`,
        `Both have identical radii because both are in Period 2`,
      ],
      hint: "Across a period, protons increase while shielding stays nearly constant.",
      explanation: `${right.name} has greater Z_eff acting on the same valence shell, pulling electrons closer.`,
      misconceptionNote: "Adding electrons into the same shell does NOT expand radius across a period.",
    });
  }

  // challenge
  const unpaired = el.valence <= 4 ? el.valence - 2 : 8 - el.valence;
  const actualUnpaired =
    el.name.startsWith("Lithium") ? 1 :
    el.name.startsWith("Beryllium") ? 0 :
    el.name.startsWith("Boron") ? 1 :
    el.name.startsWith("Carbon") ? 2 :
    el.name.startsWith("Nitrogen") ? 3 :
    el.name.startsWith("Oxygen") ? 2 :
    el.name.startsWith("Fluorine") ? 1 : 0;

  return buildChoiceQuestion({
    id,
    topicId: "chem-atom",
    tier,
    rotateIndex: i,
    prompt: `By Hund's rule, how many UNPAIRED electrons exist in ground-state ${el.name} (${el.config})?`,
    correctAnswer: String(actualUnpaired),
    distractors: numericDistractors(actualUnpaired + (unpaired === actualUnpaired ? 0 : 0)),
    hint: "Fill degenerate 2p orbitals singly with parallel spins before pairing.",
    explanation: `In ${el.config}, filling orbitals singly per Hund's rule leaves ${actualUnpaired} unpaired electron(s).`,
    misconceptionNote: "Do not pair electrons in p orbitals while empty degenerate p orbitals remain.",
  });
}

function genChemBond(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const shapes = [
    { mol: "CH₄ (4 bonding, 0 lone)", shape: "Tetrahedral (109.5°)", wrong: ["Trigonal planar", "Linear", "Trigonal pyramidal"] },
    { mol: "NH₃ (3 bonding, 1 lone)", shape: "Trigonal pyramidal (~107°)", wrong: ["Tetrahedral", "Trigonal planar", "Bent"] },
    { mol: "H₂O (2 bonding, 2 lone)", shape: "Bent (~104.5°)", wrong: ["Linear", "Trigonal planar", "Tetrahedral"] },
    { mol: "CO₂ (2 double bonds, 0 lone on C)", shape: "Linear (180°)", wrong: ["Bent", "Trigonal planar", "Tetrahedral"] },
  ];
  const s = shapes[i % shapes.length];

  if (tier === "foundation") {
    return buildChoiceQuestion({
      id,
      topicId: "chem-bond",
      tier,
      rotateIndex: i,
      prompt: `According to VSEPR theory, what is the molecular geometry of ${s.mol}?`,
      correctAnswer: s.shape,
      distractors: s.wrong,
      hint: "Count bonding groups and lone pairs around the central atom.",
      explanation: `${s.mol} adopts ${s.shape} geometry to minimize electron-pair repulsion.`,
      misconceptionNote: "Lone pairs occupy space and alter molecular shape even though they are invisible in atom positions.",
    });
  }

  if (tier === "application") {
    const molesH2 = (i % 5) + 2;
    const molesO2 = (i % 3) + 1;
    // 2 H2 + O2 -> 2 H2O
    const fromH2 = molesH2;
    const fromO2 = molesO2 * 2;
    const produced = Math.min(fromH2, fromO2);
    return buildChoiceQuestion({
      id,
      topicId: "chem-bond",
      tier,
      rotateIndex: i,
      prompt: `In 2H₂ + O₂ → 2H₂O, reacting ${molesH2} mol H₂ with ${molesO2} mol O₂ produces at most how many moles of H₂O?`,
      correctAnswer: `${produced} mol`,
      distractors: numericDistractors(produced, "mol"),
      hint: "Compute H₂O yield from each reactant separately; the smaller amount wins.",
      explanation: `H₂ allows ${fromH2} mol H₂O while O₂ allows ${fromO2} mol H₂O → limiting yield is ${produced} mol.`,
      misconceptionNote: "The reactant with fewer initial moles is not always limiting—check stoichiometric ratios!",
    });
  }

  if (tier === "synthesis") {
    const molarMass = 18; // H2O
    const mult = (i % 5) + 2;
    const grams = molarMass * mult;
    return buildChoiceQuestion({
      id,
      topicId: "chem-bond",
      tier,
      rotateIndex: i,
      prompt: `How many moles of H₂O (molar mass 18 g/mol) are present in ${grams} g of pure water?`,
      correctAnswer: `${mult} mol`,
      distractors: numericDistractors(mult, "mol"),
      hint: "Divide mass in grams by molar mass (18 g/mol).",
      explanation: `${grams} g ÷ 18 g/mol = ${mult} mol.`,
      misconceptionNote: "Always divide grams by molar mass (never multiply) to find moles.",
    });
  }

  // challenge
  const cases = [
    { q: "Why is CCl₄ nonpolar despite having four polar C–Cl bonds?", a: "Symmetric tetrahedral geometry cancels individual bond dipoles to zero net dipole" },
    { q: "Why does HF have a much higher boiling point than HCl?", a: "Strong intermolecular hydrogen bonding between H and highly electronegative F" },
  ];
  const c = cases[i % cases.length];
  return buildChoiceQuestion({
    id,
    topicId: "chem-bond",
    tier,
    rotateIndex: i,
    prompt: c.q,
    correctAnswer: c.a,
    distractors: [
      "Because covalent bonds break completely during boiling",
      "Because London dispersion forces disappear in polar molecules",
      "Because lone pairs always make every molecule nonpolar",
    ],
    hint: "Consider 3D dipole vector cancellation vs. intermolecular forces.",
    explanation: c.a,
    misconceptionNote: "Polar bonds can yield a nonpolar molecule when arranged symmetrically.",
  });
}

function genChemThermo(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const dH = ((i % 4) + 1) * 10; // kJ

  if (tier === "foundation") {
    const dS = 0.05; // kJ/K
    const T = 400;
    const dG = -dH - T * dS; // negative
    return buildChoiceQuestion({
      id,
      topicId: "chem-thermo",
      tier,
      rotateIndex: i,
      prompt: `For a reaction with ΔH = -${dH} kJ and ΔS = +0.05 kJ/K at T = ${T} K, what is ΔG and spontaneity?`,
      correctAnswer: `ΔG = ${dG} kJ (spontaneous)`,
      distractors: [
        `ΔG = +${Math.abs(dG)} kJ (non-spontaneous)`,
        `ΔG = ${-dH} kJ (spontaneous)`,
        `ΔG = 0 kJ (at equilibrium)`,
      ],
      hint: "Use ΔG = ΔH - TΔS.",
      explanation: `ΔG = -${dH} - (${T})(0.05) = ${dG} kJ < 0, so it is spontaneous at all temperatures.`,
      misconceptionNote: "Watch unit consistency: ΔH in kJ requires ΔS in kJ/K, not J/K!",
    });
  }

  if (tier === "application") {
    const shifts = [
      { stress: "increasing pressure on N₂(g) + 3H₂(g) ⇌ 2NH₃(g)", ans: "Shifts right toward fewer gas moles (2 vs 4)" },
      { stress: "adding reactant N₂ to N₂(g) + 3H₂(g) ⇌ 2NH₃(g)", ans: "Shifts right to consume added N₂" },
      { stress: "increasing temperature on an exothermic reaction (ΔH < 0)", ans: "Shifts left (reactant side) and decreases K" },
    ];
    const sh = shifts[i % shifts.length];
    return buildChoiceQuestion({
      id,
      topicId: "chem-thermo",
      tier,
      rotateIndex: i,
      prompt: `By Le Chatelier's principle, how does equilibrium respond when ${sh.stress}?`,
      correctAnswer: sh.ans,
      distractors: [
        "No shift occurs unless a catalyst is added",
        "Equilibrium stops reacting completely",
        "All products immediately turn into solids",
      ],
      hint: "The system shifts to partially counteract the imposed stress.",
      explanation: sh.ans,
      misconceptionNote: "Only temperature changes the numerical value of K_eq.",
    });
  }

  if (tier === "synthesis") {
    const qVal = (i % 5) + 1;
    const kVal = qVal * 10;
    return buildChoiceQuestion({
      id,
      topicId: "chem-thermo",
      tier,
      rotateIndex: i,
      prompt: `At a given moment, reaction quotient Q = ${qVal} while equilibrium constant K = ${kVal}. Which direction does the reaction proceed?`,
      correctAnswer: "Forward (reactants → products) until Q increases to equal K",
      distractors: [
        "Reverse (products → reactants)",
        "Already at equilibrium",
        "Cannot proceed without changing K",
      ],
      hint: "Compare Q vs. K: Q = [products]/[reactants].",
      explanation: `Since Q (${qVal}) < K (${kVal}), more products must form for Q to reach K.`,
      misconceptionNote: "Q < K drives forward; Q > K drives reverse.",
    });
  }

  // challenge
  const tCrit = ((i % 4) + 3) * 100;
  const dS = 0.1; // kJ/K
  const dHpos = tCrit * dS;
  return buildChoiceQuestion({
    id,
    topicId: "chem-thermo",
    tier,
    rotateIndex: i,
    prompt: `An endothermic process has ΔH = +${dHpos} kJ and ΔS = +${dS} kJ/K. Above what temperature T does it become spontaneous?`,
    correctAnswer: `T > ${tCrit} K`,
    distractors: [`T < ${tCrit} K`, `T > ${tCrit * 2} K`, `Never spontaneous at any T`],
    hint: "Set ΔG = ΔH - TΔS < 0 and solve for T > ΔH / ΔS.",
    explanation: `T > ${dHpos} / ${dS} = ${tCrit} K makes -TΔS outweigh +ΔH.`,
    misconceptionNote: "When both ΔH > 0 and ΔS > 0, spontaneity is driven by HIGH temperature.",
  });
}

function genChemKin(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  if (tier === "foundation") {
    const pH = (i % 6) + 1;
    return buildChoiceQuestion({
      id,
      topicId: "chem-kin",
      tier,
      rotateIndex: i,
      prompt: `What is the pH of a strong monoprotic acid solution with [H⁺] = 10^(-${pH}) M?`,
      correctAnswer: `pH = ${pH}`,
      distractors: [`pH = ${14 - pH}`, `pH = ${pH + 2}`, `pH = 10`],
      hint: "Use pH = -log₁₀[H⁺].",
      explanation: `-log₁₀(10^(-${pH})) = ${pH}.`,
      misconceptionNote: "pOH = 14 - pH, so avoid confusing pH with pOH.",
    });
  }

  if (tier === "application") {
    const order = (i % 3) + 1; // 1, 2, or 3? Let's stick to 1 or 2
    const ord = order === 3 ? 2 : order;
    const rateMult = ord === 1 ? 3 : 9;
    return buildChoiceQuestion({
      id,
      topicId: "chem-kin",
      tier,
      rotateIndex: i,
      prompt: `Tripling [A] (while [B] is held constant) multiplies the initial reaction rate by ${rateMult}. What is the reaction order with respect to A?`,
      correctAnswer: `Order ${ord}`,
      distractors: [`Order ${ord === 1 ? 2 : 1}`, `Order 0`, `Order 3`],
      hint: `Solve 3^m = ${rateMult}.`,
      explanation: `Since 3^${ord} = ${rateMult}, the reaction is order ${ord} in A.`,
      misconceptionNote: "Rate orders must be inferred from experiment, not balanced coefficients.",
    });
  }

  if (tier === "synthesis") {
    const pka = (i % 4) + 3.5;
    return buildChoiceQuestion({
      id,
      topicId: "chem-kin",
      tier,
      rotateIndex: i,
      prompt: `In a buffer where [Weak Acid HA] = [Conjugate Base A⁻] and pK_a = ${pka.toFixed(1)}, what is the buffer pH?`,
      correctAnswer: pka.toFixed(1),
      distractors: [(pka + 1).toFixed(1), (pka - 1).toFixed(1), "7.0"],
      hint: "Apply Henderson-Hasselbalch: pH = pK_a + log₁₀([A⁻]/[HA]), noting log₁₀(1) = 0.",
      explanation: `When [A⁻] = [HA], log₁₀(1) = 0, so pH = pK_a = ${pka.toFixed(1)}.`,
      misconceptionNote: "Equal acid/base concentrations equalize pH to pK_a, not necessarily 7.0.",
    });
  }

  // challenge
  const eCath = Number((0.34 + (i % 3) * 0.4).toFixed(2));
  const eAn = -0.76;
  const eCell = Number((eCath - eAn).toFixed(2));
  return buildChoiceQuestion({
    id,
    topicId: "chem-kin",
    tier,
    rotateIndex: i,
    prompt: `A galvanic cell has reduction potentials E°_cathode = +${eCath} V and E°_anode = ${eAn} V. What is E°_cell?`,
    correctAnswer: `+${eCell} V`,
    distractors: [`+${(eCath + eAn).toFixed(2)} V`, `-${eCell} V`, `+${eCath} V`],
    hint: "Use E°_cell = E°_cathode - E°_anode (both written as standard reduction potentials).",
    explanation: `E°_cell = ${eCath} - (${eAn}) = +${eCell} V (> 0, spontaneous).`,
    misconceptionNote: "Do not add E° values without flipping the anode sign.",
  });
}

function genChemOrg(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const hyb = [
    { c: "CH₄ (4 single bonds)", h: "sp³ (tetrahedral)" },
    { c: "C₂H₄ alkene carbon (1 double + 2 single)", h: "sp² (trigonal planar)" },
    { c: "C₂H₂ alkyne carbon (1 triple + 1 single)", h: "sp (linear)" },
  ];
  const item = hyb[i % hyb.length];

  if (tier === "foundation") {
    return buildChoiceQuestion({
      id,
      topicId: "chem-org",
      tier,
      rotateIndex: i,
      prompt: `What is the hybridization of carbon in ${item.c}?`,
      correctAnswer: item.h,
      distractors: hyb.filter((x) => x.h !== item.h).map((x) => x.h).concat(["sp³d (octahedral)"]),
      hint: "Count sigma bonds + lone pairs (steric number: 4→sp³, 3→sp², 2→sp).",
      explanation: `${item.c} has hybridization ${item.h}.`,
      misconceptionNote: "Pi bonds do NOT add to steric number for hybridization.",
    });
  }

  if (tier === "application") {
    const isSn2 = i % 2 === 0;
    return buildChoiceQuestion({
      id,
      topicId: "chem-org",
      tier,
      rotateIndex: i,
      prompt: isSn2
        ? "Primary substrate CH₃Br reacts with strong nucleophile OH⁻ in DMSO. Which mechanism dominates?"
        : "Tertiary substrate (CH₃)₃CBr reacts in protic ethanol with weak nucleophile. Which mechanism dominates?",
      correctAnswer: isSn2 ? "SN2 (concerted backside attack)" : "SN1 (two-step via 3° carbocation)",
      distractors: isSn2
        ? ["SN1 (carbocation)", "E1 elimination only", "Free radical halogenation"]
        : ["SN2 (backside attack)", "No reaction possible", "Concerted syn-addition"],
      hint: "Compare substrate steric hindrance (1° favors SN2, 3° stabilizes SN1 carbocation) and nucleophile strength.",
      explanation: isSn2
        ? "Unhindered 1° substrate + strong nucleophile + polar aprotic DMSO strongly favors SN2."
        : "Sterically hindered 3° substrate + polar protic solvent stabilizes the 3° carbocation for SN1.",
      misconceptionNote: "Tertiary halides cannot undergo SN2 due to severe backside steric hindrance.",
    });
  }

  if (tier === "synthesis") {
    return buildChoiceQuestion({
      id,
      topicId: "chem-org",
      tier,
      rotateIndex: i,
      prompt: "Order carbocations from MOST stable to LEAST stable:",
      correctAnswer: "3° > 2° > 1° > Methyl",
      distractors: ["Methyl > 1° > 2° > 3°", "2° > 3° > 1° > Methyl", "1° > 2° > 3° > Methyl"],
      hint: "More alkyl groups donate electron density via hyperconjugation and inductive effects.",
      explanation: "Hyperconjugation and inductive donation stabilize 3° carbocations best: 3° > 2° > 1° > Methyl.",
      misconceptionNote: "Carbanions reverse this trend, whereas carbocations stabilize with more alkyl substitution.",
    });
  }

  // challenge
  const config = i % 2 === 0 ? "(R)" : "(S)";
  const inverted = config === "(R)" ? "(S)" : "(R)";
  return buildChoiceQuestion({
    id,
    topicId: "chem-org",
    tier,
    rotateIndex: i,
    prompt: `An enantiopure ${config}-2-bromobutane undergoes a clean SN2 substitution with NaCN. What stereochemical outcome occurs?`,
    correctAnswer: `Inversion of configuration (predominantly ${inverted} product)`,
    distractors: [
      `Complete racemization (50:50 R/S)`,
      `Strict retention of ${config} configuration`,
      `Formation of an achiral alkene only`,
    ],
    hint: "SN2 proceeds via 180° backside nucleophilic attack.",
    explanation: `Backside SN2 attack inverts the chiral center cleanly from ${config} to ${inverted} (assuming priority order holds).`,
    misconceptionNote: "Racemization occurs in SN1 (planar carbocation), whereas SN2 gives stereochemical inversion.",
  });
}

export function generateChemistryQuestions(topicId: string): AssessmentQuestion[] {
  const out: AssessmentQuestion[] = [];
  let seq = 0;
  for (const { tier, count } of TIER_PLAN) {
    for (let k = 0; k < count; k++) {
      seq += 1;
      const id = `${topicId}-bank-${tier}-${k + 1}`;
      if (topicId === "chem-atom") out.push(genChemAtom(tier, seq, id));
      else if (topicId === "chem-bond") out.push(genChemBond(tier, seq, id));
      else if (topicId === "chem-thermo") out.push(genChemThermo(tier, seq, id));
      else if (topicId === "chem-kin") out.push(genChemKin(tier, seq, id));
      else out.push(genChemOrg(tier, seq, id));
    }
  }
  return out;
}

import type { AssessmentQuestion, QuestionTier } from "../types.ts";
import { buildChoiceQuestion, numericDistractors, TIER_PLAN } from "./helpers.ts";

function genPhysKin(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const v0 = (i % 5) * 2 + 4;
  const a = (i % 4) + 2;
  const t = (i % 4) + 2;

  if (tier === "foundation") {
    const v = v0 + a * t;
    return buildChoiceQuestion({
      id,
      topicId: "phys-kin",
      tier,
      rotateIndex: i,
      prompt: `An object starts at v₀ = ${v0} m/s and accelerates uniformly at ${a} m/s² for ${t} s. Find its final velocity.`,
      correctAnswer: `${v} m/s`,
      distractors: numericDistractors(v, "m/s"),
      hint: "Use v = v₀ + a·t.",
      explanation: `v = ${v0} + (${a})(${t}) = ${v} m/s.`,
      misconceptionNote: "Do not multiply v₀ by t when finding final velocity.",
    });
  }

  if (tier === "application") {
    const disp = v0 * t + 0.5 * a * t * t;
    return buildChoiceQuestion({
      id,
      topicId: "phys-kin",
      tier,
      rotateIndex: i,
      prompt: `Starting at v₀ = ${v0} m/s with constant acceleration a = ${a} m/s², what is the displacement after t = ${t} s?`,
      correctAnswer: `${disp} m`,
      distractors: numericDistractors(disp, "m"),
      hint: "Use Δx = v₀t + ½at².",
      explanation: `Δx = (${v0})(${t}) + 0.5(${a})(${t}²) = ${v0 * t} + ${0.5 * a * t * t} = ${disp} m.`,
      misconceptionNote: "Remember the ½ factor in ½at².",
    });
  }

  if (tier === "synthesis") {
    const h = 5 * t * t; // g=10 => drop time = t seconds
    return buildChoiceQuestion({
      id,
      topicId: "phys-kin",
      tier,
      rotateIndex: i,
      prompt: `A ball is launched horizontally at ${v0} m/s from a ${h} m cliff (g = 10 m/s²). How long does it take to hit the ground?`,
      correctAnswer: `${t} s`,
      distractors: numericDistractors(t, "s"),
      hint: "Vertical fall time depends only on height h = ½gt², independent of horizontal speed.",
      explanation: `${h} = 5t² → t² = ${t * t} → t = ${t} s.`,
      misconceptionNote: "Horizontal velocity does NOT affect vertical fall time (ignoring air drag).",
    });
  }

  // challenge
  const vFinal = v0 + a * t;
  const dist = (vFinal * vFinal - v0 * v0) / (2 * a);
  return buildChoiceQuestion({
    id,
    topicId: "phys-kin",
    tier,
    rotateIndex: i,
    prompt: `A car accelerates from ${v0} m/s to ${vFinal} m/s at ${a} m/s². Without using time t directly, find stopping/travel distance.`,
    correctAnswer: `${dist} m`,
    distractors: numericDistractors(dist, "m"),
    hint: "Use v² = v₀² + 2aΔx.",
    explanation: `Δx = (${vFinal}² - ${v0}²) / (2·${a}) = ${dist} m.`,
    misconceptionNote: "Square each velocity before subtracting: v² - v₀² ≠ (v - v₀)².",
  });
}

function genPhysDyn(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const m = (i % 5) + 2;
  const a = (i % 4) + 3;
  const v = (i % 5) + 4;

  if (tier === "foundation") {
    const f = m * a;
    return buildChoiceQuestion({
      id,
      topicId: "phys-dyn",
      tier,
      rotateIndex: i,
      prompt: `What net force accelerates a ${m} kg mass at ${a} m/s²?`,
      correctAnswer: `${f} N`,
      distractors: numericDistractors(f, "N"),
      hint: "Apply Newton's Second Law: F_net = m · a.",
      explanation: `F_net = ${m} kg × ${a} m/s² = ${f} N.`,
      misconceptionNote: "Net force causes acceleration, not velocity itself.",
    });
  }

  if (tier === "application") {
    const ke = 0.5 * m * v * v;
    return buildChoiceQuestion({
      id,
      topicId: "phys-dyn",
      tier,
      rotateIndex: i,
      prompt: `Calculate the kinetic energy of a ${m} kg cart moving at ${v} m/s.`,
      correctAnswer: `${ke} J`,
      distractors: numericDistractors(ke, "J"),
      hint: "Use KE = ½mv².",
      explanation: `KE = 0.5 × ${m} × ${v}² = ${ke} J.`,
      misconceptionNote: "Kinetic energy scales with v², not v.",
    });
  }

  if (tier === "synthesis") {
    const m2 = m;
    const vFinal = v / 2;
    return buildChoiceQuestion({
      id,
      topicId: "phys-dyn",
      tier,
      rotateIndex: i,
      prompt: `A ${m} kg glider at ${v} m/s collides and sticks to an identical stationary ${m2} kg glider. What is their final speed?`,
      correctAnswer: `${vFinal} m/s`,
      distractors: numericDistractors(vFinal, "m/s", 1),
      hint: "Total momentum m·v is conserved: m·v = (2m)·v_final.",
      explanation: `Doubling the moving mass halves the speed: ${v}/2 = ${vFinal} m/s.`,
      misconceptionNote: "Mechanical energy is lost to heat/deformation in sticky collisions, while momentum is conserved.",
    });
  }

  // challenge
  const h = (i % 4) + 5;
  const g = 10;
  const pe = m * g * h;
  const frictionLoss = 10;
  const keBottom = pe - frictionLoss;
  return buildChoiceQuestion({
    id,
    topicId: "phys-dyn",
    tier,
    rotateIndex: i,
    prompt: `A ${m} kg block slides down a ${h} m high rough ramp (g = 10 m/s²), losing ${frictionLoss} J to friction. What is its kinetic energy at the bottom?`,
    correctAnswer: `${keBottom} J`,
    distractors: numericDistractors(keBottom, "J"),
    hint: "Compute initial gravitational PE = mgh, then subtract friction work.",
    explanation: `Initial PE = ${m}×10×${h} = ${pe} J. Subtracting ${frictionLoss} J thermal loss gives ${keBottom} J.`,
    misconceptionNote: "Non-conservative friction reduces total mechanical energy.",
  });
}

function genPhysEm(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const r = (i % 5) + 2;
  const current = (i % 4) + 2;

  if (tier === "foundation") {
    const v = current * r;
    return buildChoiceQuestion({
      id,
      topicId: "phys-em",
      tier,
      rotateIndex: i,
      prompt: `A ${r} Ω resistor carries ${current} A of current. What is the voltage drop across it?`,
      correctAnswer: `${v} V`,
      distractors: numericDistractors(v, "V"),
      hint: "Use Ohm's Law: V = I · R.",
      explanation: `V = ${current} A × ${r} Ω = ${v} V.`,
      misconceptionNote: "Ensure units match: Volts = Amperes × Ohms.",
    });
  }

  if (tier === "application") {
    const rSingle = r * 2;
    const rEq = r;
    return buildChoiceQuestion({
      id,
      topicId: "phys-em",
      tier,
      rotateIndex: i,
      prompt: `Two identical ${rSingle} Ω resistors are wired in parallel. What is their equivalent resistance?`,
      correctAnswer: `${rEq} Ω`,
      distractors: numericDistractors(rEq, "Ω"),
      hint: "Two identical resistors R in parallel have R_eq = R / 2.",
      explanation: `1/R_eq = 1/${rSingle} + 1/${rSingle} = 2/${rSingle} → R_eq = ${rEq} Ω.`,
      misconceptionNote: "Adding parallel branches ALWAYS lowers total equivalent resistance.",
    });
  }

  if (tier === "synthesis") {
    const power = current * current * r;
    return buildChoiceQuestion({
      id,
      topicId: "phys-em",
      tier,
      rotateIndex: i,
      prompt: `How much electrical power is dissipated by a ${r} Ω heating element carrying ${current} A?`,
      correctAnswer: `${power} W`,
      distractors: numericDistractors(power, "W"),
      hint: "Use Joule heating P = I²R.",
      explanation: `P = (${current}²) × ${r} = ${power} W.`,
      misconceptionNote: "Do not forget to square the current in P = I²R.",
    });
  }

  // challenge
  const factor = (i % 3) + 2;
  const ratio = factor * factor;
  return buildChoiceQuestion({
    id,
    topicId: "phys-em",
    tier,
    rotateIndex: i,
    prompt: `Two point charges attract with force F at distance d. If distance shrinks to d/${factor}, what is the new electrostatic force?`,
    correctAnswer: `${ratio}F`,
    distractors: [`${factor}F`, `F/${factor}`, `F/${ratio}`],
    hint: "Coulomb's Law follows an inverse-square law: F ∝ 1/r².",
    explanation: `Reducing r by factor ${factor} multiplies 1/r² by ${factor}² = ${ratio}, giving ${ratio}F.`,
    misconceptionNote: "Force varies inversely with r², not linearly with r.",
  });
}

function genPhysWave(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const f = ((i % 5) + 2) * 10;
  const lam = (i % 4) + 2;

  if (tier === "foundation") {
    const v = f * lam;
    return buildChoiceQuestion({
      id,
      topicId: "phys-wave",
      tier,
      rotateIndex: i,
      prompt: `A wave has frequency ${f} Hz and wavelength ${lam} m. What is its wave speed?`,
      correctAnswer: `${v} m/s`,
      distractors: numericDistractors(v, "m/s"),
      hint: "Use v = f · λ.",
      explanation: `v = ${f} Hz × ${lam} m = ${v} m/s.`,
      misconceptionNote: "Wave speed equals frequency multiplied by wavelength.",
    });
  }

  if (tier === "application") {
    const v = 340;
    const freq = (i % 4 === 0 ? 170 : i % 4 === 1 ? 340 : i % 4 === 2 ? 680 : 85);
    const wavelength = v / freq;
    return buildChoiceQuestion({
      id,
      topicId: "phys-wave",
      tier,
      rotateIndex: i,
      prompt: `Sound travels at 340 m/s in air. What is the wavelength of a ${freq} Hz tone?`,
      correctAnswer: `${wavelength} m`,
      distractors: numericDistractors(wavelength, "m", wavelength % 1 !== 0 ? 1 : 0),
      hint: "Use λ = v / f.",
      explanation: `λ = 340 / ${freq} = ${wavelength} m.`,
      misconceptionNote: "Higher frequency means shorter wavelength for fixed wave speed.",
    });
  }

  if (tier === "synthesis") {
    const amp1 = (i % 4) + 3;
    const amp2 = (i % 3) + 1;
    const destructive = amp1 - amp2;
    return buildChoiceQuestion({
      id,
      topicId: "phys-wave",
      tier,
      rotateIndex: i,
      prompt: `Two waves with amplitudes ${amp1} cm and ${amp2} cm meet completely out of phase (destructive interference). What is the resulting amplitude?`,
      correctAnswer: `${destructive} cm`,
      distractors: numericDistractors(destructive, "cm"),
      hint: "Out-of-phase superposition subtracts amplitudes: |A₁ - A₂|.",
      explanation: `|${amp1} - ${amp2}| = ${destructive} cm.`,
      misconceptionNote: "Waves pass through each other cleanly after interfering.",
    });
  }

  // challenge
  const n1 = 1.5;
  const ratio = i % 2 === 0 ? "decreases by 1/3" : "remains invariant (frequency)";
  return buildChoiceQuestion({
    id,
    topicId: "phys-wave",
    tier,
    rotateIndex: i,
    prompt: `A laser enters glass (n = ${n1}) from air (n = 1.0). Which statement holds for its wavelength λ and frequency f?`,
    correctAnswer: `λ shrinks to λ_air / ${n1}, while f stays constant`,
    distractors: [
      `f increases by ${n1}×, while λ stays constant`,
      `Both λ and f ${ratio === "decreases by 1/3" ? "drop to zero" : "double"}`,
      `Speed increases to 1.5c inside glass`,
    ],
    hint: "Boundary continuity keeps frequency constant while v = c/n drops.",
    explanation: `Because v = c/n = f·λ and f is fixed by the source, λ inside glass is λ_air / n.`,
    misconceptionNote: "Wave speed in a medium never exceeds c.",
  });
}

function genPhysQm(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const fFactor = (i % 4) + 2;

  if (tier === "foundation") {
    return buildChoiceQuestion({
      id,
      topicId: "phys-qm",
      tier,
      rotateIndex: i,
      prompt: `If a photon's frequency increases by a factor of ${fFactor}, how does its energy E change?`,
      correctAnswer: `Increases by ${fFactor}×`,
      distractors: [`Increases by ${fFactor * fFactor}×`, `Decreases by ${fFactor}×`, `Remains unchanged`],
      hint: "Photon energy is directly proportional to frequency: E = h·f.",
      explanation: `Since E = h·f and h is constant, scaling f by ${fFactor} scales E by ${fFactor}.`,
      misconceptionNote: "Photon energy depends on frequency, not light intensity.",
    });
  }

  if (tier === "application") {
    const photonE = (i % 4) + 5; // eV
    const phi = (i % 3) + 2; // eV
    const keMax = photonE - phi;
    return buildChoiceQuestion({
      id,
      topicId: "phys-qm",
      tier,
      rotateIndex: i,
      prompt: `Photons of energy ${photonE} eV strike a metal with work function φ = ${phi} eV. What is the maximum kinetic energy of emitted photoelectrons?`,
      correctAnswer: `${keMax} eV`,
      distractors: numericDistractors(keMax, "eV"),
      hint: "Apply Einstein's photoelectric equation: KE_max = E_photon - φ.",
      explanation: `KE_max = ${photonE} eV - ${phi} eV = ${keMax} eV.`,
      misconceptionNote: "Subtract the work function φ; never add it to photon energy.",
    });
  }

  if (tier === "synthesis") {
    const pScale = (i % 3) + 2;
    return buildChoiceQuestion({
      id,
      topicId: "phys-qm",
      tier,
      rotateIndex: i,
      prompt: `An electron's momentum p is multiplied by ${pScale}. How does its de Broglie wavelength λ = h/p change?`,
      correctAnswer: `Becomes λ / ${pScale}`,
      distractors: [`Becomes ${pScale}λ`, `Becomes λ / ${pScale * pScale}`, `Unchanged`],
      hint: "de Broglie wavelength is inversely proportional to momentum.",
      explanation: `Since λ = h / p, multiplying p by ${pScale} divides λ by ${pScale}.`,
      misconceptionNote: "Faster/higher-momentum particles have shorter matter wavelengths.",
    });
  }

  // challenge
  const n = (i % 3) + 2;
  return buildChoiceQuestion({
    id,
    topicId: "phys-qm",
    tier,
    rotateIndex: i,
    prompt: `In Heisenberg's uncertainty principle Δx · Δp ≥ ħ/2, if position uncertainty Δx is squeezed by factor ${n}, what happens to minimum momentum uncertainty Δp_min?`,
    correctAnswer: `Increases by factor ${n}`,
    distractors: [`Decreases by factor ${n}`, `Increases by factor ${n * n}`, `Stays constant`],
    hint: "Δx and Δp_min are inversely related at the uncertainty bound.",
    explanation: `To keep Δx · Δp ≥ ħ/2, shrinking Δx by ${n} forces minimum Δp to grow by ${n}.`,
    misconceptionNote: "Uncertainty is a fundamental wave property, not just instrument error.",
  });
}

export function generatePhysicsQuestions(topicId: string): AssessmentQuestion[] {
  const out: AssessmentQuestion[] = [];
  let seq = 0;
  for (const { tier, count } of TIER_PLAN) {
    for (let k = 0; k < count; k++) {
      seq += 1;
      const id = `${topicId}-bank-${tier}-${k + 1}`;
      if (topicId === "phys-kin") out.push(genPhysKin(tier, seq, id));
      else if (topicId === "phys-dyn") out.push(genPhysDyn(tier, seq, id));
      else if (topicId === "phys-em") out.push(genPhysEm(tier, seq, id));
      else if (topicId === "phys-wave") out.push(genPhysWave(tier, seq, id));
      else out.push(genPhysQm(tier, seq, id));
    }
  }
  return out;
}

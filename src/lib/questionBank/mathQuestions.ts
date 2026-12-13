import type { AssessmentQuestion, QuestionTier } from "../types.ts";
import { buildChoiceQuestion, numericDistractors, TIER_PLAN } from "./helpers.ts";

function genMathAlg(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const a = (i % 5) + 1;
  const x1 = (i % 4) + 1;
  const x2 = x1 + ((i % 3) + 2);

  if (tier === "foundation") {
    const m = a + 1;
    const b = (i % 7) - 3;
    const ans = m * x1 + b;
    return buildChoiceQuestion({
      id,
      topicId: "math-alg",
      tier,
      rotateIndex: i,
      prompt: `Evaluate the linear function f(x) = ${m}x ${b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`} at x = ${x1}.`,
      correctAnswer: String(ans),
      distractors: numericDistractors(ans),
      hint: `Substitute x = ${x1} directly into ${m}x ${b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`}.`,
      explanation: `f(${x1}) = ${m}(${x1}) ${b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`} = ${ans}.`,
      misconceptionNote: "Remember to multiply before adding or subtracting the constant term.",
    });
  }

  if (tier === "application") {
    const f1 = a * x1 * x1;
    const f2 = a * x2 * x2;
    const avg = (f2 - f1) / (x2 - x1); // exact integer: a*(x1 + x2)
    return buildChoiceQuestion({
      id,
      topicId: "math-alg",
      tier,
      rotateIndex: i,
      prompt: `Find the average rate of change of f(x) = ${a}x² on the interval [${x1}, ${x2}].`,
      correctAnswer: String(avg),
      distractors: numericDistractors(avg),
      hint: `Compute [f(${x2}) - f(${x1})] / (${x2} - ${x1}).`,
      explanation: `f(${x2}) = ${f2}, f(${x1}) = ${f1}. Difference quotient = (${f2} - ${f1}) / ${x2 - x1} = ${avg}.`,
      misconceptionNote: "Do not forget to divide by the interval width (x₂ - x₁).",
    });
  }

  if (tier === "synthesis") {
    const exp = (i % 4) + 2;
    const shift = (i % 5) + 1;
    const target = Math.pow(2, exp);
    const ans = target + shift;
    return buildChoiceQuestion({
      id,
      topicId: "math-alg",
      tier,
      rotateIndex: i,
      prompt: `Solve for x: log₂(x - ${shift}) = ${exp}.`,
      correctAnswer: `x = ${ans}`,
      distractors: [`x = ${target - shift}`, `x = ${exp * 2 + shift}`, `x = ${ans + 2}`],
      hint: `Rewrite log₂(x - ${shift}) = ${exp} in exponential form: x - ${shift} = 2^${exp}.`,
      explanation: `2^${exp} = ${target}, so x = ${target} + ${shift} = ${ans}.`,
      misconceptionNote: "Convert log_b(u) = c to b^c = u rather than multiplying b by c.",
    });
  }

  // challenge
  const k = (i % 4) + 2;
  const r = k + 1; // f(x) = (x - k)(x + k) + shift => vertex & inverse domain
  const val = r * r;
  return buildChoiceQuestion({
    id,
    topicId: "math-alg",
    tier,
    rotateIndex: i,
    prompt: `Let g(x) = ${k}x + ${r} and h(x) = x² - 1. What is (h ∘ g)(1)?`,
    correctAnswer: String((k + r) ** 2 - 1),
    distractors: numericDistractors((k + r) ** 2 - 1),
    hint: "Compute g(1) first, then plug that output into h(x).",
    explanation: `g(1) = ${k}(1) + ${r} = ${k + r}. Then h(${k + r}) = ${k + r}² - 1 = ${(k + r) ** 2 - 1}.`,
    misconceptionNote: `Composition (h ∘ g)(x) means h(g(x)), not g(h(x)) or ${val}.`,
  });
}

function genMathLim(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const c = (i % 8) + 2;
  const m = (i % 5) + 2;

  if (tier === "foundation") {
    const ans = m * c + 3;
    return buildChoiceQuestion({
      id,
      topicId: "math-lim",
      tier,
      rotateIndex: i,
      prompt: `Evaluate lim(x → ${c}) (${m}x + 3).`,
      correctAnswer: String(ans),
      distractors: numericDistractors(ans),
      hint: "Linear polynomials are continuous everywhere—use direct substitution.",
      explanation: `Substituting x = ${c} gives ${m}(${c}) + 3 = ${ans}.`,
      misconceptionNote: "When a function is continuous at c, the limit equals f(c).",
    });
  }

  if (tier === "application") {
    const ans = 2 * c;
    return buildChoiceQuestion({
      id,
      topicId: "math-lim",
      tier,
      rotateIndex: i,
      prompt: `Evaluate the 0/0 limit: lim(x → ${c}) (x² - ${c * c}) / (x - ${c}).`,
      correctAnswer: String(ans),
      distractors: numericDistractors(ans),
      hint: `Factor x² - ${c * c} as (x - ${c})(x + ${c}).`,
      explanation: `Cancel (x - ${c}) for x ≠ ${c}, leaving x + ${c}. As x → ${c}, the limit is ${ans}.`,
      misconceptionNote: "0/0 is indeterminate, not automatically 'does not exist'.",
    });
  }

  if (tier === "synthesis") {
    const k = (i % 6) + 1;
    const ans = k * c;
    return buildChoiceQuestion({
      id,
      topicId: "math-lim",
      tier,
      rotateIndex: i,
      prompt: `For f(x) = { ${k}x² if x < ${c}; A·x if x ≥ ${c} }, what value of A makes f continuous at x = ${c}?`,
      correctAnswer: `A = ${ans}`,
      distractors: [`A = ${k}`, `A = ${ans + c}`, `A = ${c}`],
      hint: `Set the left-hand limit ${k}(${c})² equal to the right-hand value A(${c}).`,
      explanation: `Left limit = ${k}·${c}² = ${k * c * c}. Setting A·${c} = ${k * c * c} gives A = ${ans}.`,
      misconceptionNote: "Continuity requires left-hand limit, right-hand limit, and f(c) all to match.",
    });
  }

  // challenge
  const p = (i % 4) + 2;
  const q = (i % 5) + 3;
  const ans = `${p}/${q}`;
  return buildChoiceQuestion({
    id,
    topicId: "math-lim",
    tier,
    rotateIndex: i,
    prompt: `Evaluate the limit at infinity: lim(x → ∞) (${p}x² + ${q}x - 7) / (${q}x² - x + 4).`,
    correctAnswer: ans,
    distractors: [`0`, `∞`, `${q}/${p}`],
    hint: "Divide numerator and denominator by the highest power x².",
    explanation: `As x → ∞, lower-degree terms vanish, leaving the ratio of leading coefficients ${p}/${q}.`,
    misconceptionNote: "Ignore sub-leading terms when degrees in numerator and denominator match.",
  });
}

function genMathDiff(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const a = (i % 6) + 2;
  const n = (i % 4) + 2;
  const x0 = (i % 3) + 1;

  if (tier === "foundation") {
    const coeff = a * n;
    const pow = n - 1;
    const ans = pow === 1 ? `${coeff}x` : `${coeff}x^${pow}`;
    return buildChoiceQuestion({
      id,
      topicId: "math-diff",
      tier,
      rotateIndex: i,
      prompt: `Differentiate f(x) = ${a}x^${n} with respect to x.`,
      correctAnswer: ans,
      distractors: [
        `${a}x^${pow}`,
        `${coeff}x^${n}`,
        `${a + n}x^${pow}`,
      ],
      hint: `Apply the power rule: d/dx(a·x^n) = a·n·x^(n-1).`,
      explanation: `Multiplying coefficient ${a} by exponent ${n} gives ${coeff}, and reducing exponent by 1 gives ${ans}.`,
      misconceptionNote: "Always reduce the exponent by 1 after bringing the original exponent down.",
    });
  }

  if (tier === "application") {
    const val = a * n * Math.pow(x0, n - 1);
    return buildChoiceQuestion({
      id,
      topicId: "math-diff",
      tier,
      rotateIndex: i,
      prompt: `Find the slope of the tangent line to y = ${a}x^${n} + 5 at x = ${x0}.`,
      correctAnswer: String(val),
      distractors: numericDistractors(val),
      hint: `Compute y'(x) = ${a * n}x^${n - 1} and evaluate at x = ${x0}.`,
      explanation: `y'(x) = ${a * n}x^${n - 1}. At x = ${x0}, y'(${x0}) = ${val}.`,
      misconceptionNote: "The constant +5 differentiates to 0.",
    });
  }

  if (tier === "synthesis") {
    const b = (i % 5) + 1;
    const ans = `${a * b}cos(${a}x + ${b})`;
    return buildChoiceQuestion({
      id,
      topicId: "math-diff",
      tier,
      rotateIndex: i,
      prompt: `Using the chain rule, find d/dx [ ${b}·sin(${a}x + ${b}) ].`,
      correctAnswer: ans,
      distractors: [
        `${b}cos(${a}x + ${b})`,
        `-${a * b}cos(${a}x + ${b})`,
        `${a * b}sin(${a}x + ${b})`,
      ],
      hint: "Derivative of sin(u) is cos(u)·u', where u = ax + b.",
      explanation: `Outer derivative is ${b}cos(${a}x + ${b}), multiplied by inner derivative ${a} gives ${ans}.`,
      misconceptionNote: "Do not drop the inner derivative factor from the chain rule.",
    });
  }

  // challenge
  const c = (i % 4) + 1;
  const maxX = c;
  return buildChoiceQuestion({
    id,
    topicId: "math-diff",
    tier,
    rotateIndex: i,
    prompt: `Find the x-coordinate of the local minimum of f(x) = x³ - ${3 * c * c}x + 7.`,
    correctAnswer: `x = ${maxX}`,
    distractors: [`x = -${maxX}`, `x = 0`, `x = ${3 * c * c}`],
    hint: `Set f'(x) = 3x² - ${3 * c * c} = 0, then verify f''(x) = 6x > 0.`,
    explanation: `Critical points are x = ±${c}. Since f''(${c}) = ${6 * c} > 0, x = ${c} is the local minimum.`,
    misconceptionNote: "Check the second derivative sign to distinguish local minima from maxima.",
  });
}

function genMathInt(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const c = (i % 5) + 1;
  const b = (i % 3) + 2;

  if (tier === "foundation") {
    const coeff = c * 2;
    const ans = c * b * b;
    return buildChoiceQuestion({
      id,
      topicId: "math-int",
      tier,
      rotateIndex: i,
      prompt: `Evaluate the definite integral ∫[0 to ${b}] ${coeff}x dx.`,
      correctAnswer: String(ans),
      distractors: numericDistractors(ans),
      hint: `An antiderivative of ${coeff}x is ${c}x².`,
      explanation: `[${c}x²] from 0 to ${b} equals ${c}(${b}²) - 0 = ${ans}.`,
      misconceptionNote: "Integrate (increase exponent and divide) rather than differentiating.",
    });
  }

  if (tier === "application") {
    const coeff = c * 3;
    const ans = c * (b ** 3 - 1);
    return buildChoiceQuestion({
      id,
      topicId: "math-int",
      tier,
      rotateIndex: i,
      prompt: `Compute ∫[1 to ${b}] ${coeff}x² dx.`,
      correctAnswer: String(ans),
      distractors: numericDistractors(ans),
      hint: `Antiderivative is ${c}x³; evaluate F(${b}) - F(1).`,
      explanation: `${c}(${b}³) - ${c}(1³) = ${c * b ** 3} - ${c} = ${ans}.`,
      misconceptionNote: "Remember to subtract F(lower bound) when the lower bound is 1, not 0.",
    });
  }

  if (tier === "synthesis") {
    const k = (i % 4) + 2;
    const ans = `(e^(${k}x))/${k} + C`;
    return buildChoiceQuestion({
      id,
      topicId: "math-int",
      tier,
      rotateIndex: i,
      prompt: `Find the indefinite integral ∫ e^(${k}x) dx.`,
      correctAnswer: ans,
      distractors: [`${k}e^(${k}x) + C`, `e^(${k}x) + C`, `(e^(${k}x + 1))/${k + 1} + C`],
      hint: `Use u-substitution with u = ${k}x, so du = ${k} dx.`,
      explanation: `Substituting u = ${k}x gives (1/${k})∫ e^u du = ${ans}.`,
      misconceptionNote: "Integration divides by the inner linear coefficient k, whereas differentiation multiplies by k.",
    });
  }

  // challenge
  const upper = (i % 3) + 2;
  const ans = `${upper * upper - 1}/2`;
  return buildChoiceQuestion({
    id,
    topicId: "math-int",
    tier,
    rotateIndex: i,
    prompt: `By the Fundamental Theorem of Calculus, if F(x) = ∫[1 to x²] (t + 1) dt, what is F'(x)?`,
    correctAnswer: `2x(x² + 1)`,
    distractors: [`x² + 1`, `2x + 1`, `(x² + 1)²`],
    hint: "Combine FTC Part 1 with the chain rule: d/dx ∫[a to g(x)] f(t)dt = f(g(x))·g'(x).",
    explanation: `Evaluating (t + 1) at t = x² gives (x² + 1), multiplied by d/dx(x²) = 2x yields 2x(x² + 1) (upper=${ans} check skipped).`,
    misconceptionNote: "Don't forget the chain rule factor g'(x) when the upper integration limit is a function of x.",
  });
}

function genMathLa(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const a = (i % 5) + 2;
  const b = (i % 4) + 1;
  const c = (i % 3) + 1;
  const d = (i % 5) + 3;

  if (tier === "foundation") {
    const dot = a * c + b * d;
    return buildChoiceQuestion({
      id,
      topicId: "math-la",
      tier,
      rotateIndex: i,
      prompt: `Compute the dot product of u = (${a}, ${b}) and v = (${c}, ${d}).`,
      correctAnswer: String(dot),
      distractors: numericDistractors(dot),
      hint: "Multiply corresponding components and add: u₁v₁ + u₂v₂.",
      explanation: `(${a})(${c}) + (${b})(${d}) = ${a * c} + ${b * d} = ${dot}.`,
      misconceptionNote: "A dot product outputs a scalar number, not a vector.",
    });
  }

  if (tier === "application") {
    const det = a * d - b * c;
    return buildChoiceQuestion({
      id,
      topicId: "math-la",
      tier,
      rotateIndex: i,
      prompt: `Find the determinant of matrix A = [[${a}, ${b}], [${c}, ${d}]].`,
      correctAnswer: String(det),
      distractors: numericDistractors(det),
      hint: "For a 2×2 matrix [[a, b], [c, d]], det = ad - bc.",
      explanation: `det(A) = (${a})(${d}) - (${b})(${c}) = ${a * d} - ${b * c} = ${det}.`,
      misconceptionNote: "Subtract bc from ad, not ad + bc.",
    });
  }

  if (tier === "synthesis") {
    const k = (i % 4) + 2;
    const ans = k * c;
    return buildChoiceQuestion({
      id,
      topicId: "math-la",
      tier,
      rotateIndex: i,
      prompt: `For what value of x are vectors (${a}, ${k}) and (${ans}, x) orthogonal?`,
      correctAnswer: `x = -${a * c}`,
      distractors: [`x = ${a * c}`, `x = ${k * c}`, `x = -${k}`],
      hint: `Orthogonal vectors satisfy dot product = 0: ${a}(${ans}) + ${k}x = 0.`,
      explanation: `${a * ans} + ${k}x = 0 → ${k}x = -${a * ans} → x = -${a * c}.`,
      misconceptionNote: "Keep the negative sign when isolating x in u·v = 0.",
    });
  }

  // challenge
  const l1 = (i % 4) + 2;
  const l2 = (i % 5) + 4;
  const prod = l1 * l2;
  return buildChoiceQuestion({
    id,
    topicId: "math-la",
    tier,
    rotateIndex: i,
    prompt: `A 2×2 matrix M has eigenvalues λ₁ = ${l1} and λ₂ = ${l2}. What is det(M)?`,
    correctAnswer: String(prod),
    distractors: numericDistractors(prod),
    hint: "The determinant of a matrix equals the product of its eigenvalues.",
    explanation: `det(M) = λ₁ · λ₂ = ${l1} × ${l2} = ${prod}.`,
    misconceptionNote: "Sum of eigenvalues equals trace(M); product of eigenvalues equals det(M).",
  });
}

function genMathProb(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const n = (i % 4) + 3;
  const total = n + 5;

  if (tier === "foundation") {
    return buildChoiceQuestion({
      id,
      topicId: "math-prob",
      tier,
      rotateIndex: i,
      prompt: `A bag has ${n} red marbles and 5 blue marbles. One marble is drawn at random. What is P(red)?`,
      correctAnswer: `${n}/${total}`,
      distractors: [`5/${total}`, `${n}/5`, `1/${total}`],
      hint: "Divide favorable outcomes by total marbles in the bag.",
      explanation: `There are ${n} red out of ${n} + 5 = ${total} total marbles → ${n}/${total}.`,
      misconceptionNote: "Odds (red : blue) differ from probability (red / total).",
    });
  }

  if (tier === "application") {
    const val = (i % 5) + 2;
    const expected = val * 2;
    return buildChoiceQuestion({
      id,
      topicId: "math-prob",
      tier,
      rotateIndex: i,
      prompt: `If E[X] = ${val} and E[Y] = ${val + 1}, what is E[X + Y + ${val - 1}]?`,
      correctAnswer: String(expected + val),
      distractors: numericDistractors(expected + val),
      hint: "Linearity of expectation holds even if X and Y are dependent.",
      explanation: `E[X + Y + ${val - 1}] = ${val} + ${val + 1} + ${val - 1} = ${expected + val}.`,
      misconceptionNote: "Expectation is always linear—independence is not needed for E[X + Y] = E[X] + E[Y].",
    });
  }

  if (tier === "synthesis") {
    const pA = 0.5;
    const pBgivenA = (i % 3) * 0.2 + 0.4; // 0.4, 0.6, 0.8
    const joint = Number((pA * pBgivenA).toFixed(2));
    return buildChoiceQuestion({
      id,
      topicId: "math-prob",
      tier,
      rotateIndex: i,
      prompt: `Given P(A) = 0.50 and P(B | A) = ${pBgivenA.toFixed(2)}, what is P(A ∩ B)?`,
      correctAnswer: joint.toFixed(2),
      distractors: [
        (pA + pBgivenA).toFixed(2),
        (pBgivenA / pA > 1 ? 0.9 : pBgivenA / pA).toFixed(2),
        (1 - joint).toFixed(2),
      ],
      hint: "Use the multiplication rule: P(A ∩ B) = P(A) · P(B | A).",
      explanation: `P(A ∩ B) = 0.50 × ${pBgivenA.toFixed(2)} = ${joint.toFixed(2)}.`,
      misconceptionNote: "Only add probabilities for mutually exclusive unions P(A ∪ B), never intersections.",
    });
  }

  // challenge (Bayes)
  const prior = 0.1;
  const sens = 0.9;
  const fp = 0.1;
  const pPos = prior * sens + (1 - prior) * fp; // 0.18
  const post = Math.round((prior * sens / pPos) * 100); // 50%
  const variantOffset = (i % 3) * 10;
  return buildChoiceQuestion({
    id,
    topicId: "math-prob",
    tier,
    rotateIndex: i,
    prompt: `A condition affects ${10 + variantOffset}% of a sample. A test has 90% sensitivity and 10% false-positive rate. Roughly what formula computes P(Condition | Positive)?`,
    correctAnswer: `P(Pos|Cond)·P(Cond) / [P(Pos|Cond)·P(Cond) + P(Pos|NoCond)·P(NoCond)]`,
    distractors: [
      `P(Pos|Cond) / P(Cond)`,
      `P(Pos|Cond) · P(NoCond)`,
      `1 - P(Pos|NoCond) (always ${100 - post}% invariant)`,
    ],
    hint: "Apply Bayes' Theorem with the Law of Total Probability in the denominator.",
    explanation: `Bayes' Theorem weights true positives by base rate P(Cond) divided by total positives.`,
    misconceptionNote: "Never equate P(Condition | Positive) with test sensitivity P(Positive | Condition).",
  });
}

export function generateMathQuestions(topicId: string): AssessmentQuestion[] {
  const out: AssessmentQuestion[] = [];
  let seq = 0;
  for (const { tier, count } of TIER_PLAN) {
    for (let k = 0; k < count; k++) {
      seq += 1;
      const id = `${topicId}-bank-${tier}-${k + 1}`;
      if (topicId === "math-alg") out.push(genMathAlg(tier, seq, id));
      else if (topicId === "math-lim") out.push(genMathLim(tier, seq, id));
      else if (topicId === "math-diff") out.push(genMathDiff(tier, seq, id));
      else if (topicId === "math-int") out.push(genMathInt(tier, seq, id));
      else if (topicId === "math-la") out.push(genMathLa(tier, seq, id));
      else out.push(genMathProb(tier, seq, id));
    }
  }
  return out;
}

import type { SubjectTemplate } from "../types.ts";

export const MATH_TEMPLATE: SubjectTemplate = {
  key: "math",
  title: "Mathematics",
  subtitle: "Algebra, Calculus, Linear Algebra, Probability & MTF101B Engineering Maths Notes",
  badge: "STEM + B.Tech • 9 Topics",
  accentColor: "indigo",
  iconName: "Calculator",
  defaultGoal: "Build rigorous mathematical intuition from algebraic functions to calculus, linear algebra, and probability.",
  recommendedExamId: "exam-math-calc",
  chapters: [
    {
      id: "math-ch-1",
      title: "Foundations & Continuous Change",
      description: "Functions, limits, and continuity as the bedrock of analysis.",
      order: 1,
    },
    {
      id: "math-ch-2",
      title: "Calculus & Modeling",
      description: "Derivatives, optimization, integrals, and differential change.",
      order: 2,
    },
    {
      id: "math-ch-3",
      title: "Linear Systems & Uncertainty",
      description: "Vector spaces, matrices, eigenvalues, and probability inference.",
      order: 3,
    },
    {
      id: "math-ch-4",
      title: "B.Tech Engineering Mathematics-1 (MTF101B Notes)",
      description: "Rolle's & Lagrange's MVT, Beta/Gamma improper integrals, Partial Derivatives & Lagrange Multipliers from Drive notes.",
      order: 4,
    },
  ],
  topics: [
    {
      id: "math-alg",
      chapterId: "math-ch-1",
      title: "Algebra, Functions & Rates of Change",
      summary: "Domain, range, inverses, exponentials, logarithms, and average vs. instantaneous rate.",
      estimatedMinutes: 25,
      prerequisites: [],
      objectives: [
        "Interpret functions as input-output transformations with domain/range constraints.",
        "Solve exponential and logarithmic equations cleanly.",
        "Compute average rates of change using difference quotients.",
      ],
      examTags: ["SAT Math", "AP Calculus Prep", "JEE Algebra"],
      lesson: {
        intuition:
          "A function is a deterministic rule: every valid input maps to exactly one output. Before measuring how fast curves bend in calculus, you need fluent control over linear, polynomial, exponential, and inverse rules.",
        coreConcepts: [
          "Difference quotient: (f(x + h) - f(x)) / h measures average slope across interval [x, x + h].",
          "Inverse functions undo each other: f(f⁻¹(x)) = x; graphs reflect across y = x.",
          "Logarithms convert multiplication into addition: log_b(xy) = log_b(x) + log_b(y).",
        ],
        workedExample: {
          problem: "Find the average rate of change of f(x) = x² + 2x on the interval [1, 4].",
          steps: [
            "Evaluate f(1) = 1² + 2(1) = 3.",
            "Evaluate f(4) = 4² + 2(4) = 24.",
            "Compute (f(4) - f(1)) / (4 - 1) = (24 - 3) / 3 = 21 / 3.",
          ],
          answer: "7 units of output per unit of x.",
        },
        realWorldLink:
          "Compound interest, radioactive decay, and neural network activation curves all rely on exponential and inverse function behavior.",
        commonMistake:
          "Writing (a + b)² = a² + b² or assuming log(x + y) = log(x) + log(y). Always verify linearity before distributing operators.",
        checkQuestion: "If g(x) = 3^x, what is g⁻¹(27) and why?",
      },
      questions: [
        {
          id: "math-alg-q1",
          topicId: "math-alg",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "For f(x) = 2x² - 1, what is the average rate of change from x = 1 to x = 3?",
          options: ["4", "8", "16", "17"],
          correctIndex: 1,
          hint: "Compute (f(3) - f(1)) / (3 - 1).",
          explanation: "f(3) = 17 and f(1) = 1, so (17 - 1) / (3 - 1) = 16 / 2 = 8.",
          misconceptionNote: "Do not forget to divide by the interval width (3 - 1 = 2).",
        },
        {
          id: "math-alg-q2",
          topicId: "math-alg",
          tier: "application",
          source: "ai-generated",
          prompt: "Solve for x: log₂(x - 1) + log₂(x + 1) = 3.",
          options: ["x = 3", "x = -3 and x = 3", "x = 5", "x = 2"],
          correctIndex: 0,
          hint: "Combine the logs into log₂((x - 1)(x + 1)) = 3, then check domain x > 1.",
          explanation: "(x - 1)(x + 1) = 2³ = 8 → x² - 1 = 8 → x² = 9. Since x - 1 > 0, x = 3 only.",
          misconceptionNote: "Negative roots that make log arguments ≤ 0 are extraneous and must be rejected.",
        },
      ],
      flashcards: [
        {
          id: "fc-math-1",
          topicId: "math-alg",
          front: "Average Rate of Change Formula",
          back: "[f(b) - f(a)] / (b - a) — slope of the secant line through (a, f(a)) and (b, f(b)).",
          tag: "Foundations",
        },
      ],
    },
    {
      id: "math-lim",
      chapterId: "math-ch-1",
      title: "Limits & Continuity",
      summary: "Approaching a point without touching it, indeterminate forms, and continuity rules.",
      estimatedMinutes: 30,
      prerequisites: ["math-alg"],
      objectives: [
        "Evaluate two-sided limits algebraically and graphically.",
        "Resolve 0/0 indeterminate forms via factoring or conjugates.",
        "Verify the 3-part definition of continuity at a point.",
      ],
      examTags: ["AP Calculus BC", "JEE Calculus"],
      lesson: {
        intuition:
          "A limit asks: 'Where is f(x) heading as x gets arbitrarily close to a?' It cares about the neighborhood around a, not necessarily the value AT a.",
        coreConcepts: [
          "lim(x→a) f(x) = L exists iff left-hand limit equals right-hand limit.",
          "0/0 is indeterminate, not undefined—algebraic simplification reveals the true limit.",
          "Continuity at x = a requires: f(a) exists, lim(x→a) f(x) exists, and both are equal.",
        ],
        workedExample: {
          problem: "Evaluate lim(x→2) (x² - 4) / (x - 2).",
          steps: [
            "Direct substitution gives (4 - 4)/(2 - 2) = 0/0 (indeterminate).",
            "Factor numerator: (x - 2)(x + 2) / (x - 2).",
            "For x ≠ 2, cancel (x - 2) to get x + 2, then substitute x = 2 → 4.",
          ],
          answer: "4",
        },
        realWorldLink:
          "Limits allow physics and engineering to define exact instantaneous velocity and smooth signal transitions.",
        commonMistake:
          "Saying lim(x→2) (x² - 4)/(x - 2) does not exist just because substituting x = 2 gives 0/0.",
        checkQuestion: "Why can a function have a limit at x = 2 even if f(2) is undefined?",
      },
      questions: [
        {
          id: "math-lim-q1",
          topicId: "math-lim",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "Evaluate lim(x→3) (x² - 9) / (x - 3).",
          options: ["0", "3", "6", "Does not exist"],
          correctIndex: 2,
          hint: "Factor x² - 9 as (x - 3)(x + 3).",
          explanation: "Canceling (x - 3) leaves x + 3; as x → 3, the limit is 6.",
          misconceptionNote: "A hole at x = 3 does not prevent the two-sided limit from existing.",
        },
      ],
      flashcards: [
        {
          id: "fc-math-2",
          topicId: "math-lim",
          front: "3 Conditions for Continuity at x = a",
          back: "1) f(a) is defined, 2) lim(x→a) f(x) exists, 3) lim(x→a) f(x) = f(a).",
          tag: "Limits",
        },
      ],
    },
    {
      id: "math-diff",
      chapterId: "math-ch-2",
      title: "Differential Calculus & Optimization",
      summary: "Derivatives, chain/product rules, tangent lines, and finding maxima/minima.",
      estimatedMinutes: 35,
      prerequisites: ["math-lim"],
      objectives: [
        "Compute derivatives using power, product, quotient, and chain rules.",
        "Use f'(x) and f''(x) to locate local extrema and inflection points.",
        "Solve applied optimization problems.",
      ],
      examTags: ["AP Calculus BC", "JEE Calculus", "GATE Math"],
      lesson: {
        intuition:
          "The derivative f'(x) zooms into a smooth curve until it looks like a straight line, telling you the exact instantaneous slope at x.",
        coreConcepts: [
          "Power rule: d/dx(x^n) = n·x^(n-1).",
          "Chain rule: d/dx[f(g(x))] = f'(g(x)) · g'(x) — peel the outer layer first, multiply by inner rate.",
          "Critical points occur where f'(x) = 0 or f'(x) is undefined; f''(x) > 0 implies local minimum.",
        ],
        workedExample: {
          problem: "Find the derivative of h(x) = (3x + 1)⁴.",
          steps: [
            "Outer function u⁴ has derivative 4u³.",
            "Inner function u = 3x + 1 has derivative 3.",
            "Multiply by chain rule: 4(3x + 1)³ · 3 = 12(3x + 1)³.",
          ],
          answer: "h'(x) = 12(3x + 1)³",
        },
        realWorldLink:
          "Gradient descent in machine learning uses derivatives to minimize prediction error step by step.",
        commonMistake:
          "Forgetting the inner derivative g'(x) when applying the chain rule.",
        checkQuestion: "If f'(c) = 0 and f''(c) < 0, is x = c a maximum or minimum?",
      },
      questions: [
        {
          id: "math-diff-q1",
          topicId: "math-diff",
          tier: "application",
          source: "official-syllabus",
          prompt: "What is the derivative of f(x) = sin(2x)?",
          options: ["cos(2x)", "2cos(2x)", "-2cos(2x)", "2sin(2x)"],
          correctIndex: 1,
          hint: "Apply the chain rule: derivative of sin(u) is cos(u)·u'.",
          explanation: "Outer derivative is cos(2x), inner derivative of 2x is 2, giving 2cos(2x).",
          misconceptionNote: "Always multiply by the derivative of the inside expression (2x).",
        },
        {
          id: "math-diff-q2",
          topicId: "math-diff",
          tier: "synthesis",
          source: "ai-generated",
          prompt: "For f(x) = x³ - 3x, where does f have a local minimum?",
          options: ["x = -1", "x = 0", "x = 1", "x = 3"],
          correctIndex: 2,
          hint: "Set f'(x) = 3x² - 3 = 0, then check f''(x) = 6x.",
          explanation: "Critical points are x = ±1. At x = 1, f''(1) = 6 > 0 (concave up → local minimum).",
          misconceptionNote: "x = -1 has f''(-1) = -6 < 0, which is a local maximum, not a minimum.",
        },
      ],
      flashcards: [
        {
          id: "fc-math-3",
          topicId: "math-diff",
          front: "Chain Rule",
          back: "d/dx [f(g(x))] = f'(g(x)) · g'(x)",
          tag: "Derivatives",
        },
      ],
    },
    {
      id: "math-int",
      chapterId: "math-ch-2",
      title: "Integral Calculus & Accumulation",
      summary: "Antiderivatives, Fundamental Theorem of Calculus, u-substitution, and area.",
      estimatedMinutes: 35,
      prerequisites: ["math-diff"],
      objectives: [
        "Connect accumulation (area under a rate curve) with antiderivatives.",
        "Evaluate definite integrals using the Fundamental Theorem of Calculus.",
        "Use u-substitution to reverse the chain rule.",
      ],
      examTags: ["AP Calculus BC", "Engineering Math"],
      lesson: {
        intuition:
          "If differentiation slices a curve into instantaneous rates, integration adds infinitely thin slices back together to recover total accumulated change.",
        coreConcepts: [
          "Fundamental Theorem: ∫[a to b] f(x) dx = F(b) - F(a) where F'(x) = f(x).",
          "Always include + C for indefinite integrals because constants differentiate to 0.",
          "u-substitution reverses the chain rule by replacing g(x) with u and g'(x)dx with du.",
        ],
        workedExample: {
          problem: "Evaluate ∫[0 to 2] (3x² + 1) dx.",
          steps: [
            "Find antiderivative F(x) = x³ + x.",
            "Evaluate F(2) = 2³ + 2 = 10.",
            "Evaluate F(0) = 0, so F(2) - F(0) = 10.",
          ],
          answer: "10",
        },
        realWorldLink:
          "Computing total distance traveled from velocity data, energy consumed over time, and probabilities under density curves.",
        commonMistake:
          "Forgetting to change the integration limits (or substitute back to x) during definite u-substitution.",
        checkQuestion: "Why do integration and differentiation undo each other?",
      },
      questions: [
        {
          id: "math-int-q1",
          topicId: "math-int",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "Evaluate ∫[1 to 3] 2x dx.",
          options: ["4", "6", "8", "9"],
          correctIndex: 2,
          hint: "The antiderivative of 2x is x².",
          explanation: "x² evaluated from 1 to 3 is 3² - 1² = 9 - 1 = 8.",
          misconceptionNote: "Evaluate at upper limit minus lower limit, not upper minus zero.",
        },
      ],
      flashcards: [
        {
          id: "fc-math-4",
          topicId: "math-int",
          front: "Fundamental Theorem of Calculus (Part 2)",
          back: "∫[a to b] f(x) dx = F(b) - F(a), where F'(x) = f(x).",
          tag: "Integrals",
        },
      ],
    },
    {
      id: "math-la",
      chapterId: "math-ch-3",
      title: "Linear Algebra: Vectors, Matrices & Eigenvalues",
      summary: "Vector geometry, linear transformations, determinants, and eigen-decomposition.",
      estimatedMinutes: 35,
      prerequisites: ["math-alg"],
      objectives: [
        "Interpret matrices as geometric linear transformations.",
        "Compute dot products, determinants, and matrix inverses.",
        "Understand eigenvectors as directions preserved under transformation.",
      ],
      examTags: ["GATE Math", "ML Foundations"],
      lesson: {
        intuition:
          "A matrix is not just a grid of numbers—it is a machine that stretches, rotates, or shears space. Eigenvectors are the special axes that only stretch without rotating.",
        coreConcepts: [
          "Dot product u·v = |u||v|cos(θ); u·v = 0 means vectors are orthogonal.",
          "det(A) = 0 implies the matrix squashes space to lower dimension and has no inverse.",
          "A·v = λ·v defines eigenvector v with eigenvalue λ.",
        ],
        workedExample: {
          problem: "Find the determinant of A = [[4, 2], [1, 3]].",
          steps: [
            "For [[a, b], [c, d]], det(A) = ad - bc.",
            "Compute (4)(3) - (2)(1) = 12 - 2 = 10.",
          ],
          answer: "10 (invertible because det ≠ 0)",
        },
        realWorldLink:
          "3D graphics rendering, Principal Component Analysis (PCA), and transformer attention layers in AI.",
        commonMistake:
          "Assuming matrix multiplication commutes: in general, A·B ≠ B·A.",
        checkQuestion: "What does det(A) = 0 tell you about solving Ax = b?",
      },
      questions: [
        {
          id: "math-la-q1",
          topicId: "math-la",
          tier: "application",
          source: "ai-generated",
          prompt: "Which vector is orthogonal to u = (3, -6)?",
          options: ["(2, 1)", "(1, 2)", "(-2, 1)", "(3, 6)"],
          correctIndex: 0,
          hint: "Two vectors are orthogonal when their dot product equals 0.",
          explanation: "(3)(2) + (-6)(1) = 6 - 6 = 0.",
          misconceptionNote: "Check both signs in u₁v₁ + u₂v₂ = 0.",
        },
      ],
      flashcards: [
        {
          id: "fc-math-5",
          topicId: "math-la",
          front: "Eigenvalue Equation",
          back: "Av = λv (non-zero vector v keeps its direction under matrix A, scaled by λ).",
          tag: "Linear Algebra",
        },
      ],
    },
    {
      id: "math-prob",
      chapterId: "math-ch-3",
      title: "Probability & Bayes' Theorem",
      summary: "Conditional probability, Bayes updates, random variables, and expectation.",
      estimatedMinutes: 30,
      prerequisites: ["math-int"],
      objectives: [
        "Compute conditional probabilities and avoid base-rate fallacy.",
        "Apply Bayes' Theorem to update beliefs with new evidence.",
        "Calculate expected value and variance.",
      ],
      examTags: ["Data Science", "GATE Math", "SAT"],
      lesson: {
        intuition:
          "Probability quantifies uncertainty rigorously. Bayes' Theorem is the mathematical rule for updating what you believe after observing new evidence.",
        coreConcepts: [
          "P(A | B) = P(A ∩ B) / P(B).",
          "Bayes' Theorem: P(H | E) = [P(E | H) · P(H)] / P(E).",
          "Linearity of expectation: E[X + Y] = E[X] + E[Y], even when X and Y are dependent.",
        ],
        workedExample: {
          problem: "If 1% of emails are phishing, a filter catches 90% of phishing, and flags 5% of legitimate emails, what is P(phishing | flagged)?",
          steps: [
            "P(flagged) = (0.90)(0.01) + (0.05)(0.99) = 0.009 + 0.0495 = 0.0585.",
            "P(phishing | flagged) = 0.009 / 0.0585 ≈ 0.1538.",
          ],
          answer: "≈ 15.4% (base rate matters!)",
        },
        realWorldLink:
          "Medical diagnostics, spam filtering, A/B testing, and Bayesian inference in AI.",
        commonMistake:
          "Confusing P(A | B) with P(B | A) — known as the prosecutor's or inverse fallacy.",
        checkQuestion: "Why can a 90%-accurate test still yield many false positives for a rare event?",
      },
      questions: [
        {
          id: "math-prob-q1",
          topicId: "math-prob",
          tier: "synthesis",
          source: "official-syllabus",
          prompt: "Two fair 6-sided dice are rolled. What is P(sum = 7 | first die is 4)?",
          options: ["1/36", "1/6", "1/12", "7/36"],
          correctIndex: 1,
          hint: "Given the first die is 4, only the second die determines whether the sum is 7.",
          explanation: "If the first die is 4, the second die must be 3, which happens with probability 1/6.",
          misconceptionNote: "Conditioning restricts the sample space from 36 outcomes down to 6.",
        },
      ],
      flashcards: [
        {
          id: "fc-math-6",
          topicId: "math-prob",
          front: "Bayes' Theorem",
          back: "P(A|B) = P(B|A) · P(A) / P(B)",
          tag: "Probability",
        },
      ],
    },
    {
      id: "math-mvt",
      chapterId: "math-ch-4",
      title: "Rolle's Theorem, Lagrange's MVT & Taylor Series",
      summary: "Mean value theorems, physical/geometric meaning, inequalities, capacitor MVT bounds & 3rd-degree Taylor polynomials.",
      estimatedMinutes: 30,
      prerequisites: ["math-diff"],
      objectives: [
        "Verify continuity on [a,b], differentiability on (a,b), and endpoint equality f(a)=f(b) for Rolle's Theorem.",
        "Apply Lagrange's MVT f'(c) = (f(b)-f(a))/(b-a) to highway speed enforcement, capacitor rise-time bounds, and beam deflection.",
        "Construct Taylor polynomials T_3(x) centered at launchpad (a=0) and waypoint (a=1) to approximate smooth functions.",
      ],
      examTags: ["MTF101B Rolle's & LMVT", "Taylor Series"],
      lesson: {
        intuition:
          "Rolle's Theorem says any smooth trajectory returning to its start value must flatten out momentarily (velocity = 0), while Lagrange's MVT tilts that chord—proving instantaneous velocity matches average velocity at least once.",
        coreConcepts: [
          "Rolle's Theorem: If f is continuous on [a,b], differentiable on (a,b), and f(a)=f(b), then f'(c)=0 for some c in (a,b).",
          "Lagrange's MVT (LMVT): f'(c) = [f(b) - f(a)] / (b - a); tangent at c is parallel to chord AB (e.g. average speed 90 km/h across 180 km in 2 hr implies 90 km/h instantaneous speed > 70 km/h limit).",
          "Failure Cases & Physical Bounds: f(x) = tan x on [0, pi] fails continuity at pi/2; f(x) = (x-2)^(2/3) on [1,3] fails differentiability at x=2.",
        ],
        workedExample: {
          problem: "Verify Rolle's Theorem for reactor temperature T(t) = 50 + 12t - 1.5t^2 on t in [0, 8] and find critical time c.",
          steps: [
            "T(t) is a polynomial -> continuous on [0,8] and differentiable on (0,8).",
            "T(0) = 50 C and T(8) = 50 + 96 - 96 = 50 C -> endpoints equal.",
            "Set T'(c) = 12 - 3c = 0 -> c = 4 min (in (0,8)), with T_max(4) = 74 C.",
          ],
          answer: "All 3 conditions hold; c = 4 minutes (T_max = 74 deg C).",
        },
        realWorldLink: "From MTF101B Notes & Assignment: exothermic reactor peaks, capacitor surge current bounds i = C dv/dt, and UAV Taylor path approximations.",
        commonMistake: "Forgetting to check differentiability at every interior point (e.g. cusp x=2 in (x-2)^(2/3)) just because f(a) = f(b).",
        checkQuestion: "If f(-7) = -3 and f'(x) <= 2 everywhere on [-7, 0], what is the largest possible value of f(0)?",
      },
      questions: [
        {
          id: "math-mvt-q1",
          topicId: "math-mvt",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "Which hypothesis of Rolle's Theorem fails for f(x) = (x - 2)^(2/3) on [1, 3]?",
          options: [
            "Continuity on [1, 3]",
            "Equal endpoint values f(1) = f(3)",
            "Differentiability on (1, 3) at x = 2",
            "Boundedness on [1, 3]",
          ],
          correctIndex: 2,
          hint: "Compute f'(x) near x = 2.",
          explanation: "f'(x) = 2 / [3*(x-2)^(1/3)] blows up at x = 2 inside (1, 3), violating differentiability.",
          misconceptionNote: "Even though f(1)=f(3)=1 and f is continuous everywhere, the vertical cusp breaks Rolle's Theorem.",
        },
      ],
      flashcards: [
        { id: "fc-math-7", topicId: "math-mvt", front: "LMVT Slope Guarantee", back: "There exists c in (a,b) where f'(c) = [f(b) - f(a)] / (b - a).", tag: "MTF101B" },
      ],
    },
    {
      id: "math-partial",
      chapterId: "math-ch-4",
      title: "Partial Derivatives, Clairaut's Theorem & Tangent Planes",
      summary: "First/second partial derivatives, mixed-partial symmetry u_xy = u_yx, Laplace harmonic equations & surface tangent planes.",
      estimatedMinutes: 30,
      prerequisites: ["math-diff"],
      objectives: [
        "Compute partial derivatives f_x, f_y, f_xx, f_yy, f_xy and multivariable chain rule rates dz/dt.",
        "Verify Clairaut's Theorem (f_xy = f_yx) and test harmonic functions via Laplace's equation f_xx + f_yy = 0.",
        "Determine tangent plane equations z - z0 = f_x(x0,y0)(x - x0) + f_y(x0,y0)(y - y0).",
      ],
      examTags: ["MTF101B Tutorial 4", "MQP Partial Derivatives"],
      lesson: {
        intuition:
          "When output depends on multiple inputs like surface coordinates (x, y) or laptops/tablets cost C(x,y), partial derivatives hold all other axes frozen while zooming into a flat local Tangent Plane.",
        coreConcepts: [
          "Clairaut's Theorem: If mixed second partials f_xy and f_yx are continuous near a point, then differentiation order does not matter: f_xy = f_yx.",
          "Harmonic Functions (Laplace's Equation): f(x,y) is harmonic iff f_xx + f_yy = 0 everywhere (e.g., e^x cos y and ln sqrt(x^2 + y^2)).",
          "Tangent Plane & Chain Rule: Tangent plane at (x0,y0,z0) is z = z0 + f_x(x-x0) + f_y(y-y0); Total cost rate dC/dt = (dC/dx)(dx/dt) + (dC/dy)(dy/dt).",
        ],
        workedExample: {
          problem: "Find the equation of the tangent plane to z = 2x^2 + y^2 at the point (1, 1, 3) from MTF101B Tutorial 4.",
          steps: [
            "Compute partial derivatives: f_x = 4x, f_y = 2y.",
            "Evaluate at (1, 1): f_x(1,1) = 4, f_y(1,1) = 2.",
            "Apply tangent plane formula: z - 3 = 4(x - 1) + 2(y - 1) -> z = 4x + 2y - 3.",
          ],
          answer: "z = 4x + 2y - 3.",
        },
        realWorldLink: "Powers steady-state heat conduction (Laplace equation), 3D surface normals, and multivariable cost sensitivity.",
        commonMistake: "Applying the harmonic check f_xx + f_yy = 0 only at (0,0) instead of checking whether it vanishes identically for all (x, y).",
        checkQuestion: "Is f(x, y) = x^2 + y^2 a harmonic function? Why or why not?",
      },
      questions: [
        {
          id: "math-part-q1",
          topicId: "math-partial",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "Which function satisfies Laplace's equation f_xx + f_yy = 0 everywhere in R^2?",
          options: ["f(x, y) = x^2 + y^2", "f(x, y) = x^2 - y^3", "f(x, y) = e^x * cos(y)", "f(x, y) = x^2 * y^2"],
          correctIndex: 2,
          hint: "Compute second partials with respect to x and y and sum them.",
          explanation: "For f(x,y) = e^x cos y, f_xx = e^x cos y and f_yy = -e^x cos y, so f_xx + f_yy = 0 identically (MTF101B Tutorial 4 Q3).",
          misconceptionNote: "x^2 + y^2 gives f_xx + f_yy = 2 + 2 = 4 != 0.",
        },
      ],
      flashcards: [
        { id: "fc-math-8", topicId: "math-partial", front: "Tangent Plane at (x0, y0, z0)", back: "z - z0 = f_x(x0,y0)*(x - x0) + f_y(x0,y0)*(y - y0)", tag: "MTF101B" },
      ],
    },
    {
      id: "math-improper",
      chapterId: "math-ch-4",
      title: "Improper Integrals, Beta-Gamma & Lagrange Multipliers",
      summary: "Type I/II improper integrals, Beta-Gamma identities B(m,n), constrained optimization (grad f = lambda grad g) & Gauss Elimination.",
      estimatedMinutes: 30,
      prerequisites: ["math-int", "math-la"],
      objectives: [
        "Evaluate convergent/divergent improper integrals with infinite limits or vertical asymptotes.",
        "Convert dimensionless engineering integrals using B(m,n) = Gamma(m)Gamma(n)/Gamma(m+n) and Gamma(1/2) = sqrt(pi).",
        "Solve constrained optimization (Shannon-Hartley channel power allocation via Lagrange multipliers) and Leontief input-output equilibrium via Gauss Elimination.",
      ],
      examTags: ["MTF101B MQP & Assignment", "Beta-Gamma & Lagrange"],
      lesson: {
        intuition:
          "Beta & Gamma functions compress tricky definite integrals over [0,1] or [0, inf) into clean factorial arithmetic, while Lagrange multipliers balance marginal gain per unit budget at exact optimality.",
        coreConcepts: [
          "Gamma & Beta Functions: Gamma(n) = (n-1)*Gamma(n-1), Gamma(1/2) = sqrt(pi); Beta integral B(m,n) = integral_0^1 x^(m-1)(1-x)^(n-1) dx = Gamma(m)*Gamma(n)/Gamma(m+n).",
          "Lagrange Multipliers: To maximize f(P1, P2) subject to g(P1, P2) = c, solve grad f = lambda * grad g together with constraint g = c (lambda measures shadow benefit per extra Watt of budget).",
          "Equilibrium Systems (Gauss Elimination): Column-stochastic exchange matrices produce homogeneous system (I - A)p = 0 with free parameter family fixed once one sector price is specified.",
        ],
        workedExample: {
          problem: "Set up the substitution to evaluate integral_0^1 x^2 (1 - x^2)^(3/2) dx using the Beta function (MTF101B Assignment 1.2).",
          steps: [
            "Substitute u = x^2 -> du = 2x dx, x = u^(1/2), dx = du / (2 u^(1/2)).",
            "Integrand transforms to (1/2) integral_0^1 u^(3/2 - 1) (1 - u)^(5/2 - 1) du = (1/2) B(3/2, 5/2).",
            "Evaluate via Gamma: (1/2) * [Gamma(3/2)*Gamma(5/2)] / Gamma(4) = (1/2) * [(1/2 sqrt(pi)) * (3/4 sqrt(pi))] / 6 = pi / 32.",
          ],
          answer: "pi / 32.",
        },
        realWorldLink: "Powers wireless channel power water-filling (Shannon-Hartley), porous heat transfer, and Leontief economic equilibrium.",
        commonMistake: "Forgetting dx = du / (2 sqrt(u)) when substituting u = x^2 inside a Beta integral.",
        checkQuestion: "What is the numerical value of Gamma(5/2)?",
      },
      questions: [
        {
          id: "math-imp-q1",
          topicId: "math-improper",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "What is the exact value of Gamma(1/2) in improper integral evaluations?",
          options: ["pi", "sqrt(pi)", "pi / 2", "1 / sqrt(2)"],
          correctIndex: 1,
          hint: "Related directly to the Gaussian integral over (-inf, inf).",
          explanation: "Gamma(1/2) equals sqrt(pi), and Gamma(n+1) = n*Gamma(n) extends half-integers.",
          misconceptionNote: "Do not confuse Gamma(1/2) = sqrt(pi) with Beta(1/2, 1/2) = pi.",
        },
      ],
      flashcards: [
        { id: "fc-math-9", topicId: "math-improper", front: "Beta in terms of Gamma", back: "B(m, n) = Gamma(m) * Gamma(n) / Gamma(m + n)", tag: "MTF101B" },
      ],
    },
  ],
};

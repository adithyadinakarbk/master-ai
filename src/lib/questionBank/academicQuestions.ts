import type { AssessmentQuestion, QuestionTier, TopicNode } from "../types.ts";
import { buildChoiceQuestion, numericDistractors, TIER_PLAN } from "./helpers.ts";

interface ConceptFactMCQ {
  prompt: string;
  correct: string;
  distractors: [string, string, string];
  hint: string;
  explanation: string;
  misconception?: string;
}

type DomainParamGen = (
  tier: QuestionTier,
  seq: number,
  id: string,
  topicId: string
) => AssessmentQuestion;

/**
 * Curated domain concept seeds mapped by subject keyword / academic topic prefix
 * covering ALL Class 6–12, UG, PG, and Ph.D subjects in ACADEMIC_BANDS.
 */
const ACADEMIC_DOMAIN_MCQS: Record<string, ConceptFactMCQ[]> = {
  "ug-ece": [
    {
      prompt: "When is a continuous-time LTI system BIBO stable under the Routh-Hurwitz criterion?",
      correct: "When every entry in the first column of the Routh array has the same positive sign",
      distractors: [
        "When at least one pole sits on the imaginary jω-axis",
        "When every coefficient of the numerator polynomial vanishes",
        "When the phase margin is negative at gain crossover",
      ],
      hint: "Sign changes in column 1 count right-half-plane roots.",
      explanation: "Zero sign changes in the first column prove all characteristic roots satisfy Re(s) < 0.",
    },
    {
      prompt: "What is the asymptotic time complexity of computing an N-point DFT using Radix-2 FFT?",
      correct: "O(N log₂ N)",
      distractors: ["O(N²)", "O(N³)", "O(log N)"],
      hint: "Divide-and-conquer butterfly decomposition halves transforms log₂ N levels.",
      explanation: "Direct DFT takes O(N²), whereas Radix-2 Cooley-Tukey FFT computes the exact same spectrum in O(N log₂ N).",
    },
    {
      prompt: "What condition guarantees BIBO stability for a causal discrete-time LTI transfer function H(z)?",
      correct: "All poles of H(z) lie strictly inside the unit circle (|z_p| < 1)",
      distractors: [
        "All zeros of H(z) lie outside |z| > 2",
        "All poles lie strictly on |z| = 1",
        "Im(z_p) = 0 for every pole",
      ],
      hint: "In the Z-plane, unit circle |z|=1 replaces the s-plane imaginary axis.",
      explanation: "Impulse response h[n] decays exponentially iff every causal pole satisfies |z_p| < 1.",
    },
    {
      prompt: "In an ideal inverting Op-Amp with input resistor R_in and feedback resistor R_f, closed-loop voltage gain is:",
      correct: "-R_f / R_in",
      distractors: ["1 + R_f / R_in", "R_in / R_f", "-(R_f + R_in)"],
      hint: "Apply KCL at the virtual-ground inverting terminal (v₋ ≈ 0 V).",
      explanation: "Current v_in / R_in flows through R_f yielding v_out = -(R_f / R_in) v_in.",
    },
    {
      prompt: "In a balanced three-phase Star (Y) connection, line voltage V_L and phase voltage V_ph satisfy:",
      correct: "V_L = √3 V_ph and I_L = I_ph",
      distractors: [
        "V_L = V_ph and I_L = √3 I_ph",
        "V_L = 3 V_ph and I_L = I_ph / 3",
        "V_L = V_ph / √3 and I_L = I_ph",
      ],
      hint: "Star neutral splits phase legs while line current flows unbranched.",
      explanation: "Star (Y) boosts line voltage by √3 over phase while keeping line and phase currents identical.",
    },
    {
      prompt: "What is Priority Inversion in a preemptive RTOS, and which protocol fixes it?",
      correct: "A high-priority task waits on a mutex held by a low-priority task; resolved by Priority Inheritance Protocol",
      distractors: [
        "Interrupts run slower than idle threads; resolved by disabling all timers",
        "Cache misses double clock frequency; resolved by busy polling",
        "Stack frames allocate on heap; resolved by round-robin slicing",
      ],
      hint: "Temporarily elevate the lock holder to the blocked high-priority task's priority.",
      explanation: "Priority Inheritance prevents medium-priority tasks from starving the low-priority lock owner indefinitely.",
    },
  ],
  "ug-civil-aero": [
    {
      prompt: "What is the maximum bending moment of a simply supported beam of span L carrying central point load W?",
      correct: "W·L / 4 (occurring at midspan)",
      distractors: ["W·L² / 8", "W·L / 2", "W·L / 12"],
      hint: "Support reaction is W/2 acting over half-span L/2.",
      explanation: "M_max = R_A × (L/2) = (W/2)(L/2) = W·L/4.",
    },
    {
      prompt: "In compressible nozzle aerodynamics, where does flow reach sonic speed (Mach 1) for isentropic supersonic expansion?",
      correct: "At the minimum cross-sectional area (throat) of a converging-diverging de Laval nozzle",
      distractors: [
        "At the widest inlet plane before contraction",
        "Only outside the nozzle exit lip",
        "Only when stagnation pressure equals ambient vacuum",
      ],
      hint: "The Area-Velocity relation dA/A = (M² - 1)(du/u) requires dA = 0 when M = 1.",
      explanation: "Beyond the sonic throat (M = 1), area divergence accelerates supersonic flow further.",
    },
    {
      prompt: "Which rocket equation governs ideal velocity change Δv in vacuum?",
      correct: "Δv = I_sp · g₀ · ln(m₀ / m_f) (Tsiolkovsky Rocket Equation)",
      distractors: [
        "Δv = ½ · m₀ · I_sp²",
        "Δv = g₀ · (m₀ - m_f) / I_sp",
        "Δv = I_sp · √(m₀ / m_f)",
      ],
      hint: "Logarithm of wet-to-dry mass ratio captures propellant exhaustion.",
      explanation: "Integrating momentum conservation over variable mass yields Δv = v_e ln(m₀ / m_f) with v_e = I_sp · g₀.",
    },
    {
      prompt: "In Terzaghi's ultimate bearing capacity equation q_u = cN_c + γD_f N_q + 0.5γB N_γ, which term increases directly with foundation depth D_f?",
      correct: "Surcharge overburden term γ · D_f · N_q",
      distractors: ["Cohesion term c · N_c", "Zero-width term", "Only water table buoyancy above GL"],
      hint: "Overburden pressure at base level equals γ · D_f.",
      explanation: "Embedding the footing deeper increases confining overburden stress γD_f.",
    },
  ],
  "mt-ai-ml": [
    {
      prompt: "Why does Scaled Dot-Product Attention divide QKᵀ by √d_k before applying softmax?",
      correct: "To keep dot-product variance near 1 so softmax does not saturate into tiny gradients as d_k grows",
      distractors: [
        "To sort attention weights alphabetically",
        "To eliminate residual skip connections in Transformers",
        "To double sequence memory allocation on HBM",
      ],
      hint: "Sum of d_k unit-variance products has variance d_k and standard deviation √d_k.",
      explanation: "Dividing by √d_k normalizes pre-softmax logits back to unit variance.",
    },
    {
      prompt: "How does LoRA (Low-Rank Adaptation) fine-tune billion-parameter Transformers efficiently?",
      correct: "Freezes base weight W₀ and injects trainable rank-r matrices ΔW = B·A (r ≪ min(d, k))",
      distractors: [
        "Deletes all attention heads except the first layer",
        "Trains only bias vectors with batch size 1",
        "Replaces matrix multiplication with bubble sort",
      ],
      hint: "Parameter count drops from d×k to r×(d+k).",
      explanation: "LoRA restricts weight updates to a low-rank subspace while merging seamlessly into W₀ + BA at inference.",
    },
    {
      prompt: "What makes FlashAttention significantly faster on modern GPUs without approximation?",
      correct: "Tiles Q, K, V into fast on-chip SRAM with online softmax rescaling, avoiding quadratic N×N HBM writes",
      distractors: [
        "Drops 90% of tokens randomly at inference",
        "Replaces softmax with ReLU activation",
        "Runs CPU single-threaded loops instead of CUDA",
      ],
      hint: "Memory bandwidth (HBM I/O), not FLOPs, bottlenecks standard attention.",
      explanation: "IO-aware tiling computes exact attention in O(N) HBM memory overhead.",
    },
    {
      prompt: "How does DPO (Direct Preference Optimization) simplify RLHF alignment over PPO?",
      correct: "Optimizes preference log-odds directly in closed form without training a separate reward model or RL critic",
      distractors: [
        "Uses zero preference pairs and trains solely on random tokens",
        "Requires 10 parallel Monte Carlo rollouts per gradient step",
        "Removes KL divergence regularization completely",
      ],
      hint: "Re-parameterizes the optimal policy reward analytically.",
      explanation: "DPO reduces RLHF to stable binary cross-entropy over chosen vs rejected completions.",
    },
  ],
  "mt-dist": [
    {
      prompt: "How do Vector Clocks improve upon scalar Lamport Timestamps?",
      correct: "Vector clocks detect both causal order (A → B ⇔ V(A) < V(B)) AND true concurrency",
      distractors: [
        "Vector clocks eliminate network packet headers entirely",
        "Lamport timestamps already decide concurrency identically",
        "Vector clocks require atomic GPS hardware on every node",
      ],
      hint: "Lamport clocks give one-way implication (A → B ⇒ L(A) < L(B)), not equivalence.",
      explanation: "Comparing per-process counters accurately separates causal precedence from concurrent events.",
    },
    {
      prompt: "In Raft consensus, why can a candidate only win an election if its log is at least as up-to-date as a majority quorum?",
      correct: "Ensures Leader Completeness: any previously committed entry is guaranteed to exist on the new leader",
      distractors: [
        "Reduces network messages to 0 during splits",
        "Forces followers to erase committed logs upon timeout",
        "Bypasses disk fsync completely",
      ],
      hint: "Any two majority quorums share at least one overlapping voter.",
      explanation: "Quorum intersection plus up-to-date log comparison prevents electing a leader missing committed entries.",
    },
    {
      prompt: "According to the PACELC theorem, what trade-off governs normal operation when there is NO partition (E)?",
      correct: "Latency vs Consistency (L vs C)",
      distractors: ["Bandwidth vs Power", "Disk vs GPU RAM", "SQL vs XML syntax"],
      hint: "During normal operation (Else), synchronous replication waits add latency.",
      explanation: "PACELC generalizes CAP: if Partitioned choose A vs C; Else choose Latency vs Consistency.",
    },
  ],
  "pg-cybersec": [
    {
      prompt: "Which security guarantee does ephemeral (EC)DHE key exchange add to TLS 1.3 over static RSA key transport?",
      correct: "Perfect Forward Secrecy (compromise of long-term server key cannot decrypt past recorded sessions)",
      distractors: [
        "Disables certificate verification",
        "Forces 56-bit DES block ciphers",
        "Exposes session keys in HTTP GET URLs",
      ],
      hint: "Session keys are derived per handshake and discarded afterward.",
      explanation: "TLS 1.3 mandates ephemeral (EC)DHE + AEAD ciphers like AES-GCM for forward secrecy and integrity.",
    },
    {
      prompt: "Why does AES-GCM outperform unauthenticated AES-CBC against padding-oracle & ciphertext tampering attacks?",
      correct: "GCM is an AEAD mode providing both confidentiality and a GMAC authentication tag over ciphertext + AAD",
      distractors: [
        "GCM reuses the same nonce safely for billions of messages",
        "CBC already verifies integrity automatically via IV",
        "GCM avoids symmetric keys altogether",
      ],
      hint: "AEAD = Authenticated Encryption with Associated Data.",
      explanation: "Tampered ciphertexts fail tag verification immediately before decryption completes.",
    },
    {
      prompt: "Which browser response header prevents an attacker from framing your app in a hidden clickjacking iframe?",
      correct: "X-Frame-Options: DENY (paired with CSP frame-ancestors 'none')",
      distractors: ["Access-Control-Allow-Origin: *", "X-Powered-By: Express", "Cache-Control: public"],
      hint: "Control embedding ancestors explicitly.",
      explanation: "Setting frame-ancestors 'none' and X-Frame-Options DENY blocks cross-site clickjacking.",
    },
  ],
  "mt-opt": [
    {
      prompt: "Which four KKT conditions are necessary for optimality of min f(x) subject to g_i(x) ≤ 0 under regularity?",
      correct: "Stationarity, Primal Feasibility, Dual Feasibility (λ_i ≥ 0), and Complementary Slackness (λ_i g_i(x*) = 0)",
      distractors: [
        "Zero Hessian determinant everywhere with negative dual multipliers",
        "Gradient equal to 1 and λ_i < 0 for active constraints",
        "Ignoring equality constraints completely",
      ],
      hint: "Active inequality constraints carry λ_i ≥ 0 while inactive ones satisfy λ_i = 0.",
      explanation: "Complementary slackness ties active constraints directly to dual multiplier activation.",
    },
    {
      prompt: "In Kalman Filtering, what happens to the Kalman Gain K_k when measurement noise covariance R shrinks toward 0?",
      correct: "K_k increases, trusting fresh sensor measurements much more heavily than the prior state prediction",
      distractors: [
        "K_k drops to 0, ignoring sensors completely",
        "State covariance grows to infinity",
        "Prediction equations invert R before H",
      ],
      hint: "Inspect K_k = P Hᵀ (H P Hᵀ + R)⁻¹ as R → 0.",
      explanation: "Clean, low-noise sensors (small R) yield high Kalman gain for rapid measurement updates.",
    },
    {
      prompt: "How does AdamW improve generalization over standard coupled L2 Adam?",
      correct: "Decouples weight decay directly from adaptive gradient variance scaling",
      distractors: [
        "Replaces momentum with random noise",
        "Sets learning rate to infinity on layer norms",
        "Eliminates backpropagation through biases",
      ],
      hint: "In vanilla Adam, L2 penalty gets divided by √v_t unevenly across parameters.",
      explanation: "Decoupled decay applies uniform shrinkage independent of gradient scale.",
    },
  ],
  "mt-vlsi-fea": [
    {
      prompt: "In Static Timing Analysis, how is Setup Slack calculated for a register-to-register path?",
      correct: "Required Time (T_clk + T_skew - T_setup) minus Arrival Time (T_clk2q + T_logic)",
      distractors: [
        "T_hold + T_clk2q - T_clk",
        "T_clk × T_logic / T_setup",
        "T_skew - T_clk - T_hold",
      ],
      hint: "Positive slack means data arrives safely before the next capture clock edge minus setup window.",
      explanation: "Setup Slack ≥ 0 prevents setup violations; negative slack requires pipelining, upsizing, or lowering clock frequency.",
    },
    {
      prompt: "What does the Weak Form in Galerkin Finite Element Analysis accomplish over strong PDE form?",
      correct: "Integrates against test functions and reduces required derivative continuity via integration by parts, embedding natural Neumann BCs",
      distractors: [
        "Replaces boundary conditions with random guesses",
        "Forces 4th-order polynomial continuity across every node",
        "Eliminates stiffness matrix assembly",
      ],
      hint: "Reduces derivative order from 2nd to symmetric 1st derivatives.",
      explanation: "Weak formulation permits piecewise linear C⁰ shape functions and symmetric positive-definite stiffness matrices.",
    },
  ],
  "pg-mba-quant": [
    {
      prompt: "In the Black-Scholes European option pricing model, what does Option Vega (ν = ∂V/∂σ) measure?",
      correct: "Sensitivity of option price to a change in implied volatility σ of the underlying asset",
      distractors: [
        "Sensitivity to risk-free interest rate r",
        "Quadratic convexity with respect to spot price S",
        "Daily time decay alone (Theta)",
      ],
      hint: "Think 'V' for Volatility sensitivity.",
      explanation: "Higher volatility raises optionality value (positive Vega for both long calls and long puts).",
    },
    {
      prompt: "According to Markowitz Modern Portfolio Theory, diversification lowers portfolio variance σ_p² best when asset correlations ρ are:",
      correct: "Low or negative (ρ < 1)",
      distractors: ["Strictly equal to +1.0", "Undefined", "Greater than +2.0"],
      hint: "Look at w₁w₂σ₁σ₂ρ₁₂ inside portfolio variance.",
      explanation: "Less-than-perfect positive correlation offsets idiosyncratic swings across holdings.",
    },
  ],
  "pg-msc-phys-bio": [
    {
      prompt: "What does the Kohn-Sham theorem in Density Functional Theory (DFT) enable computationally?",
      correct: "Maps an intractable N-electron interacting system onto an exact auxiliary system of non-interacting electrons with identical electron density ρ(r)",
      distractors: [
        "Solves only 1D ideal gases with zero electrons",
        "Assumes electrons carry positive nuclear charge",
        "Ignores exchange-correlation energy entirely",
      ],
      hint: "Shifts focus from 3N-dimensional wavefunction Ψ to 3D electron density ρ(r).",
      explanation: "Kohn-Sham orbitals reduce complexity dramatically, isolating quantum many-body effects into E_xc[ρ].",
    },
    {
      prompt: "Which fundamental equation unites Quantum Mechanics and Special Relativity for spin-½ fermions like electrons?",
      correct: "The Dirac Equation: (iγᵘ∂_μ - m)ψ = 0",
      distractors: [
        "Euler's Inviscid Continuity Equation",
        "Hooke's Linear Spring Equation",
        "Laplace's Electrostatics Equation",
      ],
      hint: "First-order in both space and time via 4×4 gamma spinor matrices.",
      explanation: "Dirac's equation naturally predicts intrinsic electron spin-½, magnetic moment, and antimatter (positrons).",
    },
  ],
  "phd-math": [
    {
      prompt: "What hypotheses guarantee existence and uniqueness in the Banach Fixed-Point Theorem?",
      correct: "A contraction mapping T (d(Tx,Ty) ≤ q·d(x,y) with 0 ≤ q < 1) on a non-empty complete metric space (X, d)",
      distractors: [
        "Any non-expansive map (q = 1) on an open incomplete set",
        "Any discontinuous map on a discrete space",
        "Linearity without metric completeness",
      ],
      hint: "Completeness ensures the Cauchy sequence x_{n+1} = T(x_n) converges inside X.",
      explanation: "Contraction constant q < 1 implies Cauchy convergence; completeness delivers the unique fixed point x* = Tx*.",
    },
    {
      prompt: "In Sobolev spaces H¹(Ω) = W^{1,2}(Ω), what kind of derivatives are required for functions u ∈ H¹(Ω)?",
      correct: "Both u and its first distributional (weak) partial derivatives belong to L²(Ω)",
      distractors: [
        "Classical infinitely differentiable C^∞ smoothness everywhere",
        "Analytic Taylor series convergence on all of ℂⁿ",
        "Bounded oscillation without L² integrability",
      ],
      hint: "Weak derivatives unlock Lax-Milgram existence proofs for elliptic PDEs.",
      explanation: "Weak L² derivatives turn H¹ into a complete Hilbert space for variational PDE analysis.",
    },
  ],
  "phd-cs-theory": [
    {
      prompt: "What are the three defining properties of any Zero-Knowledge Proof system (ZKP)?",
      correct: "Completeness, Soundness, and Zero-Knowledge (indistinguishable simulator transcript)",
      distractors: [
        "Determinism, Plaintext Storage, and Brute-Force Leakage",
        "Public Witness Exposure, Quadratic Hashing, and Lossy Compression",
        "Non-termination, Replayability, and Key Reuse",
      ],
      hint: "Prove knowledge honestly without leaking any bit of the witness.",
      explanation: "Honest provers always succeed (completeness), dishonest ones fail (soundness), and verifiers learn nothing beyond truth.",
    },
    {
      prompt: "Under the Curry-Howard Correspondence, how do logical propositions and proofs map to programming languages?",
      correct: "Propositions correspond to Types, and constructive Proofs correspond to well-typed Programs (terms)",
      distractors: [
        "Types correspond to syntax errors, proofs to infinite loops",
        "Functions correspond to axioms only in untyped assembly",
        "Negation eliminates all return values in hardware",
      ],
      hint: "Dependent type checkers double as proof assistants (Lean, Coq, Agda).",
      explanation: "Inhabitation of a type A corresponds directly to constructible truth of proposition A.",
    },
  ],
  "phd-ai-causal": [
    {
      prompt: "When does Pearl's Back-Door Criterion identify the causal interventional distribution P(Y | do(X))?",
      correct: "When adjustment set Z blocks all non-causal back-door paths from X to Y and contains no descendant of X",
      distractors: [
        "Whenever Z is a collider caused by both X and Y",
        "Whenever Z is omitted regardless of confounding",
        "Only when all variables are unobserved",
      ],
      hint: "Never condition on a descendant/collider of X → ... ← Y!",
      explanation: "Valid back-door conditioning yields P(Y | do(X)) = Σ_z P(Y | X, Z=z) P(Z=z) cleanly from observational data.",
    },
    {
      prompt: "In Mechanistic Interpretability, what does the Superposition Hypothesis explain about neural representations?",
      correct: "Networks pack more features than neuron dimensions by encoding features along nearly orthogonal directions",
      distractors: [
        "Every neuron strictly represents at most one human word",
        "Weights decay to exact zero after epoch 1",
        "Attention layers drop positional embeddings",
      ],
      hint: "Johnson-Lindenstrauss allows O(exp(d)) almost-orthogonal vectors in ℝᵈ.",
      explanation: "Sparse activations let polysemantic neurons encode far more features than basis axes, motivating Sparse Autoencoders.",
    },
  ],
  "phd-physics": [
    {
      prompt: "What does Goldstone's Theorem state when a continuous global symmetry is spontaneously broken?",
      correct: "The spectrum must contain one massless spin-0 Nambu-Goldstone boson for each broken continuous symmetry generator",
      distractors: [
        "All gauge bosons stay strictly massless only in discrete Z₂ breaking",
        "Energy conservation is violated locally",
        "Partition functions diverge identically to zero",
      ],
      hint: "Flat directions around the degenerate vacuum manifold cost zero energy at long wavelengths.",
      explanation: "Continuous global symmetry breaking generates massless Goldstone modes (unless eaten via the Higgs mechanism in gauge theories).",
    },
    {
      prompt: "What physical insight does Wilsonian Renormalization Group (RG) flow capture as high-momentum modes are integrated out?",
      correct: "Tracks how effective couplings run with energy scale μ toward IR fixed points according to β-functions",
      distractors: [
        "Deletes Planck's constant from quantum amplitudes",
        "Proves irrelevant operators blow up in the deep IR",
        "Assumes spacetime is 1D at all energies",
      ],
      hint: "Separates relevant, marginal, and irrelevant operators under coarse-graining.",
      explanation: "RG universality explains why microscopically different systems share identical critical exponents near phase transitions.",
    },
  ],
  "phd-bio-comp": [
    {
      prompt: "Why do SE(3)-equivariant graph neural networks outperform vanilla MLPs on 3D protein docking & molecular force fields?",
      correct: "SE(3)-equivariance preserves physics under arbitrary 3D rotations and translations without losing directional geometry",
      distractors: [
        "They discard atomic distances completely",
        "They require protein crystals to sit strictly aligned on the x-axis",
        "They force peptide bonds to stay planar at 0°",
      ],
      hint: "Rotating a molecule rotates force vectors identically while leaving scalar binding energy invariant.",
      explanation: "Baked-in SE(3) symmetry enforces conservation laws and eliminates exponential 3D rotational data augmentation.",
    },
    {
      prompt: "In the Hodgkin-Huxley spiking neuron model, what drives the rapid depolarization upstroke of an action potential?",
      correct: "Voltage-gated Na⁺ channels opening quickly, driving membrane potential toward E_Na",
      distractors: [
        "Cl⁻ pump reversal freezing membrane voltage at 0 mV",
        "Delayed K⁺ channels closing completely",
        "Passive leakage dominating peak conductance",
      ],
      hint: "Sodium activation gating variable m opens faster than potassium activation n.",
      explanation: "Regenerative Na⁺ influx depolarizes the axon until inactivation h and delayed K⁺ efflux repolarize it.",
    },
  ],
  "phd-research-methods": [
    {
      prompt: "Why does multiple hypothesis testing across m endpoints inflate Family-Wise Error Rate, and how does Bonferroni correction control it?",
      correct: "Running m tests at α raises false-positive odds near 1-(1-α)^m; Bonferroni tests each hypothesis at stricter threshold α/m",
      distractors: [
        "Multiply α by m so nearly every random feature passes",
        "Delete outliers after peeking at p-values",
        "Drop sample size to n = 3",
      ],
      hint: "Union bound across m null tests keeps global false positive rate ≤ α.",
      explanation: "Bonferroni adjustment prevents p-hacking when evaluating multiple ablations or comparisons simultaneously.",
    },
    {
      prompt: "What defines Statistical Power (1 - β) in experimental study design?",
      correct: "The probability of correctly rejecting a false null hypothesis when a true effect exists",
      distractors: [
        "Probability of falsely rejecting a true null (Type I error α)",
        "Variance of training loss on epoch 1",
        "Number of pages in the grant bibliography",
      ],
      hint: "Larger sample size N, larger effect size, and lower noise increase power.",
      explanation: "A priori power analysis ensures adequate sample size (typically ≥ 0.80 power) before data collection begins.",
    },
  ],
  "school-core": [
    {
      prompt: "For any two positive integers a and b, what exact identity relates HCF(a, b) and LCM(a, b)?",
      correct: "HCF(a, b) × LCM(a, b) = a × b",
      distractors: [
        "HCF(a, b) + LCM(a, b) = a × b",
        "HCF(a, b) / LCM(a, b) = a + b",
        "LCM(a, b) = a + b - HCF(a, b)",
      ],
      hint: "Check with a = 12, b = 18: HCF = 6, LCM = 36 → 6 × 36 = 216 = 12 × 18.",
      explanation: "Prime factorizations split min powers (HCF) and max powers (LCM), whose product recovers a × b.",
    },
    {
      prompt: "In a Mendelian monohybrid cross between two heterozygotes (Tt × Tt), what is the expected phenotypic ratio?",
      correct: "3 Dominant (Tall) : 1 Recessive (Dwarf) — with genotypic ratio 1 TT : 2 Tt : 1 tt",
      distractors: [
        "1 Tall : 1 Dwarf",
        "9 : 3 : 3 : 1",
        "All recessive (100% tt)",
      ],
      hint: "Draw a 2×2 Punnett square with gametes T and t on both parents.",
      explanation: "Three genotypes (TT, Tt, Tt) show the dominant trait and only tt shows recessive.",
    },
    {
      prompt: "Which algebraic identity correctly expands (a - b)(a + b)?",
      correct: "a² - b²",
      distractors: ["a² + b²", "a² - 2ab + b²", "(a - b)²"],
      hint: "Cross terms +ab and -ab cancel cleanly.",
      explanation: "Difference of squares: (a - b)(a + b) = a² - b².",
    },
    {
      prompt: "According to Ohm's Law at constant temperature, how are voltage V, current I, and resistance R related?",
      correct: "V = I × R",
      distractors: ["V = I / R", "I = V × R", "R = V × I"],
      hint: "Higher resistance reduces current for a fixed battery voltage.",
      explanation: "Current I = V / R is directly proportional to potential difference V.",
    },
  ],
};

function resolveAcademicBucket(topicId: string, topicTitle: string): string {
  const combined = `${topicId} ${topicTitle}`.toLowerCase();
  if (combined.includes("bt-ece") || combined.includes("ug-ece") || /z-transform|bode|routh|cmos|op-amp|rtos|three-phase/.test(combined)) {
    return "ug-ece";
  }
  if (combined.includes("ug-civil") || /bending moment|shear force|soil|aerodynamics|propulsion|rocket/.test(combined)) {
    return "ug-civil-aero";
  }
  if (combined.includes("mt-ai") || /self-attention|lora|flashattention|kv-cache|diffusion|rlhf|dpo/.test(combined)) {
    return "mt-ai-ml";
  }
  if (combined.includes("mt-dist") || /lamport|vector clock|raft|paxos|cap|pacelc|kubernetes/.test(combined)) {
    return "mt-dist";
  }
  if (combined.includes("pg-cyber") || /zero-trust|tls 1\.3|waf|csp|owasp|aes-gcm|aslr/.test(combined)) {
    return "pg-cybersec";
  }
  if (combined.includes("mt-opt") || /kkt|lagrangian|adamw|kalman|mdp|bayesian/.test(combined)) {
    return "mt-opt";
  }
  if (combined.includes("mt-vlsi") || /timing|slack|galerkin|navier-stokes|slam|kinematics/.test(combined)) {
    return "mt-vlsi-fea";
  }
  if (combined.includes("pg-mba") || /black-scholes|markowitz|portfolio|six sigma|unit economics/.test(combined)) {
    return "pg-mba-quant";
  }
  if (combined.includes("pg-msc") || /density functional|kohn-sham|dirac|genomics|ultrafast/.test(combined)) {
    return "pg-msc-phys-bio";
  }
  if (combined.includes("phd-math") || /lebesgue|banach|hilbert|spectral|sobolev/.test(combined)) {
    return "phd-math";
  }
  if (combined.includes("phd-cs") || /cook-levin|snark|lattice|curry-howard|differential privacy/.test(combined)) {
    return "phd-cs-theory";
  }
  if (combined.includes("phd-ai") || /do-calculus|pac-bayes|interpretability|superposition|robustness/.test(combined)) {
    return "phd-ai-causal";
  }
  if (combined.includes("phd-phys") || /path integral|renormalization|gauge|goldstone|topological/.test(combined)) {
    return "phd-physics";
  }
  if (combined.includes("phd-bio") || /rna-seq|equivariant|docking|hodgkin|phylogenetics/.test(combined)) {
    return "phd-bio-comp";
  }
  if (combined.includes("phd-research") || /power analysis|systematic literature|p-hacking|grant proposal/.test(combined)) {
    return "phd-research-methods";
  }
  return "school-core";
}

const DOMAIN_PARAM_GEN: Record<string, DomainParamGen> = {
  "ug-ece": (tier, seq, id, topicId) => {
    const rIn = (seq % 5) + 1;
    const gainMag = ((seq + 1) % 6) + 2;
    const rF = rIn * gainMag;
    return buildChoiceQuestion({
      id,
      topicId,
      tier,
      rotateIndex: seq,
      prompt: `An ideal inverting Op-Amp uses R_in = ${rIn} kΩ and R_f = ${rF} kΩ. What is its closed-loop voltage gain A_v?`,
      correctAnswer: `-${gainMag}`,
      distractors: [`+${gainMag + 1}`, `-${gainMag + 2}`, `1/${gainMag}`],
      hint: "Inverting gain is A_v = -R_f / R_in.",
      explanation: `A_v = -(${rF} kΩ) / (${rIn} kΩ) = -${gainMag}.`,
      misconceptionNote: "Do not confuse inverting gain (-R_f/R_in) with non-inverting gain (1 + R_f/R_in).",
    });
  },
  "ug-civil-aero": (tier, seq, id, topicId) => {
    const load = (((seq % 6) + 2) * 4);
    const span = ((seq % 4) + 2) * 2;
    const mMax = (load * span) / 4;
    return buildChoiceQuestion({
      id,
      topicId,
      tier,
      rotateIndex: seq,
      prompt: `A simply supported beam of span L = ${span} m carries a central point load W = ${load} kN. Find M_max (kN·m).`,
      correctAnswer: `${mMax} kN·m`,
      distractors: numericDistractors(mMax, "kN·m"),
      hint: "Use M_max = W · L / 4 for a simply supported beam with central load.",
      explanation: `M_max = (${load} × ${span}) / 4 = ${mMax} kN·m.`,
      misconceptionNote: "Remember WL/4 applies to a central point load, whereas wL²/8 applies to UDL.",
    });
  },
  "mt-ai-ml": (tier, seq, id, topicId) => {
    const exponents = [4, 6, 8];
    const root = exponents[seq % exponents.length];
    const dk = root * root;
    return buildChoiceQuestion({
      id,
      topicId,
      tier,
      rotateIndex: seq,
      prompt: `In Multi-Head Attention with per-head dimension d_k = ${dk}, by what exact factor is QKᵀ scaled before softmax?`,
      correctAnswer: `1/${root} (dividing by √${dk} = ${root})`,
      distractors: [`1/${dk}`, `${root}`, `1/${root * 2}`],
      hint: "Compute √d_k.",
      explanation: `Since √${dk} = ${root}, Scaled Dot-Product Attention divides by ${root} to normalize variance to 1.`,
      misconceptionNote: "Scaling divides by √d_k, NOT d_k, because standard deviation grows as √d_k.",
    });
  },
  "mt-opt": (tier, seq, id, topicId) => {
    const rhs = ((seq % 5) + 2) * 2;
    const xStar = rhs / 2;
    const minVal = 2 * xStar * xStar;
    return buildChoiceQuestion({
      id,
      topicId,
      tier,
      rotateIndex: seq,
      prompt: `Minimize f(x, y) = x² + y² subject to x + y ≥ ${rhs}. Using symmetry & KKT conditions, what is the minimum objective value f*?`,
      correctAnswer: `${minVal} (at x* = ${xStar}, y* = ${xStar})`,
      distractors: [
        `${minVal * 2} (at x* = ${rhs}, y* = 0)`,
        `${xStar} (at x* = 1, y* = 1)`,
        `0 (unconstrained minimum)`,
      ],
      hint: "By KKT stationarity, 2x = λ = 2y on active boundary x + y = rhs.",
      explanation: `Active constraint x + y = ${rhs} with x = y gives (${xStar}, ${xStar}) and f* = ${xStar}² + ${xStar}² = ${minVal}.`,
      misconceptionNote: "The unconstrained minimum (0,0) violates x + y ≥ rhs so the inequality constraint is active.",
    });
  },
  "mt-vlsi-fea": (tier, seq, id, topicId) => {
    const tClk = 2.0 + (seq % 3) * 0.5;
    const tLogic = 1.1 + (seq % 4) * 0.15;
    const tSetup = 0.25;
    const tClk2q = 0.3;
    const slack = Number((tClk - (tClk2q + tLogic + tSetup)).toFixed(2));
    return buildChoiceQuestion({
      id,
      topicId,
      tier,
      rotateIndex: seq,
      prompt: `With clock period T_clk = ${tClk.toFixed(2)} ns, T_clk2q = 0.30 ns, combinational delay T_logic = ${tLogic.toFixed(2)} ns, and T_setup = 0.25 ns (zero skew), what is the Setup Slack?`,
      correctAnswer: `${slack.toFixed(2)} ns`,
      distractors: [
        `${(slack + 0.55).toFixed(2)} ns`,
        `${(slack - 0.45).toFixed(2)} ns`,
        `${(tClk - tLogic).toFixed(2)} ns`,
      ],
      hint: "Setup Slack = T_clk - (T_clk2q + T_logic + T_setup).",
      explanation: `Arrival = 0.30 + ${tLogic.toFixed(2)} = ${(0.3 + tLogic).toFixed(2)} ns; Required = ${tClk.toFixed(2)} - 0.25 = ${(tClk - 0.25).toFixed(2)} ns ⇒ Slack = ${slack.toFixed(2)} ns.`,
      misconceptionNote: "Never omit register clk-to-q or setup window when checking timing closure.",
    });
  },
  "school-core": (tier, seq, id, topicId) => {
    const a = ((seq % 6) + 2) * 3;
    const b = ((seq % 5) + 2) * 4;
    const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
    const hcf = gcd(a, b);
    const lcm = (a * b) / hcf;
    return buildChoiceQuestion({
      id,
      topicId,
      tier,
      rotateIndex: seq,
      prompt: `Find the exact LCM of ${a} and ${b} given HCF(${a}, ${b}) = ${hcf}.`,
      correctAnswer: `LCM = ${lcm}`,
      distractors: numericDistractors(lcm).map((s) => `LCM = ${s}`),
      hint: `Use LCM = (a × b) / HCF = (${a} × ${b}) / ${hcf}.`,
      explanation: `Since HCF × LCM = ${a} × ${b} = ${a * b}, LCM = ${a * b} / ${hcf} = ${lcm}.`,
      misconceptionNote: "HCF × LCM equals the product a × b, never the sum a + b.",
    });
  },
};

export function isAcademicLadderTopicId(topicId: string): boolean {
  return /^(c6|c78|c910|c1112|bt|ug|mt|pg|phd)-/i.test(topicId);
}

/**
 * Generates 108 unique, topic-grounded MCQs across all 4 difficulty tiers
 * for any School, UG, PG, or Ph.D subject topic.
 */
export function generateAcademicTopicQuestions(topic: TopicNode): AssessmentQuestion[] {
  const bucketKey = resolveAcademicBucket(topic.id, topic.title);
  const seedPool = ACADEMIC_DOMAIN_MCQS[bucketKey] || ACADEMIC_DOMAIN_MCQS["school-core"];
  const paramGen = DOMAIN_PARAM_GEN[bucketKey] || DOMAIN_PARAM_GEN["school-core"];

  const out: AssessmentQuestion[] = [];
  let seq = 0;

  for (const { tier, count } of TIER_PLAN) {
    for (let k = 0; k < count; k++) {
      seq += 1;
      const id = `${topic.id}-acad-${tier}-${k + 1}`;
      if (k % 3 === 1 && paramGen) {
        out.push(paramGen(tier, seq, id, topic.id));
        continue;
      }
      const base = seedPool[(seq + k) % seedPool.length];
      const conceptFocus =
        topic.lesson.coreConcepts[seq % Math.max(1, topic.lesson.coreConcepts.length)] ||
        topic.summary;
      const defaultMisconception =
        base.misconception ||
        topic.lesson.commonMistake ||
        "Check underlying definitions and boundary constraints before finalizing your answer.";
      const useTopicPrinciple = k % 4 === 0;
      if (useTopicPrinciple) {
        out.push(
          buildChoiceQuestion({
            id,
            topicId: topic.id,
            tier,
            rotateIndex: seq,
            prompt: `[${tier.toUpperCase()} • ${topic.title} #${k + 1}] Which verified statement accurately characterizes ${topic.title}?`,
            correctAnswer: conceptFocus,
            distractors: [
              base.distractors[0],
              base.distractors[1],
              `Bypass boundary checks and rely on intuition without verifying ${topic.title} assumptions`,
            ],
            hint: topic.lesson.intuition || base.hint,
            explanation: `${conceptFocus} — verified within ${topic.title}.`,
            misconceptionNote: defaultMisconception,
          })
        );
      } else {
        out.push(
          buildChoiceQuestion({
            id,
            topicId: topic.id,
            tier,
            rotateIndex: seq,
            prompt: `[${tier.toUpperCase()} #${k + 1}] ${base.prompt}`,
            correctAnswer: base.correct,
            distractors: base.distractors,
            hint: base.hint,
            explanation: base.explanation,
            misconceptionNote: defaultMisconception,
          })
        );
      }
    }
  }

  return out;
}

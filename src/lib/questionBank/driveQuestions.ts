import type { AssessmentQuestion, QuestionTier } from "../types.ts";
import { buildChoiceQuestion, numericDistractors, TIER_PLAN } from "./helpers.ts";

interface ConceptMCQ {
  prompt: string;
  correct: string;
  distractors: [string, string, string];
  hint: string;
  explanation: string;
  misconception?: string;
}

type ParametricGen = (tier: QuestionTier, seq: number, id: string, topicId: string) => AssessmentQuestion;

const DRIVE_CONCEPTS: Record<string, ConceptMCQ[]> = {
  // === ENGINEERING MATHEMATICS-1 (MTF101B) ===
  "math-mvt": [
    {
      prompt: "Which three hypotheses must f(x) satisfy on [a, b] before applying Rolle's Theorem?",
      correct: "Continuous on [a, b], differentiable on (a, b), and f(a) = f(b)",
      distractors: [
        "Monotonic on [a, b], smooth on [a, b], and f'(a) = 0",
        "Differentiable at endpoints only with f(a) != f(b)",
        "Bounded on (a, b) with f''(x) > 0",
      ],
      hint: "Remember closed endpoints for continuity and open endpoints for differentiability.",
      explanation: "Rolle's Theorem requires continuity on closed [a,b], differentiability on open (a,b), and equal endpoints f(a) = f(b).",
    },
    {
      prompt: "What does Lagrange's Mean Value Theorem (LMVT) guarantee geometrically between A(a, f(a)) and B(b, f(b))?",
      correct: "At least one interior tangent at c in (a, b) is parallel to the secant chord AB",
      distractors: [
        "The curve reaches zero height somewhere in (a, b)",
        "The second derivative vanishes at the midpoint (a+b)/2",
        "The tangent is strictly horizontal at every critical point",
      ],
      hint: "Compare instantaneous slope f'(c) with chord slope [f(b)-f(a)]/(b-a).",
      explanation: "LMVT equates instantaneous derivative f'(c) to the chord secant slope connecting A and B.",
    },
    {
      prompt: "In MTF101B Notes, why does Rolle's Theorem fail for f(x) = tan(x) on [0, pi] even though tan(0) = tan(pi) = 0?",
      correct: "tan(x) has an infinite discontinuity at x = pi/2 inside [0, pi]",
      distractors: [
        "tan(x) is odd and negative in quadrant II",
        "sec^2(x) equals 1 at the endpoints",
        "The interval [0, pi] is too wide",
      ],
      hint: "Look at cos(pi/2) = 0 in sin(x)/cos(x).",
      explanation: "Discontinuity at x = pi/2 breaks both continuity on [0, pi] and differentiability on (0, pi).",
    },
    {
      prompt: "In a physical rectilinear motion s(t) on [a, b], what is the physical meaning of Lagrange's MVT?",
      correct: "At some instant c in (a, b), instantaneous velocity s'(c) equals average velocity over the journey",
      distractors: [
        "Total acceleration must vanish halfway through the trip",
        "Final speed always exceeds average speed by 2x",
        "Position returns identically to s(a)",
      ],
      hint: "Connect highway toll-booth timestamps (180 km in 2 hrs -> 90 km/h) to speedometer reading.",
      explanation: "Average velocity (s(b)-s(a))/(b-a) is realized instantaneously at least once when motion is smooth.",
    },
    {
      prompt: "For f(x) = x^2 (1 - x)^2 on [0, 1], what strictly interior value c satisfies Rolle's Theorem f'(c) = 0?",
      correct: "c = 1/2",
      distractors: ["c = 0", "c = 1", "c = 1/4"],
      hint: "f'(c) = 2c(2c - 1)(c - 1) = 0; c must lie strictly inside open (0, 1).",
      explanation: "Roots 0 and 1 are endpoints, leaving c = 1/2 in open (0, 1).",
    },
    {
      prompt: "If f(x) = e^x * sin(x) on [0, pi], what point c in (0, pi) satisfies f'(c) = 0?",
      correct: "c = 3*pi / 4",
      distractors: ["c = pi / 4", "c = pi / 2", "c = 0"],
      hint: "Set e^c (sin c + cos c) = 0 -> tan c = -1 inside (0, pi).",
      explanation: "In (0, pi), tan c = -1 occurs in the second quadrant at c = 3*pi / 4.",
    },
  ],
  "math-partial": [
    {
      prompt: "What does Clairaut's Theorem state for a function f(x, y) with continuous second partial derivatives?",
      correct: "Mixed partial order commutes: f_xy(x, y) = f_yx(x, y)",
      distractors: [
        "Pure second partials cancel: f_xx + f_yy = 0",
        "First partials must be equal: f_x = f_y",
        "Tangent plane always passes through the origin",
      ],
      hint: "Differentiating first w.r.t. x then y equals differentiating y then x.",
      explanation: "Continuity of mixed second partials guarantees f_xy = f_yx (MTF101B Tutorial 4 Q2).",
    },
    {
      prompt: "Which PDE must f(x, y) satisfy identically on R^2 to be classified as a Harmonic Function?",
      correct: "Laplace's equation: f_xx(x, y) + f_yy(x, y) = 0",
      distractors: [
        "Wave ratio: f_xx - f_yy = 1",
        "Product zero: f_xy = 0",
        "Gradient squared: f_x^2 + f_y^2 = 1",
      ],
      hint: "Sum of pure unmixed second partials equals zero.",
      explanation: "A twice-differentiable function solving Laplace's equation f_xx + f_yy = 0 is harmonic (Tutorial 4 Q3).",
    },
    {
      prompt: "What is the standard equation of the tangent plane to z = f(x, y) at (x0, y0, z0)?",
      correct: "z - z0 = f_x(x0, y0)(x - x0) + f_y(x0, y0)(y - y0)",
      distractors: [
        "z = f_xx(x - x0)^2 + f_yy(y - y0)^2",
        "z + z0 = (x - x0)/f_x + (y - y0)/f_y",
        "f_x(x0, y0) + f_y(x0, y0) = 0",
      ],
      hint: "Linear first-order Taylor approximation in 2 variables.",
      explanation: "Evaluating partial slopes f_x and f_y at (x0, y0) gives the linear tangent plane.",
    },
    {
      prompt: "Given f(x, y) = x * cos(y) + y * e^x, what is f_x(0, pi/2)?",
      correct: "pi / 2",
      distractors: ["0", "1", "-pi / 2"],
      hint: "f_x(x, y) = cos(y) + y * e^x; substitute x = 0, y = pi/2.",
      explanation: "cos(pi/2) + (pi/2)*e^0 = 0 + pi/2 = pi/2 (MTF101B Tutorial 4 Q1g).",
    },
    {
      prompt: "For f(x, y) = y * ln(x), what is the tangent plane at (1, 4, 0) (Tutorial 4 Q8g)?",
      correct: "z = 4x - 4",
      distractors: ["z = 4y - 16", "z = x + 4y - 1", "z = 4x + y - 8"],
      hint: "f_x = y/x -> 4; f_y = ln(x) -> 0 at (1, 4).",
      explanation: "z - 0 = 4(x - 1) + 0(y - 4) -> z = 4x - 4.",
    },
  ],
  "math-improper": [
    {
      prompt: "Which recurrence identity links Gamma functions for any n > 0?",
      correct: "Gamma(n + 1) = n * Gamma(n) (with Gamma(n + 1) = n! for integers)",
      distractors: [
        "Gamma(n + 1) = Gamma(n) / n",
        "Gamma(n) = (n - 1)^2 * Gamma(n - 2)",
        "Gamma(n + 1) = n * sqrt(pi) always",
      ],
      hint: "Integration by parts lowers the power of t by 1.",
      explanation: "Gamma(n+1) = n*Gamma(n) generalizes factorials cleanly to real and half-integer arguments.",
    },
    {
      prompt: "In MTF101B Assignment 3, what does the Lagrange multiplier lambda physically measure in power-budget channel capacity maximization?",
      correct: "Marginal capacity gain (bps/Hz) per additional Watt added to the power constraint",
      distractors: [
        "Minimum noise floor of sub-channel 2 in Watts",
        "Total carrier frequency bandwidth in MHz",
        "Fixed resistor loss in the amplifier",
      ],
      hint: "Shadow price dC_max / dP_total.",
      explanation: "Lagrange multiplier lambda is the shadow price—sensitivity of optimal objective per unit relaxation of constraint.",
    },
    {
      prompt: "In a closed 3-sector Leontief exchange model where every column of matrix A sums to 1, why must (I - A)p = 0 admit non-trivial solutions?",
      correct: "Each column summing to 1 makes (I - A) singular (det = 0), yielding infinitely many proportional price vectors",
      distractors: [
        "Matrix A has negative trace so inverse doubles prices",
        "Gaussian elimination always produces a unique zero vector",
        "Prices are unrelated to sector ratios",
      ],
      hint: "Think about row-sum dependence in I - A.",
      explanation: "Summing all rows of (I - A) gives zero, proving linear dependence and a 1D family of equilibrium price ratios (Assignment Q4).",
    },
    {
      prompt: "Using Gamma(1/2) = sqrt(pi), what is the exact value of Beta(1/2, 1/2)?",
      correct: "pi",
      distractors: ["sqrt(pi)", "pi / 2", "2 * pi"],
      hint: "Compute Gamma(1/2)*Gamma(1/2) / Gamma(1).",
      explanation: "B(1/2, 1/2) = (sqrt(pi) * sqrt(pi)) / 0! = pi.",
    },
  ],

  // === ENGINEERING PHYSICS (PYB101A) ===
  "phys-laser": [
    {
      prompt: "Which set of four properties uniquely characterizes LASER light compared to conventional lamps?",
      correct: "Monochromatic, coherent, highly directional (low divergence), and high intensity",
      distractors: [
        "Polychromatic, omnidirectional, incoherent, and thermal",
        "Continuous spectrum only, zero phase locking, wide cone",
        "Spontaneous isotropic emission at ~10^-8 s",
      ],
      hint: "Contrast a focused laser beam with an ordinary tungsten bulb.",
      explanation: "Stimulated emission replicates wavelength, phase, direction, and polarization across photons (LASER Notes p.1).",
    },
    {
      prompt: "How long do atoms typically remain in a Metastable State compared to an ordinary excited level?",
      correct: "~10^-3 to 10^-2 seconds vs ~10^-8 seconds in ordinary excited states",
      distractors: [
        "~10^-15 seconds vs 1 second",
        "Exactly 10^-8 seconds for both states",
        "Forever unless cooled to 0 K",
      ],
      hint: "About 100,000 times longer—just enough time for passing photons to trigger stimulated emission.",
      explanation: "Long-lived metastable states (~10^-3 s) allow pumping to build Population Inversion (N2 > N1).",
    },
    {
      prompt: "What does the ratio of Einstein's spontaneous emission coefficient to stimulated emission coefficient (A21 / B21) equal at thermal equilibrium?",
      correct: "(8 * pi * h * nu^3) / c^3",
      distractors: ["1 / (k_B * T)", "h * nu / c", "c^3 / (8 * pi * h * nu^3)"],
      hint: "Match Boltzmann density with Planck's radiation energy density U_nu.",
      explanation: "Comparing Einstein's rate balance with Planck's law gives B12 = B21 and A21/B21 = 8*pi*h*nu^3 / c^3 (LASER Notes p.4).",
    },
    {
      prompt: "Which atmospheric sensing & digital fabrication applications use pulsed lasers and CNC focus optics respectively?",
      correct: "LiDAR atmospheric aerosol detection & CNC laser cutting with assist gas",
      distractors: [
        "Magnetic resonance coil winding & blast-furnace casting",
        "Electrolysis cell refining & wet chemical titration",
        "Ultrasonic sonar ranging & sand casting",
      ],
      hint: "Light Detection And Ranging + high-precision thermal cutting.",
      explanation: "LiDAR analyzes aerosol backscattering/depolarization; CNC laser cutters blow molten kerf with oxygen/nitrogen.",
    },
  ],
  "phys-fibre": [
    {
      prompt: "When light enters a step-index optical fibre (core n1, cladding n2) from air (n0=1), what is its Numerical Aperture (NA)?",
      correct: "NA = sin(theta_0) = sqrt(n1^2 - n2^2)",
      distractors: ["NA = n1 / n2", "NA = n1 - n2", "NA = sqrt(n1 + n2)"],
      hint: "Apply Snell's law at both the launch face and critical core-cladding boundary.",
      explanation: "NA measures light-gathering sine of max acceptance angle: sqrt(n1^2 - n2^2) (Optical Fibre Notes p.3).",
    },
    {
      prompt: "Why do Single-Mode Step-Index optical fibres carry vastly higher bandwidth over long distances than Multimode Step-Index fibres?",
      correct: "Their narrow 8-10 um core supports only 1 propagation path, virtually eliminating intermodal dispersion",
      distractors: [
        "They use thick 200 um plastic cores that amplify pulses",
        "They run solely on incoherent white LEDs",
        "Cladding index exceeds core index",
      ],
      hint: "Only one ray angle travels, so all energy arrives together without pulse smearing.",
      explanation: "Single-mode fibres avoid path-length timing spread (intermodal dispersion), using laser diodes for long-haul links.",
    },
    {
      prompt: "Which three physical mechanisms cause signal attenuation (dB/km) inside silica optical fibres?",
      correct: "Absorption (impure OH- / metal ions), Rayleigh Scattering, and Macro/Micro-bending radiation loss",
      distractors: [
        "Chromatic prism splitting only",
        "Eddy current Joule heating inside glass",
        "Coulomb repulsion between core photons",
      ],
      hint: "Recall Notes p.7-8: Impurities, 1/lambda^4 scattering, and tight bends breaking TIR.",
      explanation: "Impurity absorption (notably hydroxyl OH- ions), Rayleigh scattering (~1/lambda^4), and sharp bends below critical radius cause loss.",
    },
    {
      prompt: "If normalized frequency parameter V > 1 in a step-index multimode fibre, approximately how many guided modes propagate?",
      correct: "Number of modes ≈ V^2 / 2 (where V = (pi * d / lambda) * NA)",
      distractors: ["V / pi", "2 * sqrt(V)", "V^3 / 4"],
      hint: "Quadratic dependence on normalized V-number.",
      explanation: "For multimode step-index fibres with V > 1, guided modes scale as V^2 / 2 (Optical Fibre Notes p.4-5).",
    },
  ],
  "phys-crystal": [
    {
      prompt: "Which Bravais cubic lattice has Coordination Number 8, Z = 2 atoms/cell, and cell edge a = 4r / sqrt(3)?",
      correct: "Body-Centered Cubic (BCC)",
      distractors: ["Simple Cubic (SC)", "Face-Centered Cubic (FCC)", "Diamond Cubic"],
      hint: "Atoms touch along the 3D body diagonal sqrt(3)*a = 4r.",
      explanation: "In BCC, center atom + corners touch along the body diagonal 4r = sqrt(3)*a, yielding APF = 68%.",
    },
    {
      prompt: "What are the interplanar spacing ratios d100 : d110 : d111 in a Simple Cubic (primitive) crystal?",
      correct: "1 : 1/sqrt(2) : 1/sqrt(3)",
      distractors: ["1 : sqrt(2) : sqrt(3)", "1 : 1/2 : 1/3", "1 : 1/sqrt(2) : 2/sqrt(3)"],
      hint: "Evaluate d_hkl = a / sqrt(h^2 + k^2 + l^2).",
      explanation: "For primitive cubic: d100 = a, d110 = a/sqrt(2), d111 = a/sqrt(3) (Crystal Notes p.7).",
    },
    {
      prompt: "What condition is expressed by Bragg's Law 2*d*sin(theta) = n*lambda in X-ray diffraction?",
      correct: "Path difference between X-rays reflected from adjacent crystal planes equals an integer multiple of wavelength",
      distractors: [
        "Electron spin aligns with magnetic field",
        "Laser cavity length equals half wavelength",
        "Total internal reflection inside a fibre cladding",
      ],
      hint: "Constructive interference condition across atomic plane spacing d.",
      explanation: "Total extra path CB + BD = 2d sin(theta) must equal n*lambda for diffraction peaks.",
    },
    {
      prompt: "Why does the Diamond Cubic crystal structure (C, Si, Ge) have Z = 8 atoms per unit cell and APF = 34%?",
      correct: "It consists of two interpenetrating FCC sublattices shifted by 1/4 along the body diagonal, each atom tetrahedrally coordinated (CN = 4)",
      distractors: [
        "It is Simple Cubic with one extra body-center atom",
        "It packs close-packed spheres with CN = 12",
        "Atoms share corners only without interior tetrahedra",
      ],
      hint: "2 * 4 = 8 atoms/cell with covalent tetrahedral coordination 4.",
      explanation: "Two shifted FCC lattices give 8 atoms/cell, directional sp3 CN=4 bonding, and open 34% packing (Crystal Notes p.10-11).",
    },
  ],
  "phys-fluid-rigid": [
    {
      prompt: "According to Newton's law of viscosity F = eta * A * (dv/dx), what are the SI units of dynamic viscosity eta?",
      correct: "Pa.s (or N.s/m^2)",
      distractors: ["J/kg", "N/m", "Dimensionless (like Reynolds number)"],
      hint: "Shear stress (N/m^2 = Pa) divided by velocity gradient (s^-1).",
      explanation: "eta = Force / (Area * (dv/dx)) has SI units Pa.s (Fluid Dynamics Notes p.3, 6).",
    },
    {
      prompt: "Why does a spinning cricket ball or topspin tennis ball curve mid-flight (Magnus Effect)?",
      correct: "Spin creates unequal air speeds on opposite sides, producing a perpendicular Bernoulli pressure difference",
      distractors: [
        "Gravitational constant g changes horizontally near spin",
        "Reynolds number drops below zero",
        "Viscous drag vanishes completely on smooth seams",
      ],
      hint: "Faster airflow side -> lower static pressure -> net transverse force.",
      explanation: "Under Bernoulli's principle, the higher relative airspeed side drops in static pressure, bending trajectory.",
    },
    {
      prompt: "Under what 4 assumptions is Stokes' drag law F_d = 6*pi*eta*r*V valid for a falling sphere?",
      correct: "Laminar flow (low Re), spherical smooth homogeneous particle, dilute (no neighbor interference), no-slip surface",
      distractors: [
        "Turbulent wake with Re > 10,000",
        "Compressible supersonic gas around flat plates",
        "Ideal inviscid fluid with zero viscosity",
      ],
      hint: "Fluid Dynamics Notes p.7 Key Assumptions.",
      explanation: "Stokes' law applies cleanly to smooth small spheres moving at low Reynolds number without wake turbulence.",
    },
    {
      prompt: "What is the Moment of Inertia of a thin rectangular plate (mass M, length L, breadth B) about its central perpendicular z-axis?",
      correct: "M * (L^2 + B^2) / 12",
      distractors: ["M * L^2 / 12", "M * (L + B)^2 / 4", "M * L * B / 6"],
      hint: "Combine I_x = MB^2/12 and I_y = ML^2/12 via Perpendicular Axis Theorem.",
      explanation: "Iz = Ix + Iy = ML^2/12 + MB^2/12 = M(L^2 + B^2)/12 (Rigid Body Notes p.4).",
    },
  ],

  // === ENGINEERING CHEMISTRY (CYB102A) ===
  "chem-batteries": [
    {
      prompt: "How is terminal battery voltage E_cell reduced during discharge relative to theoretical open-circuit potential (E_C - E_A)?",
      correct: "Overpotentials at anode/cathode and internal ohmic IR drop: E_cell = (E_C - E_A) - |eta_A| - |eta_C| - i*R_cell",
      distractors: [
        "It increases linearly with discharge current",
        "Electrolyte resistance adds positive voltage",
        "Only separator thickness lowers voltage to zero",
      ],
      hint: "Compare thermodynamic potential vs practical terminal losses under load (Session 1 Slide 11).",
      explanation: "Activation/concentration polarization overpotentials and internal resistance i*R_cell reduce loaded voltage.",
    },
    {
      prompt: "What makes a Reserve Battery (such as Mg-AgCl or Mg-CuCl water-activated) uniquely suited for emergency/torpedo standby?",
      correct: "Key components like electrolyte remain separated during storage and are activated right before use, preventing self-discharge",
      distractors: [
        "It uses rechargeable Li-S ceramic disks exclusively",
        "It generates power solely from atmospheric O2 rusting",
        "It recharges in 5 seconds via OLED excitation",
      ],
      hint: "CYB102A Session 1 Slide 10 classification.",
      explanation: "Keeping electrolyte isolated keeps reserve cells completely inactive with ultra-long shelf life until activation.",
    },
    {
      prompt: "Why does the Galvanic Series predict metallic corrosion inside electronic equipment more reliably than the Standard Reduction Potential series?",
      correct: "The Galvanic Series is measured in real sea water, capturing alloy behavior and protective oxide passivation films",
      distractors: [
        "Standard EMF applies only to organic plastics",
        "Galvanic series ignores active/noble polarity",
        "Standard EMF assumes zero temperature",
      ],
      hint: "CYB102A Session 4 Slide 11.",
      explanation: "Passivity (e.g., passive Titanium/Stainless Steel) and practical alloy potentials are reflected in the seawater Galvanic Series.",
    },
    {
      prompt: "In neutral oxygenated moisture on iron, what cathodic reaction accompanies Fe -> Fe^2+ + 2e-?",
      correct: "Oxygen absorption: O2 + 2H2O + 4e- -> 4 OH-",
      distractors: [
        "Hydrogen liberation only at cathode",
        "Sulfur oxidation into copper",
        "Nitrogen fixation into ammonia",
      ],
      hint: "Wet electrochemical rusting absorbs atmospheric O2 to yield hydroxide ions.",
      explanation: "Oxygen absorption at cathodic regions generates OH-, combining with Fe^2+ toward hydrated ferric oxide rust.",
    },
  ],
  "chem-displays": [
    {
      prompt: "Who discovered Liquid Crystals in 1888 while observing two melting points of cholesteryl benzoate?",
      correct: "Friedrich Reinitzer (Austrian botanical physiologist)",
      distractors: ["Richard Friend", "Andre Geim", "Felix Bloch"],
      hint: "Cloudy mesophase between 145.5 C and clear liquid at 178.5 C (Session 11).",
      explanation: "Friedrich Reinitzer discovered the cloudy liquid crystalline phase in 1888.",
    },
    {
      prompt: "What happens inside a Twisted Nematic (TN) LCD pixel when voltage is applied across its glass substrates?",
      correct: "Rod-like mesogens untwist to align with the electric field, stopping polarization rotation so the crossed analyzer blocks backlight",
      distractors: [
        "Conjugated polymers emit blue photons directly",
        "Metallic filaments glow incandescently",
        "Liquid freezes irreversibly into diamond crystal",
      ],
      hint: "Voltage-controlled optical polarization switch (Session 12).",
      explanation: "Applying E-field destroys the 90-deg helical twist, leaving polarized light perpendicular to the exit polarizer (dark state).",
    },
    {
      prompt: "What fundamental organic structure enables polymers like polythiophene (P3HT) and PVK to conduct charge in OLEDs?",
      correct: "Conjugated pi-electron systems from alternating single and double bonds enabling charge delocalization",
      distractors: [
        "Ionic NaCl crystal lattice defects",
        "Metallic copper nanoparticle doping only",
        "Zero-overlap saturated alkanes",
      ],
      hint: "Pi-conjugation lowers HOMO-LUMO excitation gap into visible light (Session 14).",
      explanation: "Delocalized pi-electrons let holes and electrons inject, transport, and radiatively recombine as excitons in OLEDs.",
    },
    {
      prompt: "Which optoelectronics pair correctly matches energy conversion direction (CYB102A Session 10)?",
      correct: "LED & OLED convert Electrical -> Optical; Solar Cell & Photodiode convert Optical -> Electrical",
      distractors: [
        "Solar Cell & LED both emit light from DC",
        "OLED converts light into chemical glucose",
        "Photodiode generates heat only",
      ],
      hint: "Light emitters vs photodetectors/photovoltaics.",
      explanation: "Electroactive emitters produce light under bias; photoactive detectors/PV separate e-/h+ pairs under illumination.",
    },
  ],
  "chem-electronic": [
    {
      prompt: "What is the forbidden energy gap Eg roughly like for Conductors, Semiconductors, and Insulators?",
      correct: "Conductors: overlapping (0 eV); Semiconductors: ~0.7-1.1 eV (Ge/Si); Insulators: large (> 3 to 7 eV)",
      distractors: [
        "Conductors > 7 eV; Insulators = 0 eV",
        "All three share identical 1.1 eV gaps",
        "Semiconductors have zero gap at 0 K",
      ],
      hint: "Session 16 Slide 14 comparison table.",
      explanation: "Overlap permits effortless conduction in metals; moderate gaps allow thermal/doping tuning in semiconductors; wide gaps block current in insulators.",
    },
    {
      prompt: "Where does the Fermi level E_F lie in a pure (intrinsic) semiconductor vs an n-type doped semiconductor?",
      correct: "Near mid-gap in intrinsic Silicon; shifts upward closer to the Conduction Band in n-type",
      distractors: [
        "Inside the Valence Band for both",
        "Shifts down toward the Valence Band in n-type",
        "Fermi level applies only to ionic salts",
      ],
      hint: "50% occupation probability follows the majority electron population.",
      explanation: "Pentavalent donor doping adds free electrons in the conduction band, pulling E_F upward toward E_c.",
    },
    {
      prompt: "How do Gallium Arsenide (GaAs) and Gallium Nitride (GaN) improve upon Silicon in modern electronics (Sessions 22-23)?",
      correct: "GaAs offers direct bandgap & high electron mobility for fast RF/optoelectronics; GaN (~3.4 eV wide bandgap) sustains high breakdown voltage for compact power chargers",
      distractors: [
        "Si has a wider bandgap (5 eV) than GaN",
        "GaN is an electrical insulator unfit for transistors",
        "GaAs works only below 50 Hz mains",
      ],
      hint: "Direct gap (GaAs) + wide ~3.4 eV high-voltage power switching (GaN).",
      explanation: "GaAs high mobility/direct gap suits microwave/IR lasers; GaN's 3.4 eV wide gap powers high-efficiency EV/fast chargers.",
    },
    {
      prompt: "Which dielectric polarization mechanism arises from shifting the negative electron cloud relative to positive atomic nuclei in an electric field?",
      correct: "Electronic polarization",
      distractors: ["Ionic lattice fracture", "Permanent magnetic hysteresis", "Thermionic cathode emission"],
      hint: "Occurs ultra-fast in every atom even in non-polar dielectrics (Session 21).",
      explanation: "Electronic polarization displaces electron clouds slightly against nuclear centers to induce atomic dipoles.",
    },
  ],
  "chem-nanotech": [
    {
      prompt: "Why do nanoparticles (1-100 nm) exhibit drastically higher catalytic activity and reactivity than bulk solids of the same mass?",
      correct: "Dramatically larger surface-area-to-volume ratio exposes far more active surface atoms",
      distractors: [
        "Atomic nuclei become radioactive below 100 nm",
        "Molecular weights increase tenfold",
        "Surface area drops to zero",
      ],
      hint: "Splitting a 1 cm cube into 1 nm cubes multiplies total surface area by 10 million.",
      explanation: "Extreme surface-to-volume ratio boosts adsorption, sensing, and catalytic kinetics (Session 24).",
    },
    {
      prompt: "Who proposed the transistor-doubling observation in 1965, and what physical effect limits Silicon scaling below a few nanometers (Session 27)?",
      correct: "Gordon Moore (Moore's Law); Quantum Tunneling lets electrons leak across ultra-thin gate barriers",
      distractors: [
        "Friedrich Reinitzer; Liquid crystal viscosity",
        "Richard Feynman; Viscous Stokes drag",
        "Niels Bohr; Gravitational collapse",
      ],
      hint: "Gate oxides just atoms thick stop blocking quantum electron wavefunctions.",
      explanation: "Below single-digit nanometers, quantum tunneling, heat density, and leakage constrain silicon MOSFET shrinking.",
    },
    {
      prompt: "Which characterization trio is routinely used to inspect nanoparticle morphology, crystal structure, and surface functional groups (Sessions 26 & 28)?",
      correct: "SEM/TEM (electron microscopy), XRD (crystallinity), and FTIR/UV-Vis (bonding & optics)",
      distractors: [
        "Turn-buckle tensile bench only",
        "Sieve mesh shaker above 5 mm",
        "Pitot Venturi tube manometer",
      ],
      hint: "Electron beams, X-ray diffraction, and infrared spectroscopy.",
      explanation: "SEM/TEM resolve nanoscale size/shape, XRD probes lattice phases, and FTIR/DLS/Zeta potential assess dispersion.",
    },
    {
      prompt: "Which two properties make Carbon Quantum Dots (CQDs < 10 nm) and Shape Memory materials valuable in emerging tech?",
      correct: "CQDs show tunable quantum-confined fluorescence for biosensing; Shape Memory Alloys recover pre-set geometry on thermal/stress trigger",
      distractors: [
        "Both melt permanently into amorphous glass at 10 C",
        "CQDs only conduct DC in power grids above 500 kV",
        "Shape memory alloys never deform under stress",
      ],
      hint: "Sessions 25 and 29 of CYB102A.",
      explanation: "CQDs exhibit size-tuned photoluminescence and low toxicity, while shape-memory alloys revert across martensite-austenite phases.",
    },
  ],

  // === INTRO TO CSE & PYTHON (CSF106B) ===
  "cs-algo-flow": [
    {
      prompt: "In the CSF106B Lecture 01 classification, which computing system is embedded inside automobile ECUs, aircraft navigation, and robots?",
      correct: "Embedded systems performing dedicated real-time control functions",
      distractors: ["Batch payroll Mainframes", "Browser CSS stylesheets", "Purely mechanical belt drives"],
      hint: "Specialized computers hidden inside larger physical hardware (Lecture 01 Slide 8/14).",
      explanation: "Embedded computers integrate sensors and controllers inside dedicated automotive/industrial devices.",
    },
    {
      prompt: "Which standard Flowchart symbol represents a boolean branching decision (Yes/No)?",
      correct: "Diamond box",
      distractors: ["Rounded Oval (Terminator)", "Parallelogram", "Double-bordered Rectangle"],
      hint: "Has two outgoing flow arrows labeled True/False or Yes/No.",
      explanation: "Diamonds represent conditional tests; Parallelograms denote I/O; Rectangles denote Processing; Ovals mark Start/Stop.",
    },
    {
      prompt: "Why must a valid temporary variable swap follow `temp = a; a = b; b = temp` instead of `b = a; a = b`?",
      correct: "Executing `b = a` first overwrites b's original value permanently so `a = b` makes both equal to old a",
      distractors: [
        "Python forbids assigning integers twice",
        "Variables lose their type on second assignment",
        "Only strings can be swapped without `temp`",
      ],
      hint: "Trace memory boxes with a=10, b=20 (Lecture 02 Slide 14-15).",
      explanation: "Without saving `a` into `temp` first (or Python tuple unpacking `a, b = b, a`), overwriting loses one value.",
    },
    {
      prompt: "In Python variable assignment `num = 5`, what does `num` hold internally?",
      correct: "A reference pointing to an `int` object instance containing value 5 in memory",
      distractors: [
        "A fixed 8-bit CPU register only",
        "A static unchangeable memory constant",
        "An array of 5 zeros",
      ],
      hint: "Lecture 02 Slide 12 object model.",
      explanation: "Python binds variable names dynamically as object references carrying both type metadata and value.",
    },
  ],
  "cs-python-ctrl": [
    {
      prompt: "What does `17 // 5` vs `17 % 5` evaluate to in Python 3?",
      correct: "3 and 2 respectively",
      distractors: ["3.4 and 2", "2 and 3", "3.4 and 0"],
      hint: "`//` is floor integer division; `%` is modulo remainder.",
      explanation: "17 divided by 5 gives integer quotient 3 (`//`) and remainder 2 (`%`).",
    },
    {
      prompt: "How does Python's `for i in range(0, 5):` behave across iterations?",
      correct: "Executes for i = 0, 1, 2, 3, 4 (5 iterations total, stopping before 5)",
      distractors: [
        "Includes 5 as the 6th iteration",
        "Starts at 1 and ends at 5",
        "Counts backward from 5 to 0",
      ],
      hint: "Stop bound in `range(start, stop)` is exclusive.",
      explanation: "Python's half-open `[start, stop)` interval makes `range(0, n)` iterate exactly `n` times from `0` to `n-1`.",
    },
    {
      prompt: "What is the key difference between `break` and `continue` inside a Python loop?",
      correct: "`break` exits the loop completely; `continue` skips remaining body lines and jumps to the next iteration",
      distractors: [
        "Both terminate the entire Python interpreter",
        "`continue` exits the loop while `break` pauses for user input",
        "`break` only works inside `if` statements without loops",
      ],
      hint: "Compare aborting a search early vs skipping even numbers.",
      explanation: "`break` breaks out of the enclosing loop immediately, whereas `continue` advances to the next iteration check.",
    },
    {
      prompt: "Which boolean operator has HIGHEST precedence in Python: `not`, `and`, or `or`?",
      correct: "`not` -> `and` -> `or`",
      distractors: ["`or` -> `and` -> `not`", "`and` -> `or` -> `not`", "Strictly left-to-right equally"],
      hint: "Unary negation binds tightest, followed by conjunction, then disjunction.",
      explanation: "Python evaluates `not` first, then `and`, then `or`.",
    },
  ],
  "cs-python-seq": [
    {
      prompt: "Given `L = ['a', 'b', 'c', 'd', 'e', 'f']`, what does slice `L[1:3]` return (Lecture 14-15 Slide 19)?",
      correct: "['b', 'c']",
      distractors: ["['a', 'b', 'c']", "['b', 'c', 'd']", "['a', 'b']"],
      hint: "Start index 1 is inclusive; stop index 3 is exclusive.",
      explanation: "Elements at indices 1 and 2 are 'b' and 'c', returning a new shallow sub-list `['b', 'c']`.",
    },
    {
      prompt: "What is the difference between `L.pop(1)` and `L.remove('b')` on a Python list?",
      correct: "`pop(1)` removes & returns by INDEX; `remove('b')` deletes the first matching VALUE and returns None",
      distractors: [
        "Both return the removed item index",
        "`remove()` deletes all elements in the list",
        "`pop(1)` only works on immutable tuples",
      ],
      hint: "Index vs Value lookup (Slides 26-28).",
      explanation: "`pop(index)` indexes & returns the evicted item; `remove(val)` removes first occurrence of `val` in-place.",
    },
    {
      prompt: "Why does `L1.append([4, 5])` produce a different length than `L1.extend([4, 5])` on `[1, 2, 3]`?",
      correct: "`append` adds `[4, 5]` as ONE nested list element (len 4); `extend` appends `4` and `5` separately (len 5)",
      distractors: [
        "`extend` multiplies each element by 2",
        "Both yield `[1, 2, 3, 4, 5]` identically",
        "`append` raises TypeError for list arguments",
      ],
      hint: "Slide 11 & 24: nested list counts as a single element.",
      explanation: "`append(x)` inserts `x` as a single tail element; `extend(iterable)` iterates and appends every member.",
    },
    {
      prompt: "What happens if you execute `t = (10, 20, 30); t[0] = 99` in Python?",
      correct: "TypeError: 'tuple' object does not support item assignment",
      distractors: [
        "t becomes (99, 20, 30)",
        "t silently converts into a mutable list",
        "t becomes (10, 20, 30, 99)",
      ],
      hint: "Tuples and Strings share immutability.",
      explanation: "Tuples are immutable sequences—in-place element mutation raises TypeError.",
    },
  ],

  // === DESIGN THINKING (Real 95-Question Bank) ===
  "dt-self-learning": [
    {
      prompt: "Self-awareness mainly helps a student to (DT QB Q1):",
      correct: "Understand personal strengths and weaknesses",
      distractors: ["Memorize more facts", "Score marks without studying", "Avoid group activities"],
      hint: "Looking inward honestly.",
      explanation: "Self-awareness reveals personal strengths, values, emotional triggers, and growth areas.",
    },
    {
      prompt: "Kolb's 4 Learning Styles include Convergers, Divergers, Assimilators, and which fourth style (DT QB Q2-3)?",
      correct: "Accommodators (prefer doing experiments and trying new things)",
      distractors: ["Enhancers", "Listeners", "Repetitives"],
      hint: "Concrete Experience + Active Experimentation.",
      explanation: "Accommodators learn hands-on by doing, experimenting, and taking risks.",
    },
    {
      prompt: "What are the 4 sequential stages of Kolb's Experiential Learning Cycle (DT QB Q24-28, 48)?",
      correct: "Concrete Experience (Doing) -> Reflective Observation (Watching) -> Abstract Conceptualization (Thinking) -> Active Experimentation (Applying)",
      distractors: [
        "Watching -> Doing -> Thinking -> Applying",
        "Memorizing -> Repeating -> Skipping -> Testing",
        "Thinking -> Watching -> Sleeping -> Doing",
      ],
      hint: "Experience -> Reflect -> Theorize -> Apply.",
      explanation: "Kolb models learning as Doing -> Watching -> Thinking -> Applying.",
    },
    {
      prompt: "What does 'External self-awareness' specifically measure (DT QB Q17)?",
      correct: "Understanding how others perceive you",
      distractors: ["Knowing only your class timetable", "Ignoring feedback from teammates", "Memorizing psychological definitions"],
      hint: "Contrast internal values vs external social perception.",
      explanation: "Internal self-awareness tracks inner emotions/values; external self-awareness gauges how others experience you.",
    },
    {
      prompt: "Which memory retention strategy connects new ideas structurally to existing knowledge (DT QB Q5, 34-35)?",
      correct: "Mind maps, flowcharts (visualization) & Association with prior info",
      distractors: ["Skipping revision sessions", "Heavy multitasking while reading", "Isolating unrelated facts blindly"],
      hint: "Visual & semantic hooks strengthen retrieval.",
      explanation: "Association links new ideas to existing memory schemas; mind maps support holistic visualization.",
    },
    {
      prompt: "Which Kolb learning style matches reading, lectures, and theoretical abstract work (DT QB Q94)?",
      correct: "Assimilating (Assimilator)",
      distractors: ["Accommodating", "Diverging", "Converging"],
      hint: "Abstract Conceptualization + Reflective Observation.",
      explanation: "Assimilators thrive on concise logical models, readings, and structured lectures.",
    },
  ],
  "dt-process": [
    {
      prompt: "In Design Thinking, which stage focuses on forming a clear user-centered Problem Statement using insights ('OrAnGe' mnemonic) (DT QB Q40, 54-55)?",
      correct: "Define stage",
      distractors: ["Empathize stage", "Ideate stage", "Test stage"],
      hint: "Frames the REAL problem after user interviews.",
      explanation: "Define distills empathy research into an actionable user + need + insight problem statement.",
    },
    {
      prompt: "Why is 'Defer Judgment' enforced during an Ideate brainstorming session (DT QB Q11, 61, 86)?",
      correct: "Not criticizing early ideas unlocks wild, high-volume creative concepts before convergent filtering",
      distractors: [
        "To finish brainstorming with only 1 idea quickly",
        "To eliminate user interviews completely",
        "To copy competitor products verbatim",
      ],
      hint: "Psychological safety fuels divergent volume.",
      explanation: "Deferring judgment separates idea generation (divergent) from selection (convergent).",
    },
    {
      prompt: "Which interview practice is BAD during the Empathize user-research step (DT QB Q68)?",
      correct: "Forcing interviewees to give terse yes/no answers straight to the point instead of sharing personal stories",
      distractors: [
        "Interviewing users inside their real usage environment",
        "Encouraging stories about personal feelings and pain points",
        "Adapting follow-up questions flexibly",
      ],
      hint: "Empathy needs stories and context, not interrogation checklists.",
      explanation: "Rich stories reveal unspoken workarounds and emotional friction (DT QB Q68).",
    },
    {
      prompt: "When an ideation team produces 100+ raw ideas, what should they do FIRST (DT QB Q69)?",
      correct: "Categorize and cluster the ideas into themes before voting or prototyping",
      distractors: [
        "Build all 100 into final commercial products",
        "Discard all ideas and restart",
        "Vote blindly without grouping duplicates",
      ],
      hint: "Affinity clustering before selection.",
      explanation: "Categorizing clarifies patterns and reduces redundancy before convergent selection.",
    },
    {
      prompt: "What is the main purpose of creating a cheap cardboard school-bag or paper canteen-app mockup (DT QB Q41, 45, 87, 92)?",
      correct: "Quickly convert ideas into tangible models so real users can interact and reveal flaws early",
      distractors: [
        "Impress judges with final commercial manufacturing finish",
        "Skip Test feedback altogether",
        "Maximize engineering budget early",
      ],
      hint: "Low-fidelity prototypes make learning fast and cheap.",
      explanation: "Simple low-fidelity prototypes enable rapid user testing and chunked learning before expensive builds.",
    },
  ],
  "dt-innovation": [
    {
      prompt: "How does 'Lateral Thinking' differ from purely Convergent Thinking (DT QB Q46, 56-58)?",
      correct: "Lateral thinking ('thinking outside the box') blends creativity and logic to reframe assumptions; Convergent narrows & selects ideas",
      distractors: [
        "Lateral thinking forbids imagination",
        "Convergent thinking generates hundreds of unjudged wild ideas",
        "Both mean rote memorization",
      ],
      hint: "Edward de Bono's creative reframing.",
      explanation: "Divergent creates options; Convergent narrows them; Lateral hops across mental tracks using both creativity and logic.",
    },
    {
      prompt: "What technique should a facilitator propose when a brainstorming group gets stuck thinking inside the box (DT QB Q70)?",
      correct: "Introduce fresh structured brainstorming triggers such as Mash-up or SCAMPER",
      distractors: [
        "Cancel the session immediately",
        "Criticize existing suggestions loudly",
        "Limit ideas strictly to 2 per person",
      ],
      hint: "Swap the mental lens rather than repeating rules.",
      explanation: "New structured techniques like Mash-up jolt teams out of mental fixation (DT QB Q70).",
    },
    {
      prompt: "Showing users THREE rough alternative prototypes (kiosk, mobile app, smart card) in parallel illustrates (DT QB Q91):",
      correct: "Iteration and comparative exploration across multiple solution hypotheses",
      distractors: [
        "Refusal to collect user feedback",
        "Skipping the Define problem framing",
        "Commitment to only one untested idea",
      ],
      hint: "Comparing alternatives yields honest comparative feedback.",
      explanation: "Multiple low-fidelity prototypes reduce confirmation bias and surface real trade-offs (DT QB Q91).",
    },
    {
      prompt: "Why is Design Thinking described as Iterative rather than strictly linear (DT QB Q77, 95)?",
      correct: "User behavior observed during Testing exposes unanticipated needs that loop teams back to redefine, re-ideate, and refine prototypes",
      distractors: [
        "Once a prototype is tested once, iteration is forbidden",
        "Teams must follow steps 1-5 strictly once without feedback",
        "Testing only checks visual polish before mass production",
      ],
      hint: "Remember the reusable bottle station hygiene example.",
      explanation: "Real-world user observation routinely unveils hidden insights requiring iterative redesign.",
    },
  ],

  // === ENVIRONMENTAL STUDIES (MCC102A + 90-Q Bank) ===
  "evs-env-resources": [
    {
      prompt: "What does 'Sustainable Yield' mean in natural resource management (MCC102A QB Q5)?",
      correct: "Rate of harvesting a potentially renewable resource without reducing its future availability",
      distractors: [
        "Maximum short-term extraction regardless of depletion",
        "Artificial factory replacement of all soils",
        "Mining finite coal and ores at accelerating speeds",
      ],
      hint: "Live on nature's ecological 'interest', not its capital.",
      explanation: "Sustainable yield matches harvest rate to natural regeneration capacity.",
    },
    {
      prompt: "How do intact forest ecosystems act as a natural 'hydrological sponge' (MCC102A QB Q20)?",
      correct: "By slowing surface runoff and recharging underground water tables",
      distractors: [
        "By blocking all tectonic earthquake waves",
        "By eliminating evapotranspiration completely",
        "By converting freshwater into saline groundwater",
      ],
      hint: "Tree roots & forest litter slow rainwater infiltration.",
      explanation: "Canopies and organic forest floor decay slow runoff, curbing soil erosion/floods and recharging aquifers.",
    },
    {
      prompt: "Which mining method injects hot water underground to dissolve and pump out soluble minerals (MCC102A QB Q75)?",
      correct: "Solution mining",
      distractors: ["Open-pit surface mining", "Room-and-pillar coal mining", "Mountaintop removal"],
      hint: "Think of dissolving salt or sulfur underground into solution.",
      explanation: "Solution mining uses heated fluids/solvents underground without digging huge open-pit craters.",
    },
    {
      prompt: "In Room-and-Pillar subsurface mining and Granny Smith Gold Mine sustainability (QB Q73, 80), what key practices are highlighted?",
      correct: "Leaving rock pillars to support mine roofs against subsidence, and worm farms for organic recycling & revegetation",
      distractors: [
        "Removing every pillar completely after excavation",
        "Dumping waste rock tailings straight into drinking rivers",
        "Deep-sea hydrothermal strip mining",
      ],
      hint: "Ceiling stability + post-mining biological soil restoration.",
      explanation: "Pillars prevent roof collapse/subsidence, while worm composting & revegetation rehabilitate mine sites.",
    },
  ],
  "evs-biodiversity": [
    {
      prompt: "What are the three hierarchical levels/components of Biodiversity (MCC102A QB Q33)?",
      correct: "Genetic diversity, Species diversity, and Ecosystem/Ecological diversity",
      distractors: [
        "Population, Biome, and Climate only",
        "Atmosphere, Lithosphere, and Ionosphere",
        "Only plant height and crop yield",
      ],
      hint: "Inside a species (genes) -> across species -> across habitats/ecosystems.",
      explanation: "Biodiversity spans Genetic, Species, and Ecosystem variation.",
    },
    {
      prompt: "Which medicinal plant shown by Kerala's Kani Tribe was used to develop the drug 'Jeevani' (MCC102A QB Q28)?",
      correct: "Aarogyappacha (Trichopus zeylanicus)",
      distractors: ["Neem", "Brahmi", "Eucalyptus"],
      hint: "Traditional anti-fatigue medicinal herb of Western Ghats.",
      explanation: "The Kani tribe shared indigenous ethnobotanical knowledge of Aarogyappacha, inspiring benefit-sharing agreements.",
    },
    {
      prompt: "How do Bioremediation and Biological Augmentation clean contaminated habitats (MCC102A QB Q59-60)?",
      correct: "Bioremediation uses microbes to break down pollutants; Biological Augmentation introduces/accelerates microbes to speed degradation",
      distractors: [
        "Burning plastic open-air in forests",
        "Dumping heavy metals into deep ocean trenches",
        "Spraying synthetic NPK fertilizers over algae blooms",
      ],
      hint: "Microbial cleanup vs boosting microbial degraders.",
      explanation: "Bioremediation leverages natural/added microorganisms to detoxify contaminated soils and groundwater.",
    },
    {
      prompt: "Why do Nutrient Pollution and Fertilizer Runoff cause aquatic hypoxic 'dead zones' (Eutrophication, QB Q42, 44)?",
      correct: "Excessive nutrients trigger explosive algal blooms whose decay consumes dissolved oxygen",
      distractors: [
        "Fertilizer lowers water freezing point to -10 C",
        "Algae pump pure mercury into groundwater directly",
        "Fish multiply too rapidly for rivers to hold",
      ],
      hint: "Algal bloom -> death -> bacterial decomposition consumes dissolved O2.",
      explanation: "Eutrophication feeds excessive algal biomass; decomposing algae exhaust dissolved oxygen, suffocating fish.",
    },
  ],
  "evs-pollution": [
    {
      prompt: "Which respiratory disease is specifically associated with chronic workplace inhalation of mineral/silica/asbestos dusts (Lecture 13)?",
      correct: "Pneumoconiosis (including Asbestosis and Silicosis)",
      distractors: ["Minamata toxicosis", "Goiter", "Tinnitus"],
      hint: "Fibrosis of lungs caused by fine mineral fibers/dust.",
      explanation: "Chronic inhalation of mineral dusts causes irreversible lung fibrosis called Pneumoconiosis.",
    },
    {
      prompt: "High nitrate levels from fertilizer runoff entering drinking water can cause which blood condition in infants (Lecture 14)?",
      correct: "Methemoglobinemia (nitrites bind hemoglobin, reducing O2 transport)",
      distractors: ["Asbestosis", "Tinnitus above 80 dB", "Goiter from iodine lack"],
      hint: "Blue-baby syndrome linked to nitrate/nitrite hemoglobin binding.",
      explanation: "Reduced nitrites oxidize hemoglobin iron, blocking oxygen delivery.",
    },
    {
      prompt: "What auditory disorder is characterized by persistent ringing/hissing/buzzing in the ears from >80 dB noise exposure (Lecture 15)?",
      correct: "Tinnitus",
      distractors: ["Minamata disease", "Hypoxia", "Eutrophication"],
      hint: "Chronic phantom ear ringing post loud-noise trauma.",
      explanation: "Noise pollution damages cochlear hair cells, causing temporary/permanent threshold shift and Tinnitus.",
    },
    {
      prompt: "Which mitigation method stops factories and power plants from overheating river habitats (Lecture 17)?",
      correct: "Routing warm condenser water through Cooling Towers or Cooling Ponds before release",
      distractors: [
        "Cutting riverside shade trees to increase evaporation",
        "Adding nitric acid directly to streams",
        "Increasing turbine steam exhaust temperature",
      ],
      hint: "Reject waste heat to atmosphere rather than river ecosystems.",
      explanation: "Cooling towers/ponds prevent thermal pollution and dissolved O2 drops; urban greenery also mitigates Heat Islands.",
    },
  ],
  "evs-sustainability": [
    {
      prompt: "Which greenhouse gases show steep climbs since pre-industrial times according to MCC102A Lecture 20?",
      correct: "CO2 (+31%), Methane CH4 (+151%), and Nitrous Oxide N2O (+17%)",
      distractors: ["Nitrogen N2 (+500%) and Argon only", "Oxygen and Neon only", "Helium and Krypton"],
      hint: "Carbon dioxide, methane, and nitrous oxide trap outgoing thermal IR.",
      explanation: "Fossil combustion, livestock/rice paddies, and fertilizers elevated CO2, CH4, and N2O concentrations sharply.",
    },
    {
      prompt: "Match India's 1974 and 1981 pollution control statutes to their protected media (Lecture 21):",
      correct: "Water Act (1974) & Air (Prevention & Control of Pollution) Act (1981)",
      distractors: [
        "Air Act (1972) & Water Act (1999)",
        "Forest Act (1974) & Wildlife Act (1986)",
        "Solar Mission Act (1981) & Land Act (1974)",
      ],
      hint: "Water came first (1974), followed by Forest (1980), Air (1981), and umbrella EPA (1986).",
      explanation: "CPCB and State PCBs derive statutory powers from the 1974 Water Act, 1981 Air Act, and 1986 EPA.",
    },
    {
      prompt: "Which mass environmental movement in India highlighted tribal displacement and ecological tradeoffs around large river dams (Lecture 21)?",
      correct: "Narmada Bachao Andolan",
      distractors: ["Green Revolution Subsidy Board", "Jhabua Coal Mining Drive", "Bhopal Plastic Tax"],
      hint: "Medha Patkar & Sardar Sarovar / Narmada Valley dam debate.",
      explanation: "Narmada Bachao Andolan mobilized rehabilitation rights and environmental impact scrutiny for dam projects.",
    },
    {
      prompt: "Which two main methodologies exist for Rainwater Harvesting (Lecture 19)?",
      correct: "Rooftop Rainwater Harvesting and Land-based Catchment Rainwater Harvesting",
      distractors: [
        "Deep ocean desalination & atmospheric lightning",
        "Strip mining & river channelization",
        "Thermal steam condensation only",
      ],
      hint: "Harvesting runoff either from building roofs into tanks/recharge pits or watershed land contours.",
      explanation: "Roof & land harvesting cut groundwater pumping energy and raise local water tables (e.g. Jhabua Watershed).",
    },
  ],

  // === ENGLISH PRECISION (19TSH120A) ===
  "eng-precis-core": [
    {
      prompt: "Which set lists the '5 Cs' Essentials of a high-quality Précis (19TSH120A Slide 10)?",
      correct: "Completeness, Compactness, Conciseness, Clarity, Coherence",
      distractors: [
        "Creativity, Comedy, Complexity, Critique, Copia",
        "Copying, Color, Casualness, Criticism, Citation",
        "Climax, Dialogue, Fiction, Figurative Speech, Length",
      ],
      hint: "Complete, compact, concise, clear, coherent.",
      explanation: "Every essential point remains clear and unified in logical third-person flow within ~1/3rd length.",
    },
    {
      prompt: "Which tense and person must a standard Précis always adopt, even if the passage uses 'I' or present/direct quotes?",
      correct: "Third person, Indirect speech, and Past tense",
      distractors: [
        "First person ('I think...') in Present continuous",
        "Second person imperatives with direct speech quotes",
        "Any tense matching personal preference",
      ],
      hint: "Slides 5 & 12 grammatical rule.",
      explanation: "Third person + indirect speech + past tense maintain objective editorial distance.",
    },
    {
      prompt: "Which elements should deliberately be OMITTED when condensing a passage into a Précis (Slide 11)?",
      correct: "Examples, anecdotes, repetitions, ornamental figures of speech, and digressions",
      distractors: [
        "Core thesis statements and causal conclusions",
        "Logical connectors linking main points",
        "Brief thematic title",
      ],
      hint: "Strip illustrations while preserving core propositions.",
      explanation: "Keep essential logic and ideas; prune illustrative fluff and rhetorical embellishment.",
    },
    {
      prompt: "Why is reproducing verbatim sentences ('cut-and-paste summarizing') penalized in Précis writing (Slide 12)?",
      correct: "A précis must synthesize the core ideas concisely in your own clear, original wording rather than stitching quoted sentences",
      distractors: [
        "Verbatim quotes are always grammatically false",
        "Personal criticism must replace original facts",
        "Titles should be 50 words long",
      ],
      hint: "Condensation without losing clarity requires genuine paraphrasing.",
      explanation: "Original phrasing preserves logical flow and cuts redundant clauses far better than copy-pasting sentences.",
    },
  ],
  "eng-precis-practice": [
    {
      prompt: "In the 19TSH120A Passage 1 ('A life of action and danger moderates the dread of death'), what rational cure for fear of death is proposed?",
      correct: "Setting a just value on life by cherishing usefulness rather than clinging selfishly to endless existence",
      distractors: [
        "Sitting still indoors with endless cups of tea",
        "Memorizing philosophical definitions of infinity",
        "Ignoring physical fortitude completely",
      ],
      hint: "Contrast Dr. Johnson's sedentary anxiety vs active service.",
      explanation: "Living courageously and valuing life moderately removes extreme fear at parting (Slide 7).",
    },
    {
      prompt: "According to 19TSH120A Slide 12, should you critique or correct the author's controversial claim inside your Précis?",
      correct: "No — never introduce personal views or alter the original author's theme",
      distractors: [
        "Yes — add a paragraph debating the author",
        "Yes — rewrite ironic passages to support the opposite thesis",
        "Yes — include external statistical footnotes",
      ],
      hint: "Faithfulness is mandatory even when you disagree.",
      explanation: "A précis faithfully mirrors only the original passage's message with strict neutrality.",
    },
    {
      prompt: "In 19TSH120A Slide 11, which structural technique tightens word count without dropping meaning?",
      correct: "Replacing clauses by phrases and phrases by single-word substitutions",
      distractors: [
        "Expanding nouns into long relative clauses",
        "Repeating every key point twice for emphasis",
        "Breaking 1 paragraph into 10 short bullet fragments",
      ],
      hint: "Grammar compression step by step.",
      explanation: "Clause -> phrase -> one-word substitution trims wordiness cleanly.",
    },
    {
      prompt: "Why is reading a passage at least twice before drafting recommended in Slide 6?",
      correct: "First skim grasps the overall theme; second read separates core ideas from minor supporting details",
      distractors: [
        "To memorize every punctuation mark verbatim",
        "To match exact paragraph boundaries line for line",
        "To add creative examples of your own",
      ],
      hint: "Overview first, analytical underlining second.",
      explanation: "Two-pass reading avoids copying opening fluff and secures an accurate thematic title.",
    },
  ],

  // === KANNADA KALI ===
  "kan-script-numbers": [
    {
      prompt: "How do the 49 letters of the traditional Kannada Varnamale divide across Vowels, Anunasikas, and Consonants (Slide 25-27)?",
      correct: "13 Swaras + 2 Anunasikas (am, aha) + 25 Vargeeya Vyanjanas + 9 Avargeeya Vyanjanas",
      distractors: [
        "10 Swaras + 39 Avargeeya Vyanjanas",
        "26 Letters identical to Latin script",
        "13 Swaras + 13 Vargeeya + 23 Avargeeya",
      ],
      hint: "13 + 2 + 25 + 9 = 49.",
      explanation: "Tradition organizes Kannada script into 13 vowels, 2 yogavahakas/anunasikas, 25 grouped consonants (5x5), and 9 unclassified consonants.",
    },
    {
      prompt: "Which Kannada author won a Jnanapeeta Award for 'Naaku Tanti' (Kannada Kali Slide 2)?",
      correct: "Da. Ra. Bendre",
      distractors: ["Kuvempu", "Shivaram Karanth", "Girish Karnad"],
      hint: "Kuvempu won for Sri Ramayana Darshanam; Karanth for Mookajjiya KanasugaLu.",
      explanation: "Da. Ra. Bendre won Jnanpith for poetry collection Naaku Tanti (Masti: Chikkaveera Rajendra; Gokak: Bharatha Sindhu Rashmi).",
    },
    {
      prompt: "Which Kannada consonant belongs to the 9 Avargeeya (unclassified) Vyanjanas (Slide 27)?",
      correct: "ಯ (ya), ರ (ra), ಲ (la), ವ (va), ಶ (sha), ಷ (shha), ಸ (sa), ಹ (ha), ಳ (La)",
      distractors: [
        "ಕ (ka), ಖ (kha), ಗ (ga)",
        "ಪ (pa), ಫ (pha), ಬ (ba)",
        "ಅ (a), ಆ (aa), ಇ (i)",
      ],
      hint: "The 9 letters after ಮ (ma).",
      explanation: "ಯ through ಳ comprise the 9 unclassified Avargeeya consonants.",
    },
    {
      prompt: "Which sequence correctly pairs English numbers 1 through 5 with Kannada numerals (Slide 22)?",
      correct: "1-೧, 2-೨, 3-೩, 4-೪, 5-೫",
      distractors: ["1-೬, 2-೭, 3-೮, 4-೯, 5-೧೦", "1-೧೦, 2-೨೦, 3-೩೦, 4-೪೦, 5-೫೦", "1-ಅ, 2-ಆ, 3-ಇ, 4-ಈ, 5-ಉ"],
      hint: "Notice ೧ looks like a hook/1-loop, ೫ is 5, ೧೦೦ is 100.",
      explanation: "Kannada digits follow base-10 positional notation ೦ through ೯ directly.",
    },
  ],
  "kan-vocab-grammar": [
    {
      prompt: "What do the Kannada direction words Poorva, Paschima, Uttara, Dakshina mean (Slide 18)?",
      correct: "East, West, North, South",
      distractors: [
        "Up, Down, Inside, Outside",
        "Monday, Tuesday, Wednesday, Thursday",
        "Red, Blue, Green, Yellow",
      ],
      hint: "Dikkugalu (4 cardinal directions) vs Upadikkugalu (nairutya SW, aagneeya SE, eeshanya NE, vaayuvya NW).",
      explanation: "Poorva=East, Paschima=West, Uttara=North, Dakshina=South.",
    },
    {
      prompt: "Which Days of the Week sequence correctly goes Monday -> Tuesday -> Wednesday -> Thursday in Kannada (Slide 17)?",
      correct: "Somavaara -> MangaLavaara -> Budhavaara -> Guruvaara",
      distractors: [
        "Shukravaara -> Shanivaara -> Ravivaara -> Somavaara",
        "Ravivaara -> Somavaara -> Shukravaara -> Budhavaara",
        "Budhavaara -> Guruvaara -> MangaLavaara -> Somavaara",
      ],
      hint: "Ends the week with Shukravaara (Fri), Shanivaara (Sat), Ravivaara/Bhanuvaara (Sun).",
      explanation: "Somavaara (Mon), MangaLavaara (Tue), Budhavaara (Wed), Guruvaara (Thu).",
    },
    {
      prompt: "How do the Kannada verbs Kodu (give), Tinnu (eat), Baa (come), and Kali (learn) conjugate into respectful past tense (-daru) (Slide 10)?",
      correct: "Kottaru, Tindaru, Bandaru, Kalitaru",
      distractors: [
        "Koduthene, Tinne, Banni, Kalisi",
        "Baredaru, Nadedaru, Oodidaru, Maadidaru",
        "Hogu, Kudi, Nillu, Malagu",
      ],
      hint: "Note irregular stems Kodu->Kottaru, Baa->Bandaru, Tinnu->Tindaru.",
      explanation: "Kannada Kali Slide 10 explicitly lists Kottaru, Tindaru, Bandaru, Kalitaru alongside Baredaru, Maadidaru.",
    },
    {
      prompt: "Which antonym pairs match Kannada opposites correctly (Slide 13)?",
      correct: "Sari x tappu (right/wrong), hosa x haLeya (new/old), horage x oLage (outside/inside)",
      distractors: [
        "Sari x bega, hosa x khara, horage x uppu",
        "Raatri x sanje, ivattu x kappu, doora x kempu",
        "Hattu x niiru, aaramba x mane, eda x kaalu",
      ],
      hint: "Also remember aaramba x kone (start/end) and hattira x doora (near/far).",
      explanation: "Slide 13 provides 14 core opposite pairs used daily.",
    },
  ],
  "kan-conversation": [
    {
      prompt: "How do you ask someone politely 'Where do you live?' and 'How are you?' in Kannada (Slide 3-4)?",
      correct: "'Niivu elli vaasavaagiddira?' and 'Niivu hege iddira?'",
      distractors: [
        "'Nanage gottilla' and 'Idara bele kadime'",
        "'Adu enu?' and 'NaaLe raja dina'",
        "'AvaLu kannada matanaduttaLa?' and 'Idu baadige mane'",
      ],
      hint: "'elli' = where; 'hege' = how; 'Niivu' = polite you.",
      explanation: "Using polite 'Niivu' forms respectful questions for residence and well-being.",
    },
    {
      prompt: "Translate 'I go to college by taxi' and 'This is a new book' into Kannada (Slide 11-12):",
      correct: "'Naanu taxiyalli kalejige hooguttene' and 'Idu hosa pustaka'",
      distractors: [
        "'Nanage masala dosa ishta' and 'Idu cikka mane'",
        "'Namma kaaleju Peenyadalli ide' and 'Idu haLeya vastugaLu'",
        "'Naanu aidu gaNthege eluttene' and 'Avaru yaru?'",
      ],
      hint: "'-alli' means inside/by; 'hosa pustaka' = new book.",
      explanation: "Naanu taxiyalli kalejige hooguttene = I go to college by taxi; Idu hosa pustaka = This is a new book.",
    },
    {
      prompt: "Translate 'Ninage enu beku?' and 'Nanage swalpa niiru kodi' from Kannada Kali (Slide 3, 11):",
      correct: "'What do you want?' and 'Give me some water'",
      distractors: [
        "'Who are they?' and 'It is a small house'",
        "'What is your name?' and 'I am happy'",
        "'Where is your college?' and 'Tomorrow is a holiday'",
      ],
      hint: "'beku' = want; 'niiru' = water; 'kodi' = please give.",
      explanation: "Core everyday functional expressions from Kannada Kali Slides 3 & 11.",
    },
    {
      prompt: "Which Kannada terms correctly match 'tande' (father), 'taayi' (mother), 'aNNa' (elder brother), 'geLeya' (friend) (Slide 8-9, 15)?",
      correct: "Respectively: Father (appa/tande), Mother (amma/taayi), Elder brother (aNNa), Friend (geLeya)",
      distractors: [
        "Neck, Hand, Finger, Stomach",
        "East, West, North, South",
        "Onion, Potato, Garlic, Spinach",
      ],
      hint: "Family & relationship vocabulary from Slide 15.",
      explanation: "Also note younger brother = tamma, children = makkaLu, relative = nentaru.",
    },
  ],

  // === ENGINEERING GRAPHICS (MEF103B) ===
  "eg-bis": [
    {
      prompt: "What do the four reference planes HP, VP, RPP, and LPP stand for in Engineering Graphics (MEF103B)?",
      correct: "Horizontal Plane, Vertical Plane, Right Profile Plane, and Left Profile Plane",
      distractors: [
        "Hyperbolic, Vector, Radial, and Linear planes",
        "Height, Volume, Radius, and Length paths",
        "Harmonic, Virtual, Rotational, and Isometric planes",
      ],
      hint: "Front view falls on VP, Top view on HP, Side views on RPP/LPP.",
      explanation: "Orthographic projection uses mutually perpendicular HP, VP, and left/right Profile Planes.",
    },
    {
      prompt: "Which AutoCAD commands are paired inside MEF103B Lecture 0 for modifying & patterning 2D CAD geometry?",
      correct: "Copy, Move, Rotate, Align, Array, Hatching, and Trim",
      distractors: [
        "SELECT *, JOIN, GROUP BY, COMMIT",
        "git rebase, chmod, docker build, curl",
        "Sol-gel, CVD, Tafel, NMR",
      ],
      hint: "Lecture 0 Course Content Slide 6-7.",
      explanation: "AutoCAD 2D workflows combine entity creation (Line, Polygon, Circle, Arc) with modifiers and Array/Hatching.",
    },
    {
      prompt: "In BIS Third vs First Angle projection, why does Top View sit BELOW the XY line in First-Angle projection?",
      correct: "The object stands in Front of VP & Above HP, and HP swings 90 degrees clockwise/downward into the VP paper plane",
      distractors: [
        "Gravity pulls paper downward",
        "Front View is placed below XY on HP",
        "Profile planes swap Front and Top views",
      ],
      hint: "Standard clockwise rotation of HP brings the Front-of-VP region below XY.",
      explanation: "Opening HP clockwise merges Top View neatly beneath Front View.",
    },
  ],
  "eg-points-lines": [
    {
      prompt: "If a straight line AB lies parallel to BOTH HP and VP, what do both its Front View (a'b') and Top View (ab) exhibit?",
      correct: "Both views are parallel to the XY line and both show True Length (TL)",
      distractors: [
        "Both views appear as single points",
        "Only Front View shows True Length while Top View is vertical",
        "Both views slope at 45 degrees",
      ],
      hint: "Zero foreshortening on either projection plane.",
      explanation: "No inclination to HP or VP means neither shadow foreshortens (Lecture 3 Slide 4).",
    },
    {
      prompt: "If a line is inclined at angle theta to HP and parallel to VP, which view shows True Length and true angle theta?",
      correct: "Front View (a'b') shows TL at angle theta to XY; Top View is parallel to XY and foreshortened",
      distractors: [
        "Top View shows TL and theta",
        "Front View collapses to a single point",
        "Both views are vertical lines",
      ],
      hint: "True inclination to HP is seen on the plane perpendicular to HP (i.e. VP -> Front View).",
      explanation: "Elevation onto VP captures true height drop and true theta inclination to HP.",
    },
    {
      prompt: "Where is a point located in 4-quadrant notation if its Front View p' is 20 mm BELOW XY and Top View p is 30 mm ABOVE XY?",
      correct: "Third Quadrant (Below HP and Behind VP)",
      distractors: ["First Quadrant", "Second Quadrant", "Fourth Quadrant"],
      hint: "Below HP -> p' below XY; Behind VP -> HP swings UP so p lies above XY.",
      explanation: "1st Q: p' above/p below; 2nd Q: both above; 3rd Q: p' below/p above; 4th Q: both below.",
    },
  ],
  "eg-planes": [
    {
      prompt: "In Change of Position for a regular hexagonal lamina resting on one edge on HP tilted at 45 deg to HP, how must that resting edge be drawn in Stage 1 Top View?",
      correct: "Perpendicular to the XY line on the left side",
      distractors: [
        "Parallel to XY at the top",
        "At 60 deg arbitrary angle to XY",
        "Outside the Profile Plane",
      ],
      hint: "Aligning the edge perpendicular to XY lets it project cleanly as a single corner point on XY in Stage 2.",
      explanation: "Placing the resting edge perpendicular to XY keeps it fixed in HP while the lamina tilts upward at theta.",
    },
    {
      prompt: "What geometric shape does an inclined Circular Lamina always project as when tilted relative to HP or VP (Lecture 5 Problem 18)?",
      correct: "An Ellipse whose major axis equals the true circle diameter",
      distractors: ["A smaller exact circle", "A parabola", "A square diamond"],
      hint: "Radius perpendicular to tilt axis stays full true length (major axis); orthogonal diameter foreshortens by cos(theta).",
      explanation: "Diameter parallel to the reference hinge remains undistorted as the ellipse major axis.",
    },
    {
      prompt: "Why do Stage 2 to Stage 3 projectors stay horizontal while rotating Stage 2 TV in Change of Position?",
      correct: "Rotating orientation relative to VP keeps vertical heights above HP completely unchanged",
      distractors: [
        "Changing VP angle doubles the object's height",
        "Vertical heights reset to zero",
        "Top View size shrinks by 50%",
      ],
      hint: "Rotation around a vertical axis preserves z-elevation above HP.",
      explanation: "Final Front View points lie at intersections of vertical projectors from rotated TV and horizontal loci from Stage 2 FV.",
    },
  ],
  "eg-solids": [
    {
      prompt: "What distinguishes a Prism from a Pyramid in solid projection terminology (Lecture 6)?",
      correct: "A Prism has two parallel congruent polygonal bases joined by rectangular lateral faces; a Pyramid tapers triangular faces from one base to a single Apex (O)",
      distractors: [
        "Pyramids always have circular bases while prisms are cones",
        "Prisms have only 1 base and curved generators",
        "Both terms mean truncated sphere",
      ],
      hint: "Hexagonal prism vs square pyramid.",
      explanation: "Prisms keep uniform cross-section end-to-end; pyramids converge edges to one vertex.",
    },
    {
      prompt: "When a cone or pyramid rests on HP on one of its SLANT EDGES or GENERATORS, what is the Stage 2 tilt rule?",
      correct: "Tilt Stage 1 FV so that the extreme slant edge/generator (o'a') lies horizontally right on XY",
      distractors: [
        "Keep the circular/polygonal base flat on XY",
        "Set the axis angle fixed at 90 degrees",
        "Tilt the apex straight up vertically",
      ],
      hint: "Compare base resting vs slant-edge/generator resting (Lecture 7-8).",
      explanation: "If it rests on a slant generator/edge in HP, that generator/edge sits directly along XY in Stage 2 FV.",
    },
    {
      prompt: "After placing the outermost boundary contour solid visible in any solid view, which base is visible vs hidden?",
      correct: "The face/base closer to the observer (top/nearer half) is visible; edges crossing inside a visible face toward a hidden rear vertex are dashed",
      distractors: [
        "Every edge behind XY is always solid",
        "Axis lines are drawn thicker than outer outlines",
        "Both bases are always completely dashed",
      ],
      hint: "Top View looks down from +Z; Front View looks from the front (+Y).",
      explanation: "Lines of sight from the observer decide which end-base faces forward (continuous) vs away (dashed inside contour).",
    },
  ],
  "eg-sections-iso": [
    {
      prompt: "How is a Sectioned Solid's cut metal surface conventionally shown on an orthographic section view (Lecture 9)?",
      correct: "By parallel 45-degree thin Hatching lines",
      distractors: [
        "Left blank without any lines",
        "Filled solid black everywhere",
        "Dashed boundary lines around outer border",
      ],
      hint: "Standard BIS section hatching pattern.",
      explanation: "Uniform 45-degree section hatching denotes where the cutting plane slices solid material.",
    },
    {
      prompt: "Which surface development methods apply to Cylinders/Prisms vs Cones/Pyramids (Lecture 9)?",
      correct: "Parallel-Line method (stretch-out pi*D) for Prisms/Cylinders; Radial-Line method (arc radius = true slant edge L) for Pyramids/Cones",
      distractors: [
        "Radial-Line for Cubes; Triangulation for Flat Plates",
        "Isometric Grid for Prisms only",
        "Cylinders cannot be unwrapped onto a plane",
      ],
      hint: "Lateral generators are parallel in cylinders and radiate from an apex in cones.",
      explanation: "Parallel generators unwrap cleanly into rectangles; converging generators unwrap into circular sectors/triangles.",
    },
    {
      prompt: "When drawing an Isometric View (rather than shrunk Isometric Projection) of a cube of edge 50 mm stacked with a square pyramid (Lecture 12):",
      correct: "Draw cube edges along 30-deg isometric axes at true 50 mm length (and 3-axis height = true height) unless Isometric Scale is specified",
      distractors: [
        "Tilt base axes at 45 deg and shrink only vertical edges",
        "Draw Front View as a flat circle",
        "Always multiply all dimensions by 0.5",
      ],
      hint: "Isometric View = true lengths along 30-deg axes; Isometric Projection = x 0.8165 Isometric Scale.",
      explanation: "Understanding View (1:1) vs Projection (0.8165) avoids 18% scaling errors on exams.",
    },
  ],

  // === MECHANICAL ENGINEERING (MED101A) ===
  "mech-energy": [
    {
      prompt: "Which energy sources are classified as Non-Conventional / Renewable vs Conventional (MED101A Energy Lecture 2)?",
      correct: "Solar, Wind, Tidal, Biomass = Renewable; Coal, Petroleum, Natural Gas = Conventional non-renewable",
      distractors: [
        "Coal & Diesel = Renewable; Solar & Wind = Non-renewable",
        "Nuclear Fission = Solar Thermal",
        "Tidal barrages burn fossil diesel internally",
      ],
      hint: "Inexhaustible ambient fluxes vs finite mined reserves.",
      explanation: "Renewable sources replenish continuously; fossil coal/oil exhaust geological stores.",
    },
    {
      prompt: "In a Solar Thermal Power / Heating system vs Solar PV cell (Lecture 4), how are Helio-Thermal and Helio-Electric distinguished?",
      correct: "Helio-Thermal uses Flat-Plate / Parabolic / Dish collectors to heat fluids; Helio-Electric uses semiconductor PV cells for direct DC electricity",
      distractors: [
        "Flat-plate collectors produce AC electricity directly via p-n junctions",
        "PV modules boil steam inside copper boilers",
        "Both use Uranium control rods",
      ],
      hint: "Photons eject electrons (PV) vs concentrating solar heat (Collectors).",
      explanation: "Solar PV produces DC current cleanly with no moving parts; solar collectors harvest heat thermally.",
    },
    {
      prompt: "What drives the daily rise and fall harnessed by 1st-Generation Barrage Tidal Power Plants (Lecture 2)?",
      correct: "Gravitational pull of the Moon (and Sun, peaking in Spring Tides) on Earth's oceans",
      distractors: [
        "Underwater volcanic magma jets",
        "Subsea nuclear fission decay",
        "Geothermal turbine boilers",
      ],
      hint: "Spring tides occur when Sun, Moon, and Earth align.",
      explanation: "A tidal barrage traps high-tide seawater and releases it through hydro-turbines at low tide.",
    },
  ],
  "mech-ice": [
    {
      prompt: "Trace the correct sequence of the 4 strokes in a 4-Stroke Petrol (SI) Engine (Lecture 8):",
      correct: "Intake (Suction) -> Compression -> Working (Power) -> Exhaust",
      distractors: [
        "Compression -> Exhaust -> Intake -> Power",
        "Power -> Intake -> Compression -> Exhaust",
        "Exhaust -> Power -> Compression -> Suction",
      ],
      hint: "Draw mixture in -> squeeze -> ignite/expand -> expel burnt gas.",
      explanation: "Intake (TDC->BDC), Compression (BDC->TDC), Spark Power (TDC->BDC), Exhaust (BDC->TDC) = 2 revolutions.",
    },
    {
      prompt: "Which key architectural difference separates a 4-Stroke Diesel (CI) engine from a 4-Stroke Petrol (SI) engine (Lecture 9-10)?",
      correct: "Diesel compresses ONLY air and sprays fuel via an injector for auto-ignition (no spark plug)",
      distractors: [
        "Diesel compresses a spark-ignited petrol mist",
        "Petrol engines run without crankshafts or pistons",
        "Diesel engines always complete a cycle in 1 stroke",
      ],
      hint: "CI = Compression Ignition vs SI = Spark Ignition.",
      explanation: "Diesel cycles compress air to high pressure/temperature above diesel self-ignition temperature.",
    },
    {
      prompt: "Which component inside a Battery Electric Vehicle (BEV) converts DC battery power to AC to drive the electric traction motor (Lecture 11)?",
      correct: "Power Electronics Inverter / Controller (DC-to-AC) alongside Onboard Charger (AC-to-DC charging)",
      distractors: [
        "Fuel carburetor and spark distributor",
        "Radiator condenser and steam boiler",
        "Exhaust muffler",
      ],
      hint: "Batteries store DC; onboard charger converts grid AC -> DC, and traction inverter drives AC motors.",
      explanation: "Power electronics converters regulate speed, torque, and regenerative braking efficiently.",
    },
  ],
  "mech-machining": [
    {
      prompt: "Name the three common Taper Turning methods taught for Engine Lathes (MED101A Lathe Session 2):",
      correct: "Compound Rest swivel method, Tailstock Set-Over method, and Form Tool / Taper Attachment method",
      distractors: [
        "Arc welding, Brazing, and Drilling",
        "Spot welding, Reaming, and Buffing",
        "Isometric hatching and AutoCAD Array",
      ],
      hint: "Producing conical surfaces uniformly along length.",
      explanation: "Tilting the compound rest, offsetting tailstock dead center, or sweeping a taper attachment produces tapers cleanly.",
    },
    {
      prompt: "Match Twist-Drill machine operations accurately (Drilling Session 3-4):",
      correct: "Drilling originates a hole; Reaming finishes to high dimensional accuracy; Boring enlarges/trues existing holes; Tapping cuts internal threads",
      distractors: [
        "Tapping polishes external shaft diameters",
        "Reaming welds steel plates together",
        "Boring flattens lathe chuck jaws",
      ],
      hint: "Hole creation -> enlargement -> precision finishing -> internal threading.",
      explanation: "Drilling presses execute multiple rotary axial hole-making/finishing operations using twist drills, reamers, taps, and boring bars.",
    },
    {
      prompt: "In AC Arc Welding (Session 6), why is mains 200-440 V AC stepped down to 80-100 V (100-400 A)?",
      correct: "Safe striking voltage (~80-100 V open circuit) sustains a high-current electric arc for localized fusion without lethal mains shock risk",
      distractors: [
        "To freeze the metal below 0 C",
        "To eliminate all arc heat completely",
        "To spin a belt drive at 400 RPM",
      ],
      hint: "Current I^2*R heat melts parent & filler edges across Butt/Lap/Corner/Tee/Edge joints.",
      explanation: "High current (100-400 A) at safe lower voltage generates intense localized coalescence heat.",
    },
  ],
  "mech-drives": [
    {
      prompt: "When shafts are positioned far apart, why is a Belt Drive often preferred over a massive Spur Gear train (Belt Session 1)?",
      correct: "Belt drives span wide center distances quietly and absorb shock loads smoothly, whereas direct gears suit short high-torque centers",
      distractors: [
        "Belts have zero slip under any overload",
        "Spur gears only work on flexible leather pulleys",
        "Belt drives cannot run conveyors or drills",
      ],
      hint: "Positive no-slip drives (gears/chains) vs friction drives (belts).",
      explanation: "Selection weighs center distance, speed ratio, noise, cost, and whether exact zero-slip timing is required.",
    },
    {
      prompt: "Why are Helical Gears quieter and able to carry heavier loads than equal-width Spur Gears (Gear Session 3)?",
      correct: "Inclined angled teeth engage gradually in overlapping contact rather than slamming full width instantaneously",
      distractors: [
        "Helical teeth do not touch each other",
        "Spur gears spin backward automatically",
        "Helical gears only mesh at 90-deg intersecting shafts",
      ],
      hint: "Check automotive transmissions—smooth engagement reduces impact noise.",
      explanation: "Progressive tooth engagement boosts load capacity and smoothness (Bevel gears handle intersecting shafts).",
    },
    {
      prompt: "In a Compound Gear Train where gears B and C are keyed to the SAME intermediate shaft (Session 4-5), what relationship ALWAYS holds?",
      correct: "Speed of Gear B equals Speed of Gear C (N_B = N_C) even though they may have different teeth counts (T_B != T_C)",
      distractors: [
        "T_B must equal T_C",
        "N_B * T_B = N_C / T_C",
        "Gear B rotates opposite to Gear C",
      ],
      hint: "Locked rigidly onto the same rotating shaft.",
      explanation: "Compounded gears share identical RPM/direction, allowing large compact overall velocity ratios.",
    },
  ],
};

function genDriveParametric(topicId: string, tier: QuestionTier, i: number, id: string): AssessmentQuestion | null {
  if (topicId === "math-mvt") {
    if (tier === "application" || tier === "challenge") {
      // MVT bound: f(-a) = b, f'(x) <= m on [-a, 0] -> largest f(0) = b + m*a (inspired by Rolle/LMVT Q12!)
      const m = (i % 4) + 2;
      const a = (i % 5) + 3;
      const b = -((i % 4) + 1);
      const maxVal = b + m * a;
      return buildChoiceQuestion({
        id,
        topicId,
        tier,
        rotateIndex: i,
        prompt: `Suppose f(x) is continuous and differentiable with f(-${a}) = ${b} and f'(x) <= ${m} for all x in [-${a}, 0]. What is the largest possible value of f(0)?`,
        correctAnswer: `${maxVal}`,
        distractors: numericDistractors(maxVal, "", 1),
        hint: `Apply LMVT on [-${a}, 0]: [f(0) - (${b})] / ${a} = f'(c) <= ${m}.`,
        explanation: `f(0) <= ${b} + ${m} * ${a} = ${maxVal} (generalized from MTF101B LMVT Q12).`,
        misconceptionNote: "Do not forget the minus-minus sign when computing 0 - (-a) = a.",
      });
    }
    // Reactor / quadratic Rolle critical point T(t) = T0 + 2*k*t - t^2 on [0, 2k] -> c = k, max = T0 + k^2
    const k = (i % 5) + 2;
    const T0 = 40 + (i % 3) * 10;
    const c = k;
    return buildChoiceQuestion({
      id,
      topicId,
      tier,
      rotateIndex: i,
      prompt: `Reactor temp T(t) = ${T0} + ${2 * k}t - t^2 on [0, ${2 * k}] satisfies T(0) = T(${2 * k}) = ${T0}. Which c in (0, ${2 * k}) gives T'(c) = 0?`,
      correctAnswer: `c = ${c}`,
      distractors: numericDistractors(c, "", 1),
      hint: `Differentiate T'(c) = ${2 * k} - 2c = 0.`,
      explanation: `Setting ${2 * k} - 2c = 0 yields c = ${c} (inside (0, ${2 * k})).`,
      misconceptionNote: "Endpoints 0 and 2k do not lie inside the open interval (0, 2k).",
    });
  }

  if (topicId === "math-partial") {
    // Tangent plane to z = a*x^2 + b*y^2 at (1, 1, a+b): fx = 2a, fy = 2b -> z - (a+b) = 2a(x-1)+2b(y-1) -> 2ax + 2by - (a+b)
    const a = (i % 4) + 1;
    const b = ((i + 1) % 4) + 1;
    const z0 = a + b;
    const c0 = -(a + b);
    const ans = `z = ${2 * a}x + ${2 * b}y - ${z0}`;
    return buildChoiceQuestion({
      id,
      topicId,
      tier,
      rotateIndex: i,
      prompt: `Find the tangent plane equation to surface z = ${a}x^2 + ${b}y^2 at the point (1, 1, ${z0}) (Tutorial 4 Q8d style).`,
      correctAnswer: ans,
      distractors: [
        `z = ${a}x + ${b}y - ${z0}`,
        `z = ${2 * a}x + ${2 * b}y + ${z0}`,
        `z = ${2 * a}x^2 + ${2 * b}y^2`,
      ],
      hint: `Compute f_x = ${2 * a}x and f_y = ${2 * b}y at (1, 1), then z - ${z0} = f_x(x-1) + f_y(y-1).`,
      explanation: `At (1,1): f_x=${2 * a}, f_y=${2 * b} -> z = ${2 * a}(x-1) + ${2 * b}(y-1) + ${z0} = ${2 * a}x + ${2 * b}y ${c0}.`,
      misconceptionNote: "A tangent plane must remain linear in x and y.",
    });
  }

  if (topicId === "phys-fibre") {
    // NA = sqrt(n1^2 - n2^2) exact Pythagorean or clean rounding
    const pairs = [
      { n1: "1.50", n2: "1.48", na: "0.244" },
      { n1: "1.48", n2: "1.45", na: "0.296" },
      { n1: "1.52", n2: "1.47", na: "0.387" },
      { n1: "1.46", n2: "1.44", na: "0.241" },
    ];
    const p = pairs[i % pairs.length];
    return buildChoiceQuestion({
      id,
      topicId,
      tier,
      rotateIndex: i,
      prompt: `An optical fibre in air has core refractive index n1 = ${p.n1} and cladding index n2 = ${p.n2}. Compute its Numerical Aperture (NA).`,
      correctAnswer: p.na,
      distractors: ["0.020", "0.980", "1.480"],
      hint: "NA = sqrt(n1^2 - n2^2).",
      explanation: `sqrt(${p.n1}^2 - ${p.n2}^2) ≈ ${p.na}.`,
      misconceptionNote: "Do not subtract n1 - n2 linearly—square both indices before subtracting.",
    });
  }

  if (topicId === "phys-fluid-rigid") {
    // Re = rho * v * D / eta (standard water rho=1000, eta=1e-3 -> Re = 10^6 * v * D)
    const v = ((i % 4) + 1) * 0.1; // 0.1..0.4 m/s
    const d = ((i % 3) + 1) * 0.01; // 0.01..0.03 m
    const re = Math.round(1_000_000 * v * d);
    return buildChoiceQuestion({
      id,
      topicId,
      tier,
      rotateIndex: i,
      prompt: `Water (rho = 1000 kg/m^3, eta = 1.0e-3 Pa.s) flows at ${v.toFixed(1)} m/s in a D = ${d.toFixed(2)} m pipe. Calculate Reynolds number Re.`,
      correctAnswer: `${re}`,
      distractors: numericDistractors(re, "", 1),
      hint: "Re = (rho * v * D) / eta.",
      explanation: `Re = (1000 * ${v.toFixed(1)} * ${d.toFixed(2)}) / 0.001 = ${re}.`,
      misconceptionNote: "Maintain SI meters (m) for diameter rather than mixing millimeters.",
    });
  }

  if (topicId === "mech-drives") {
    if (i % 2 === 0) {
      // Belt drive speed: N1/N2 = d2/d1 -> N2 = N1 * d1 / d2
      const d1 = ((i % 3) + 2) * 100; // 200, 300, 400 mm
      const ratio = (i % 3) + 2; // 2, 3, 4
      const d2 = d1 * ratio;
      const n2 = ((i % 4) + 2) * 100;
      const n1 = n2 * ratio;
      return buildChoiceQuestion({
        id,
        topicId,
        tier,
        rotateIndex: i,
        prompt: `In a belt drive, driver pulley (dia ${d1} mm) spins at ${n1} rpm while driven pulley has diameter ${d2} mm. Find driven speed N2 (no slip).`,
        correctAnswer: `${n2} rpm`,
        distractors: numericDistractors(n2, "rpm", 1),
        hint: "Use N1 * d1 = N2 * d2.",
        explanation: `N2 = (${n1} * ${d1}) / ${d2} = ${n2} rpm.`,
        misconceptionNote: "Larger pulley always runs slower than the smaller pulley.",
      });
    }
    // Simple gear train: T1, T4, N1 -> N4 = N1 * T1 / T4
    const t1 = 20 + (i % 3) * 10;
    const mult = (i % 3) + 2;
    const t4 = t1 * mult;
    const n4 = ((i % 4) + 1) * 150;
    const n1 = n4 * mult;
    return buildChoiceQuestion({
      id,
      topicId,
      tier,
      rotateIndex: i,
      prompt: `A simple gear train has driver gear 1 (${t1} teeth at ${n1} rpm) and follower gear 4 (${t4} teeth). Find gear 4 speed N4.`,
      correctAnswer: `${n4} rpm`,
      distractors: numericDistractors(n4, "rpm", 1),
      hint: "In a simple train, intermediate idler teeth cancel: N4 = N1 * (T1 / T4).",
      explanation: `N4 = ${n1} * (${t1} / ${t4}) = ${n4} rpm.`,
      misconceptionNote: "Speed varies inversely with tooth count.",
    });
  }

  if (topicId === "eg-sections-iso") {
    // Cone sector development theta = 360 * R / L
    const pairs = [
      { r: 20, L: 80, theta: 90 },
      { r: 25, L: 100, theta: 90 },
      { r: 30, L: 90, theta: 120 },
      { r: 20, L: 120, theta: 60 },
      { r: 25, L: 75, theta: 120 },
    ];
    const p = pairs[i % pairs.length];
    return buildChoiceQuestion({
      id,
      topicId,
      tier,
      rotateIndex: i,
      prompt: `Calculate the sector angle theta for developing the lateral surface of a cone with base radius R = ${p.r} mm and true slant length L = ${p.L} mm.`,
      correctAnswer: `${p.theta} deg`,
      distractors: numericDistractors(p.theta, "deg", 1),
      hint: "theta = 360 * (R / L).",
      explanation: `theta = 360 * (${p.r} / ${p.L}) = ${p.theta} degrees.`,
      misconceptionNote: "Always use True Slant Length L (not vertical axis height h) in the denominator.",
    });
  }

  if (topicId === "cs-python-seq") {
    const start = (i % 3) + 1;
    const stop = start + (i % 3) + 2;
    const arr = [10, 20, 30, 40, 50, 60, 70];
    const sliced = arr.slice(start, stop);
    return buildChoiceQuestion({
      id,
      topicId,
      tier,
      rotateIndex: i,
      prompt: `In Python, if L = [10, 20, 30, 40, 50, 60, 70], what does L[${start}:${stop}] evaluate to?`,
      correctAnswer: JSON.stringify(sliced),
      distractors: [
        JSON.stringify(arr.slice(start, stop + 1)),
        JSON.stringify(arr.slice(start - 1, stop)),
        JSON.stringify(sliced.slice().reverse()),
      ],
      hint: `Index ${start} is inclusive; index ${stop} is excluded.`,
      explanation: `L[${start}:${stop}] extracts indices ${start}..${stop - 1} -> ${JSON.stringify(sliced)}.`,
      misconceptionNote: "Remember stop index is never included in Python slices.",
    });
  }

  return null;
}

export function hasDriveQuestionBank(topicId: string): boolean {
  return topicId in DRIVE_CONCEPTS;
}

export function generateDriveQuestions(topicId: string): AssessmentQuestion[] {
  const concepts = DRIVE_CONCEPTS[topicId] || [];
  if (concepts.length === 0) return [];

  const out: AssessmentQuestion[] = [];
  let seq = 0;

  for (const { tier, count } of TIER_PLAN) {
    for (let k = 0; k < count; k++) {
      seq += 1;
      const id = `${topicId}-${tier}-${k + 1}`;

      // Mix in genuine parametric/numerical variants every 3rd application/synthesis/challenge slot when available
      if (tier !== "foundation" && k % 3 === 1) {
        const paramQ = genDriveParametric(topicId, tier, seq, id);
        if (paramQ) {
          out.push(paramQ);
          continue;
        }
      }

      const c = concepts[(seq + k) % concepts.length];
      const variantTag = k + 1;
      const tierPrefix =
        tier === "foundation"
          ? `[Core Concept #${variantTag}]`
          : tier === "application"
          ? `[Applied Drill #${variantTag}]`
          : tier === "synthesis"
          ? `[Exam Synthesis #${variantTag}]`
          : `[Challenge Mastery #${variantTag}]`;

      out.push(
        buildChoiceQuestion({
          id,
          topicId,
          tier,
          rotateIndex: seq + k,
          prompt: `${tierPrefix} ${c.prompt}`,
          correctAnswer: c.correct,
          distractors: [...c.distractors],
          hint: c.hint,
          explanation: c.explanation,
          misconceptionNote:
            c.misconception || "Review the lecture notes & worked example for this topic carefully.",
        })
      );
    }
  }
  return out;
}

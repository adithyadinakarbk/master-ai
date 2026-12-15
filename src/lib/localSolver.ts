import { getAcademicBand } from "./academicLadder.ts";
import type { AcademicLevelId } from "./types.ts";

export interface ExactComputationResult {
  category: string;
  exactAnswer: string;
  stepsMarkdown: string;
}

function gcdInt(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function lcmInt(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs(Math.round(a * b)) / gcdInt(a, b);
}

/**
 * Strips IEEE-754 representation dust (e.g. 0.30000000000000004) while preserving
 * small non-zero physical/chemical quantities cleanly.
 */
export function cleanFloat(n: number): number {
  if (!Number.isFinite(n)) return n;
  if (Math.abs(n) < 1e-13) return 0;
  return Number.parseFloat(n.toPrecision(12));
}

export function formatExactDecimal(n: number): string {
  const clean = cleanFloat(n);
  if (clean === 0) return "0";
  if (Number.isInteger(clean)) return String(clean);
  const abs = Math.abs(clean);
  if (abs < 1e-4 || abs >= 1e10) {
    return clean.toExponential(8).replace(/\.?0+e/, "e");
  }
  return Number(clean.toFixed(10)).toString();
}

/**
 * Converts a finite float into an exact reduced rational fraction p/q
 * via continued fractions when accurate within 1e-10 tolerance.
 */
export function toExactFraction(
  value: number,
  maxDenominator = 10000
): { num: number; den: number; label: string } | null {
  const clean = cleanFloat(value);
  if (!Number.isFinite(clean) || Math.abs(clean) > 1e9) return null;
  if (Math.abs(clean - Math.round(clean)) < 1e-11) return null;

  const sign = clean < 0 ? -1 : 1;
  const x = Math.abs(clean);
  let h1 = 1;
  let h0 = 0;
  let k1 = 0;
  let k0 = 1;
  let b = x;

  for (let i = 0; i < 32; i++) {
    const a = Math.floor(b);
    const h2 = a * h1 + h0;
    const k2 = a * k1 + k0;
    if (k2 > maxDenominator) break;
    h0 = h1;
    h1 = h2;
    k0 = k1;
    k1 = k2;
    const frac = b - a;
    if (frac < 1e-12) break;
    b = 1 / frac;
  }

  if (k1 > 1 && Math.abs(x - h1 / k1) < 1e-10) {
    const num = sign * h1;
    const g = gcdInt(num, k1);
    const rn = num / g;
    const rd = k1 / g;
    return { num: rn, den: rd, label: `${rn}/${rd}` };
  }
  return null;
}

/**
 * Formats a value with exact reduced fraction (if rational) alongside high-precision decimal.
 */
export function formatExactAndDecimal(n: number): string {
  const dec = formatExactDecimal(n);
  const frac = toExactFraction(n);
  if (!frac) return dec;
  return `${frac.label} (= ${dec})`;
}

/**
 * Simplifies √n for non-negative integers into k√m.
 */
export function simplifySquareRoot(n: number): { outer: number; inner: number; label: string } | null {
  if (!Number.isInteger(n) || n < 0 || n > 1e9) return null;
  if (n === 0) return { outer: 0, inner: 1, label: "0" };
  let outer = 1;
  let inner = n;
  for (let p = 2; p * p <= inner; p++) {
    while (inner % (p * p) === 0) {
      outer *= p;
      inner /= p * p;
    }
  }
  if (inner === 1) return { outer, inner: 1, label: String(outer) };
  if (outer === 1) return { outer: 1, inner, label: `√${inner}` };
  return { outer, inner, label: `${outer}√${inner}` };
}

function factorialExact(n: number): number {
  if (!Number.isInteger(n) || n < 0 || n > 170) {
    throw new Error("Factorial defined for integers 0 ≤ n ≤ 170");
  }
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

/**
 * Safe recursive-descent scientific expression evaluator supporting +, -, *, /, %, ^,
 * factorials (!), parentheses, constants (pi, e, tau, phi), and standard functions
 * without eval() or dynamic code execution.
 */
export function evaluateSafeArithmetic(rawExpr: string): number | null {
  const normalized = rawExpr
    .trim()
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/π/g, "pi")
    .replace(/√\s*\(/g, "sqrt(")
    .replace(/√\s*(\d+(?:\.\d+)?)/g, "sqrt($1)")
    .replace(/(\d+(?:\.\d+)?)\s*°/g, "($1*pi/180)")
    .replace(/(\d+(?:\.\d+)?)\s+deg\b/gi, "($1*pi/180)")
    .replace(/\bmod\b/gi, "%");

  if (!normalized || normalized.length > 260) return null;
  if (!/^[a-zA-Z0-9_+\-*/%^().!\s]+$/.test(normalized)) return null;

  type Tok =
    | { kind: "num"; value: number }
    | { kind: "id"; value: string }
    | { kind: "op"; value: string };

  const tokens: Tok[] = [];
  let idx = 0;

  while (idx < normalized.length) {
    const ch = normalized[idx];
    if (/\s/.test(ch)) {
      idx++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      const start = idx;
      while (idx < normalized.length && /[0-9.]/.test(normalized[idx])) idx++;
      // Optional scientific exponent e.g. 1.5e-4
      if (
        idx < normalized.length &&
        (normalized[idx] === "e" || normalized[idx] === "E") &&
        (normalized[idx + 1] === "+" ||
          normalized[idx + 1] === "-" ||
          /[0-9]/.test(normalized[idx + 1] || ""))
      ) {
        idx++;
        if (normalized[idx] === "+" || normalized[idx] === "-") idx++;
        while (idx < normalized.length && /[0-9]/.test(normalized[idx])) idx++;
      }
      const val = Number(normalized.slice(start, idx));
      if (!Number.isFinite(val)) return null;
      tokens.push({ kind: "num", value: val });
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      const start = idx;
      while (idx < normalized.length && /[a-zA-Z0-9_]/.test(normalized[idx])) idx++;
      tokens.push({ kind: "id", value: normalized.slice(start, idx).toLowerCase() });
      continue;
    }
    if ("+-*/%^()!,".includes(ch)) {
      tokens.push({ kind: "op", value: ch });
      idx++;
      continue;
    }
    return null;
  }

  if (tokens.length === 0) return null;

  let pos = 0;
  const peek = (): Tok | undefined => tokens[pos];
  const isOp = (v: string): boolean => peek()?.kind === "op" && peek()?.value === v;

  function parseExpression(): number {
    let val = parseTerm();
    while (isOp("+") || isOp("-")) {
      const op = (tokens[pos++] as { kind: "op"; value: string }).value;
      const rhs = parseTerm();
      val = op === "+" ? val + rhs : val - rhs;
    }
    return val;
  }

  function parseTerm(): number {
    let val = parsePower();
    while (isOp("*") || isOp("/") || isOp("%")) {
      const op = (tokens[pos++] as { kind: "op"; value: string }).value;
      const rhs = parsePower();
      if (op === "*") val *= rhs;
      else if (op === "/") {
        if (rhs === 0) throw new Error("Division by zero");
        val /= rhs;
      } else {
        if (rhs === 0) throw new Error("Modulo by zero");
        val %= rhs;
      }
    }
    return val;
  }

  function parsePower(): number {
    const base = parseUnary();
    if (isOp("^")) {
      pos++;
      const exp = parsePower();
      const out = Math.pow(base, exp);
      if (!Number.isFinite(out)) throw new Error("Overflow");
      return out;
    }
    return base;
  }

  function parseUnary(): number {
    if (isOp("-")) {
      pos++;
      return -parseUnary();
    }
    if (isOp("+")) {
      pos++;
      return parseUnary();
    }
    return parsePostfix();
  }

  function parsePostfix(): number {
    let val = parsePrimary();
    while (isOp("!")) {
      pos++;
      val = factorialExact(val);
    }
    return val;
  }

  function applyFn(name: string, args: number[]): number {
    if (args.length < 1) throw new Error("Missing function argument");
    const a = args[0];
    switch (name) {
      case "sqrt":
        if (a < 0) throw new Error("Negative sqrt");
        return Math.sqrt(a);
      case "cbrt":
        return Math.cbrt(a);
      case "abs":
        return Math.abs(a);
      case "ln":
        if (a <= 0) throw new Error("ln domain");
        return Math.log(a);
      case "log":
      case "log10":
        if (a <= 0) throw new Error("log10 domain");
        return Math.log10(a);
      case "log2":
        if (a <= 0) throw new Error("log2 domain");
        return Math.log2(a);
      case "exp":
        return Math.exp(a);
      case "sin":
        return Math.sin(a);
      case "cos":
        return Math.cos(a);
      case "tan":
        return Math.tan(a);
      case "sind":
        return Math.sin((a * Math.PI) / 180);
      case "cosd":
        return Math.cos((a * Math.PI) / 180);
      case "tand":
        return Math.tan((a * Math.PI) / 180);
      case "asin":
        return Math.asin(a);
      case "acos":
        return Math.acos(a);
      case "atan":
        return Math.atan(a);
      case "floor":
        return Math.floor(a);
      case "ceil":
        return Math.ceil(a);
      case "round":
        return Math.round(a);
      default:
        throw new Error(`Unknown function ${name}`);
    }
  }

  function parsePrimary(): number {
    const tok = peek();
    if (!tok) throw new Error("Unexpected end");

    if (tok.kind === "num") {
      pos++;
      return tok.value;
    }

    if (tok.kind === "id") {
      pos++;
      if (isOp("(")) {
        pos++;
        const args: number[] = [parseExpression()];
        while (isOp(",")) {
          pos++;
          args.push(parseExpression());
        }
        if (!isOp(")")) throw new Error("Mismatched parenthesis");
        pos++;
        return applyFn(tok.value, args);
      }
      if (tok.value === "pi") return Math.PI;
      if (tok.value === "e") return Math.E;
      if (tok.value === "tau") return Math.PI * 2;
      if (tok.value === "phi") return (1 + Math.sqrt(5)) / 2;
      throw new Error(`Unknown identifier ${tok.value}`);
    }

    if (isOp("(")) {
      pos++;
      const val = parseExpression();
      if (!isOp(")")) throw new Error("Mismatched parenthesis");
      pos++;
      return val;
    }

    throw new Error("Unexpected token");
  }

  try {
    const result = parseExpression();
    if (pos !== tokens.length || !Number.isFinite(result)) return null;
    return cleanFloat(result);
  } catch {
    return null;
  }
}

function parseLinearSide(side: string): { coeffX: number; constant: number } | null {
  const compact = side.replace(/\s+/g, "").replace(/-/g, "+-");
  const rawTerms = compact.split("+").filter(Boolean);
  let coeffX = 0;
  let constant = 0;
  for (const term of rawTerms) {
    if (/^[+-]?(\d+(\.\d+)?)?x$/i.test(term)) {
      const prefix = term.slice(0, -1);
      if (prefix === "" || prefix === "+") coeffX += 1;
      else if (prefix === "-") coeffX -= 1;
      else coeffX += Number(prefix);
    } else if (/^[+-]?\d+(\.\d+)?$/.test(term)) {
      constant += Number(term);
    } else {
      return null;
    }
  }
  return { coeffX, constant };
}

function parsePolynomialTerms(
  rawPoly: string
): Array<{ coeff: number; exp: number }> | null {
  const compact = rawPoly
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/⁴/g, "^4")
    .replace(/\s+/g, "")
    .replace(/-/g, "+-");
  const parts = compact.split("+").filter(Boolean);
  if (parts.length === 0) return null;

  const terms: Array<{ coeff: number; exp: number }> = [];
  for (const part of parts) {
    const m = part.match(/^([+-]?\d*(?:\.\d+)?)(x(?:\^([+-]?\d+))?)?$/i);
    if (!m || (!m[1] && !m[2])) return null;
    const cRaw = m[1];
    const coeff =
      cRaw === "" || cRaw === "+" ? 1 : cRaw === "-" ? -1 : Number(cRaw);
    if (!Number.isFinite(coeff)) return null;
    const exp = m[2] ? (m[3] ? Number(m[3]) : 1) : 0;
    if (!Number.isFinite(exp)) return null;
    terms.push({ coeff, exp });
  }
  return terms;
}

function formatPolynomial(terms: Array<{ coeff: number; exp: number }>): string {
  const merged = new Map<number, number>();
  for (const t of terms) {
    if (Math.abs(t.coeff) < 1e-12) continue;
    merged.set(t.exp, (merged.get(t.exp) || 0) + t.coeff);
  }
  const ordered = Array.from(merged.entries())
    .filter(([, c]) => Math.abs(c) > 1e-12)
    .sort((a, b) => b[0] - a[0]);
  if (ordered.length === 0) return "0";

  return ordered
    .map(([exp, coeff], idx) => {
      const sign = coeff < 0 ? (idx === 0 ? "-" : " - ") : idx > 0 ? " + " : "";
      const absC = Math.abs(coeff);
      const frac = toExactFraction(absC);
      const cStr =
        exp !== 0 && Math.abs(absC - 1) < 1e-11
          ? ""
          : frac
          ? `(${frac.label})`
          : formatExactDecimal(absC);
      if (exp === 0) return `${sign}${frac ? frac.label : formatExactDecimal(absC)}`;
      if (exp === 1) return `${sign}${cStr}x`;
      return `${sign}${cStr}x^${exp}`;
    })
    .join("");
}

function nCrBigInt(n: number, r: number): bigint | null {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n || n > 200) {
    return null;
  }
  const k = Math.min(r, n - r);
  let res = BigInt(1);
  for (let i = 1; i <= k; i++) {
    res = (res * BigInt(n - k + i)) / BigInt(i);
  }
  return res;
}

function nPrBigInt(n: number, r: number): bigint | null {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n || n > 120) {
    return null;
  }
  let res = BigInt(1);
  for (let i = 0; i < r; i++) {
    res *= BigInt(n - i);
  }
  return res;
}

/**
 * Attempts deterministic, exact mathematical or scientific computation for a query.
 * Returns null if the query is conceptual / open-ended rather than numeric/symbolic.
 */
export function tryComputeExactGroundTruth(
  problem: string,
  bandLabel = "Verified Solver"
): ExactComputationResult | null {
  const trimmed = problem.trim();
  const normalizedEq = trimmed
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/⁴/g, "^4")
    .replace(/−/g, "-");

  // 1. Combinatorics C(n, r) / nCr / P(n, r) / nPr
  const combMatch = trimmed.match(
    /(?:\bC\s*\(\s*(\d+)\s*,\s*(\d+)\s*\)|(\d+)\s*C\s*(\d+)\b)/
  );
  if (combMatch) {
    const n = Number(combMatch[1] ?? combMatch[3]);
    const r = Number(combMatch[2] ?? combMatch[4]);
    const val = nCrBigInt(n, r);
    if (val !== null) {
      const exactStr = val.toString();
      return {
        category: "Combinatorics",
        exactAnswer: `C(${n}, ${r}) = ${exactStr}`,
        stepsMarkdown: [
          `### Given & Target (${bandLabel})`,
          `Compute exact combinations \`C(${n}, ${r}) = ${n}! / (${r}! × (${n} - ${r})!)\`.`,
          "",
          "### Step-by-Step Solution",
          `1. Cancel \`max(${r}, ${n - r})!\` against \`${n}!\` to prevent overflow.`,
          `2. Multiply remaining numerator factors and divide exactly by remaining denominator factors.`,
          "",
          "### Final Answer",
          `**C(${n}, ${r}) = ${exactStr}**`,
        ].join("\n"),
      };
    }
  }

  const permMatch = trimmed.match(
    /(?:\bP\s*\(\s*(\d+)\s*,\s*(\d+)\s*\)|(\d+)\s*P\s*(\d+)\b)/
  );
  if (permMatch) {
    const n = Number(permMatch[1] ?? permMatch[3]);
    const r = Number(permMatch[2] ?? permMatch[4]);
    const val = nPrBigInt(n, r);
    if (val !== null) {
      const exactStr = val.toString();
      return {
        category: "Permutations",
        exactAnswer: `P(${n}, ${r}) = ${exactStr}`,
        stepsMarkdown: [
          `### Given & Target (${bandLabel})`,
          `Compute exact permutations \`P(${n}, ${r}) = ${n}! / (${n} - ${r})!\`.`,
          "",
          "### Final Answer",
          `**P(${n}, ${r}) = ${exactStr}**`,
        ].join("\n"),
      };
    }
  }

  // 2. Quadratic equation ax^2 + bx + c = rhs (or implicit = 0 when prefixed with solve/roots/factor)
  const implicitQuad =
    !/=/.test(normalizedEq) &&
    /\b(?:solve|roots?|zeros?|factor)\b/i.test(normalizedEq) &&
    /x\^2/i.test(normalizedEq);
  const quadTarget = implicitQuad ? `${normalizedEq} = 0` : normalizedEq;
  const quadFullMatch = quadTarget.match(
    /([+-]?\s*\d*(?:\.\d+)?)\s*x\^2(?:\s*([+-]\s*\d*(?:\.\d+)?)\s*x)?(?:\s*([+-]\s*\d+(?:\.\d+)?))?\s*=\s*([+-]?\s*\d+(?:\.\d+)?)/i
  );
  if (quadFullMatch && /x\^2/i.test(quadTarget)) {
    const parseCoeff = (raw?: string) => {
      if (!raw) return 1;
      const s = raw.replace(/\s+/g, "");
      if (s === "" || s === "+") return 1;
      if (s === "-") return -1;
      return Number(s);
    };
    const a = parseCoeff(quadFullMatch[1]);
    const b = quadFullMatch[2] ? parseCoeff(quadFullMatch[2]) : 0;
    const cLeft = quadFullMatch[3] ? Number(quadFullMatch[3].replace(/\s+/g, "")) : 0;
    const cRight = Number(quadFullMatch[4].replace(/\s+/g, ""));
    const c = cLeft - cRight;

    if (a !== 0 && Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c)) {
      const disc = cleanFloat(b * b - 4 * a * c);
      if (disc >= 0) {
        const sqrtD = Math.sqrt(disc);
        const x1 = (-b + sqrtD) / (2 * a);
        const x2 = (-b - sqrtD) / (2 * a);
        const isSingle = Math.abs(disc) < 1e-12;
        const ansStr = isSingle
          ? `x = ${formatExactAndDecimal(x1)} (repeated root)`
          : `x = ${formatExactAndDecimal(x1)} and x = ${formatExactAndDecimal(x2)}`;

        let radicalNote = "";
        if (Number.isInteger(a) && Number.isInteger(b) && Number.isInteger(c)) {
          const rad = simplifySquareRoot(disc);
          if (rad && rad.inner > 1) {
            radicalNote = `\n4. Exact simplified radical form: \`x = (${-b} ± ${rad.label}) / ${2 * a}\`.`;
          }
        }

        return {
          category: "Quadratic Equation",
          exactAnswer: ansStr,
          stepsMarkdown: [
            `### Given & Target (${bandLabel})`,
            `Solve \`${a}x² + (${b})x + (${c}) = 0\`.`,
            "",
            "### Step-by-Step Solution",
            `1. Standard form coefficients: \`a = ${a}\`, \`b = ${b}\`, \`c = ${c}\`.`,
            `2. Discriminant \`Δ = b² - 4ac = (${b})² - 4(${a})(${c}) = ${formatExactDecimal(disc)}\`.`,
            `3. Quadratic formula \`x = (-b ± √Δ) / (2a)\` with \`√Δ = ${formatExactDecimal(sqrtD)}\`.${radicalNote}`,
            `4. Roots: \`x₁ = ${formatExactAndDecimal(x1)}\`, \`x₂ = ${formatExactAndDecimal(x2)}\`.`,
            "",
            "### Final Answer",
            `**${ansStr}**`,
          ].join("\n"),
        };
      }
      const real = -b / (2 * a);
      const imag = Math.sqrt(-disc) / (2 * a);
      const complexAns = `x = ${formatExactAndDecimal(real)} ± ${formatExactAndDecimal(imag)}i`;
      return {
        category: "Complex Quadratic Equation",
        exactAnswer: complexAns,
        stepsMarkdown: [
          `### Step-by-Step Solution (${bandLabel})`,
          `1. \`a = ${a}\`, \`b = ${b}\`, \`c = ${c}\`.`,
          `2. Discriminant \`Δ = ${formatExactDecimal(disc)} < 0\`, yielding complex conjugate roots.`,
          "",
          "### Final Answer",
          `**${complexAns}**`,
        ].join("\n"),
      };
    }
  }

  // 3. 2x2 System of linear equations (e.g. "2x + 3y = 13, x - y = 1")
  const sysMatch = normalizedEq.match(
    /([+-]?\s*\d*(?:\.\d+)?)\s*x\s*([+-]\s*\d*(?:\.\d+)?)\s*y\s*=\s*([+-]?\s*\d+(?:\.\d+)?)\s*(?:,|;|and)\s*([+-]?\s*\d*(?:\.\d+)?)\s*x\s*([+-]\s*\d*(?:\.\d+)?)\s*y\s*=\s*([+-]?\s*\d+(?:\.\d+)?)/i
  );
  if (sysMatch) {
    const pC = (s: string) => {
      const t = s.replace(/\s+/g, "");
      return t === "" || t === "+" ? 1 : t === "-" ? -1 : Number(t);
    };
    const a1 = pC(sysMatch[1]);
    const b1 = pC(sysMatch[2]);
    const c1 = Number(sysMatch[3].replace(/\s+/g, ""));
    const a2 = pC(sysMatch[4]);
    const b2 = pC(sysMatch[5]);
    const c2 = Number(sysMatch[6].replace(/\s+/g, ""));
    const det = a1 * b2 - a2 * b1;
    if (Math.abs(det) > 1e-12) {
      const x = (c1 * b2 - c2 * b1) / det;
      const y = (a1 * c2 - a2 * c1) / det;
      const exactAns = `x = ${formatExactAndDecimal(x)}, y = ${formatExactAndDecimal(y)}`;
      return {
        category: "Linear System (2×2)",
        exactAnswer: exactAns,
        stepsMarkdown: [
          `### Given & Target (${bandLabel})`,
          `Solve the 2×2 linear system \`${a1}x + (${b1})y = ${c1}\` and \`${a2}x + (${b2})y = ${c2}\`.`,
          "",
          "### Step-by-Step Solution (Cramer's Rule)",
          `1. Determinant \`D = (${a1})(${b2}) - (${a2})(${b1}) = ${formatExactDecimal(det)}\`.`,
          `2. \`Dx = (${c1})(${b2}) - (${c2})(${b1}) = ${formatExactDecimal(c1 * b2 - c2 * b1)}\` → \`x = ${formatExactAndDecimal(x)}\`.`,
          `3. \`Dy = (${a1})(${c2}) - (${a2})(${c1}) = ${formatExactDecimal(a1 * c2 - a2 * c1)}\` → \`y = ${formatExactAndDecimal(y)}\`.`,
          "",
          "### Final Answer",
          `**${exactAns}**`,
        ].join("\n"),
      };
    }
  }

  // 4. Single linear equation (e.g. "Solve 5x - 9 = 2x + 12" or "3x + 2 = 0")
  const eqSnippet = normalizedEq.match(/([0-9xX+\-.\s]+)=([0-9xX+\-.\s]+)/);
  if (eqSnippet && !normalizedEq.includes("^") && /[xX]/.test(normalizedEq) && !/[yY]/.test(normalizedEq)) {
    const lhs = parseLinearSide(eqSnippet[1]);
    const rhs = parseLinearSide(eqSnippet[2]);
    if (lhs && rhs) {
      const netX = lhs.coeffX - rhs.coeffX;
      const netConst = rhs.constant - lhs.constant;
      if (Math.abs(netX) > 1e-12) {
        const xVal = netConst / netX;
        const exactAns = `x = ${formatExactAndDecimal(xVal)}`;
        return {
          category: "Linear Equation",
          exactAnswer: exactAns,
          stepsMarkdown: [
            `### Given & Target (${bandLabel})`,
            `Solve \`${eqSnippet[1].trim()} = ${eqSnippet[2].trim()}\` for \`x\`.`,
            "",
            "### Step-by-Step Solution",
            `1. Collect \`x\` terms on the left: \`(${formatExactDecimal(lhs.coeffX)} - ${formatExactDecimal(rhs.coeffX)})x = ${formatExactDecimal(netX)}x\`.`,
            `2. Collect constants on the right: \`${formatExactDecimal(rhs.constant)} - (${formatExactDecimal(lhs.constant)}) = ${formatExactDecimal(netConst)}\`.`,
            `3. Divide exactly: \`x = ${formatExactDecimal(netConst)} / ${formatExactDecimal(netX)} = ${formatExactAndDecimal(xVal)}\`.`,
            "",
            "### Final Answer",
            `**${exactAns}**`,
          ].join("\n"),
        };
      }
    }
  }

  // 5. Definite & Indefinite Integrals
  const intMatch = normalizedEq.match(
    /(?:definite\s+integral(?:\s+of)?|integrate|integral(?:\s+of)?)\s*\(?([0-9xX^+\-.\s]+?)\)?(?:\s*dx)?(?:\s+from\s+([+-]?\d+(?:\.\d+)?)\s+to\s+([+-]?\d+(?:\.\d+)?))?$/i
  );
  if (intMatch) {
    const terms = parsePolynomialTerms(intMatch[1]);
    if (terms && terms.every((t) => t.exp !== -1)) {
      const antiTerms = terms.map((t) => ({ coeff: t.coeff / (t.exp + 1), exp: t.exp + 1 }));
      const antiExpr = formatPolynomial(antiTerms);

      if (intMatch[2] !== undefined && intMatch[3] !== undefined) {
        const low = Number(intMatch[2]);
        const high = Number(intMatch[3]);
        const evalAt = (x: number) => antiTerms.reduce((s, t) => s + t.coeff * Math.pow(x, t.exp), 0);
        const definiteVal = evalAt(high) - evalAt(low);
        const exactAns = formatExactAndDecimal(definiteVal);
        return {
          category: "Definite Integral",
          exactAnswer: exactAns,
          stepsMarkdown: [
            `### Definite Integration (${bandLabel})`,
            `1. Antiderivative: \`F(x) = ${antiExpr}\`.`,
            `2. Evaluate bounds: \`F(${high}) - F(${low}) = ${formatExactDecimal(evalAt(high))} - (${formatExactDecimal(evalAt(low))})\`.`,
            "",
            "### Final Answer",
            `**${exactAns}**`,
          ].join("\n"),
        };
      }

      return {
        category: "Indefinite Integral",
        exactAnswer: `${antiExpr} + C`,
        stepsMarkdown: [
          `### Calculus Power Rule Integration (${bandLabel})`,
          `1. Apply \`∫ c·x^n dx = (c / (n + 1))·x^(n + 1)\` term by term.`,
          "",
          "### Final Answer",
          `**${antiExpr} + C**`,
        ].join("\n"),
      };
    }
  }

  // 6. Polynomial derivative + point evaluation
  const derivMatch = normalizedEq.match(
    /(?:derivative(?:\s+of)?(?:\s+d\/dx)?|d\/dx)\s*(?:of)?\s*\(?([0-9xX^+\-.\s]+?)\)?(?=\s+(?:at|evaluate|and|when)\b|\)|$)/i
  );
  if (derivMatch) {
    const parsedTerms = parsePolynomialTerms(derivMatch[1]);
    const derivTerms = parsedTerms
      ? parsedTerms.filter((t) => t.exp !== 0).map((t) => ({ coeff: t.coeff * t.exp, exp: t.exp - 1 }))
      : [];
    if (derivTerms.length > 0) {
      const expr = formatPolynomial(derivTerms);
      const evalMatch = normalizedEq.match(/at\s+x\s*=\s*([+-]?\d+(?:\.\d+)?)/i);
      if (evalMatch) {
        const x0 = Number(evalMatch[1]);
        const val = derivTerms.reduce((s, t) => s + t.coeff * Math.pow(x0, t.exp), 0);
        const exactVal = formatExactAndDecimal(val);
        return {
          category: "Derivative Evaluation",
          exactAnswer: `f'(${x0}) = ${exactVal} (with f'(x) = ${expr})`,
          stepsMarkdown: [
            `### Calculus Power Rule (${bandLabel})`,
            `1. Apply \`d/dx(c·x^n) = c·n·x^(n-1)\` term by term.`,
            `2. Derivative expression: \`f'(x) = ${expr}\`.`,
            `3. Substitute \`x = ${x0}\`: \`f'(${x0}) = ${exactVal}\`.`,
            "",
            "### Final Answer",
            `**f'(${x0}) = ${exactVal}** (where \`f'(x) = ${expr}\`)`,
          ].join("\n"),
        };
      }

      return {
        category: "Symbolic Derivative",
        exactAnswer: `f'(x) = ${expr}`,
        stepsMarkdown: [
          `### Calculus Power Rule (${bandLabel})`,
          `1. Apply \`d/dx(c·x^n) = c·n·x^(n-1)\` term by term.`,
          `2. Constant terms differentiate to \`0\`.`,
          "",
          "### Final Answer",
          `**f'(x) = ${expr}**`,
        ].join("\n"),
      };
    }
  }

  // 7. Statistics: mean, median, variance, standard deviation of number list
  const statsMatch = trimmed.match(
    /\b(?:mean|average|median|variance|std\s*dev|standard\s+deviation)\b(?:\s*(?:,|and)\s*(?:mean|average|median|variance|std\s*dev|standard\s+deviation))*\s*(?:of|for|:)\s*(-?\d+(?:\.\d+)?(?:\s*,\s*-?\d+(?:\.\d+)?|\s+-?\d+(?:\.\d+)?)+)/i
  );
  if (statsMatch) {
    const nums = statsMatch[1]
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter((s) => /^-?\d+(?:\.\d+)?$/.test(s))
      .map((s) => Number(s))
      .filter((n) => Number.isFinite(n));
    if (nums.length >= 2) {
      const sorted = [...nums].sort((a, b) => a - b);
      const n = nums.length;
      const sum = nums.reduce((acc, v) => acc + v, 0);
      const mean = sum / n;
      const median =
        n % 2 === 1 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
      const sqDiff = nums.reduce((acc, v) => acc + (v - mean) ** 2, 0);
      const popVar = sqDiff / n;
      const popStd = Math.sqrt(popVar);
      const sampStd = Math.sqrt(sqDiff / (n - 1));
      const exactAns = `Mean = ${formatExactAndDecimal(mean)}, Median = ${formatExactAndDecimal(
        median
      )}, Population SD (σ) = ${formatExactDecimal(popStd)}`;
      return {
        category: "Statistics",
        exactAnswer: exactAns,
        stepsMarkdown: [
          `### Descriptive Statistics (${bandLabel})`,
          `1. Count \`n = ${n}\`, Sum \`Σx = ${formatExactDecimal(sum)}\`.`,
          `2. Exact Mean \`μ = ${formatExactAndDecimal(mean)}\`, Median = **${formatExactAndDecimal(median)}**.`,
          `3. Population Variance \`σ² = ${formatExactAndDecimal(popVar)}\`, Population Std Dev \`σ = ${formatExactDecimal(popStd)}\` (Sample Std Dev \`s = ${formatExactDecimal(sampStd)}\`).`,
          "",
          "### Final Answer",
          `**${exactAns}**`,
        ].join("\n"),
      };
    }
  }

  // 8. LCM & HCF / GCD
  const lcmMatch = trimmed.match(/(?:lcm|hcf|gcd)[^\d]*(\d+)[^\d]+(\d+)/i);
  if (lcmMatch) {
    const a = Number(lcmMatch[1]);
    const b = Number(lcmMatch[2]);
    const hcfVal = gcdInt(a, b);
    const lcmVal = lcmInt(a, b);
    const exactAns = `HCF = ${hcfVal}, LCM = ${lcmVal}`;
    return {
      category: "Number Theory (HCF & LCM)",
      exactAnswer: exactAns,
      stepsMarkdown: [
        `### Given & Target (${bandLabel})`,
        `Find the HCF (GCD) and LCM of **${a}** and **${b}**.`,
        "",
        "### Step-by-Step Solution",
        `1. Euclidean algorithm: greatest common divisor of ${a} and ${b} is **${hcfVal}**.`,
        `2. Identity: \`LCM(a, b) = (a × b) / HCF(a, b) = ${a * b} / ${hcfVal} = ${lcmVal}\`.`,
        "",
        "### Final Answer",
        `**HCF = ${hcfVal}**, **LCM = ${lcmVal}**`,
      ].join("\n"),
    };
  }

  // 9. Base conversions (Binary <-> Decimal <-> Hexadecimal)
  const binMatch = trimmed.match(/binary\s+([01]+)/i);
  if (binMatch && /decimal|hex/i.test(trimmed)) {
    const bits = binMatch[1];
    const dec = parseInt(bits, 2);
    const hex = dec.toString(16).toUpperCase();
    const terms = bits
      .split("")
      .map((bit, idx) => `${bit}×2^${bits.length - 1 - idx}`)
      .join(" + ");
    return {
      category: "Base Conversion",
      exactAnswer: `${bits}₂ = ${dec}₁₀ (0x${hex})`,
      stepsMarkdown: [
        `### Step-by-Step Conversion (${bandLabel})`,
        `1. Expand each binary bit cleanly: \`${bits}₂ = ${terms}\`.`,
        `2. Sum powers of 2: **${dec}₁₀** (Hexadecimal: **0x${hex}**).`,
        "",
        "### Final Answer",
        `**${bits}₂ = ${dec}₁₀**`,
      ].join("\n"),
    };
  }

  // 9b. Decimal -> Binary / Hexadecimal or Hex -> Decimal
  const decToBaseMatch = trimmed.match(/(?:convert\s+)?(\d+)\s+(?:to|in|into)\s+(binary|hex|hexadecimal|octal)\b/i);
  if (decToBaseMatch) {
    const n = Number(decToBaseMatch[1]);
    const targetBase = decToBaseMatch[2].toLowerCase();
    if (Number.isInteger(n) && n >= 0 && n <= 1e12) {
      const bin = n.toString(2);
      const hex = n.toString(16).toUpperCase();
      const oct = n.toString(8);
      const primary = targetBase.startsWith("hex")
        ? `0x${hex}`
        : targetBase === "octal"
        ? `${oct}₈`
        : `${bin}₂`;
      const exactAns = `${n}₁₀ = ${primary} (Bin: ${bin}₂, Hex: 0x${hex})`;
      return {
        category: "Base Conversion",
        exactAnswer: exactAns,
        stepsMarkdown: [
          `### Step-by-Step Conversion (${bandLabel})`,
          `1. Divide \`${n}\` repeatedly by the target radix and read remainders bottom-to-top.`,
          `2. Binary: **${bin}₂**, Octal: **${oct}₈**, Hexadecimal: **0x${hex}**.`,
          "",
          "### Final Answer",
          `**${exactAns}**`,
        ].join("\n"),
      };
    }
  }

  const hexToDecMatch = trimmed.match(/\b0x([0-9a-f]+)\b/i);
  if (hexToDecMatch) {
    const hex = hexToDecMatch[1].toUpperCase();
    const dec = parseInt(hex, 16);
    if (Number.isFinite(dec)) {
      return {
        category: "Hexadecimal Conversion",
        exactAnswer: `0x${hex} = ${dec}₁₀`,
        stepsMarkdown: [
          `### Hexadecimal to Decimal (${bandLabel})`,
          `Expand \`0x${hex}\` in powers of 16 to obtain **${dec}₁₀**.`,
        ].join("\n"),
      };
    }
  }

  // 9c. 2x2 Matrix Determinant e.g. "determinant of [[2,3],[1,4]]"
  const det2x2Match = trimmed.match(
    /(?:det|determinant)[^\[]*\[\s*\[\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)\s*\]\s*,\s*\[\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)\s*\]\s*\]/i
  );
  if (det2x2Match) {
    const a = Number(det2x2Match[1]);
    const b = Number(det2x2Match[2]);
    const c = Number(det2x2Match[3]);
    const d = Number(det2x2Match[4]);
    const detVal = a * d - b * c;
    const exactAns = formatExactAndDecimal(detVal);
    return {
      category: "Matrix Determinant (2×2)",
      exactAnswer: `det = ${exactAns}`,
      stepsMarkdown: [
        `### 2×2 Matrix Determinant (${bandLabel})`,
        `1. Compute \`det = a·d - b·c = (${a})(${d}) - (${b})(${c}) = ${formatExactDecimal(a * d)} - ${formatExactDecimal(b * c)}\`.`,
        `2. Determinant = **${exactAns}** (${Math.abs(detVal) < 1e-12 ? "singular / non-invertible" : "invertible"}).`,
      ].join("\n"),
    };
  }

  // 9d. Prime Factorization & Primality check
  const primeMatch = trimmed.match(/\b(?:prime\s+factors?(?:\s+of)?|factorize)\s+(\d+)\b/i);
  if (primeMatch) {
    const orig = Number(primeMatch[1]);
    if (Number.isInteger(orig) && orig >= 2 && orig <= 1e12) {
      let rem = orig;
      const counts = new Map<number, number>();
      for (let d = 2; d * d <= rem; d += d === 2 ? 1 : 2) {
        while (rem % d === 0) {
          counts.set(d, (counts.get(d) || 0) + 1);
          rem /= d;
        }
      }
      if (rem > 1) counts.set(rem, (counts.get(rem) || 0) + 1);
      const expr = Array.from(counts.entries())
        .map(([p, e]) => (e > 1 ? `${p}^${e}` : String(p)))
        .join(" × ");
      const isPrime = counts.size === 1 && counts.get(orig) === 1;
      const exactAns = `${orig} = ${expr}${isPrime ? " (Prime)" : ""}`;
      return {
        category: "Prime Factorization",
        exactAnswer: exactAns,
        stepsMarkdown: [
          `### Fundamental Theorem of Arithmetic (${bandLabel})`,
          `1. Divide \`${orig}\` successively by smallest prime divisors.`,
          `2. Exact prime factorization: **${exactAns}**.`,
        ].join("\n"),
      };
    }
  }

  // 9e. 2D Distance & Slope between points (x1, y1) and (x2, y2)
  const distMatch = trimmed.match(
    /\b(?:distance|slope|midpoint)\b[^()]*\(\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)\s*\)[^()]*\(\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)\s*\)/i
  );
  if (distMatch) {
    const x1 = Number(distMatch[1]);
    const y1 = Number(distMatch[2]);
    const x2 = Number(distMatch[3]);
    const y2 = Number(distMatch[4]);
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dSq = dx * dx + dy * dy;
    const dist = Math.sqrt(dSq);
    const rad = Number.isInteger(dSq) ? simplifySquareRoot(dSq) : null;
    const distLabel = rad && rad.inner > 1 ? `${rad.label} (= ${formatExactDecimal(dist)})` : formatExactAndDecimal(dist);
    const slopeStr = Math.abs(dx) < 1e-12 ? "undefined (vertical)" : formatExactAndDecimal(dy / dx);
    const exactAns = `Distance = ${distLabel}, Slope = ${slopeStr}, Midpoint = (${formatExactDecimal((x1 + x2) / 2)}, ${formatExactDecimal((y1 + y2) / 2)})`;
    return {
      category: "Coordinate Geometry",
      exactAnswer: exactAns,
      stepsMarkdown: [
        `### Coordinate Geometry (${bandLabel})`,
        `1. \`Δx = ${dx}\`, \`Δy = ${dy}\`, \`Δx² + Δy² = ${formatExactDecimal(dSq)}\`.`,
        `2. Euclidean distance = **${distLabel}**.`,
        `3. Slope \`m = Δy/Δx = ${slopeStr}\`, Midpoint = **(${formatExactDecimal((x1 + x2) / 2)}, ${formatExactDecimal((y1 + y2) / 2)})**.`,
      ].join("\n"),
    };
  }

  // 10. Simplified Radical query & natural-language sqrt/cbrt/factorial
  const nlUnaryMatch = trimmed.match(
    /^(?:what\s+is|calculate|compute|evaluate|find|simplify)?\s*(?:the\s+)?(square\s+root|cube\s+root|factorial)\s+(?:of\s+)?(\d+(?:\.\d+)?)\s*\??$/i
  );
  if (nlUnaryMatch) {
    const kind = nlUnaryMatch[1].toLowerCase();
    const num = Number(nlUnaryMatch[2]);
    if (kind.startsWith("square") && Number.isInteger(num) && num >= 0) {
      const simplified = simplifySquareRoot(num);
      if (simplified) {
        const dec = formatExactDecimal(Math.sqrt(num));
        const exactAns = simplified.inner === 1 ? simplified.label : `${simplified.label} (= ${dec})`;
        return {
          category: "Exact Radical",
          exactAnswer: exactAns,
          stepsMarkdown: `### Square Root (${bandLabel})\n**√${num} = ${exactAns}**`,
        };
      }
    }
    if (kind.startsWith("cube") && num >= 0) {
      const cbrtVal = Math.cbrt(num);
      const exactAns = formatExactAndDecimal(cbrtVal);
      return {
        category: "Cube Root",
        exactAnswer: exactAns,
        stepsMarkdown: `### Cube Root (${bandLabel})\n**∛${num} = ${exactAns}**`,
      };
    }
    if (kind === "factorial" && Number.isInteger(num) && num >= 0 && num <= 170) {
      const fVal = factorialExact(num);
      return {
        category: "Factorial",
        exactAnswer: `${num}! = ${fVal}`,
        stepsMarkdown: `### Factorial (${bandLabel})\n**${num}! = ${fVal}**`,
      };
    }
  }

  const sqrtIntMatch = trimmed.match(/^(?:what is|calculate|evaluate|simplify)?\s*(?:sqrt|√)\s*\(?\s*(\d+)\s*\)?\s*\??$/i);
  if (sqrtIntMatch) {
    const n = Number(sqrtIntMatch[1]);
    const simplified = simplifySquareRoot(n);
    if (simplified) {
      const dec = formatExactDecimal(Math.sqrt(n));
      const exactAns =
        simplified.inner === 1 ? simplified.label : `${simplified.label} (= ${dec})`;
      return {
        category: "Exact Radical",
        exactAnswer: exactAns,
        stepsMarkdown: [
          `### Exact Radical Simplification (${bandLabel})`,
          `1. Factor perfect squares out of \`√${n}\`.`,
          `2. Exact radical: **${simplified.label}** (decimal: **${dec}**).`,
          "",
          "### Final Answer",
          `**${exactAns}**`,
        ].join("\n"),
      };
    }
  }

  // 11. Percentage problem ("15% of 240")
  const pctMatch = trimmed.match(/(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)/i);
  if (pctMatch) {
    const pct = Number(pctMatch[1]);
    const total = Number(pctMatch[2]);
    const ans = (pct / 100) * total;
    const exactAns = formatExactAndDecimal(ans);
    return {
      category: "Percentage",
      exactAnswer: exactAns,
      stepsMarkdown: [
        `### Step-by-Step Solution (${bandLabel})`,
        `1. Fraction form: \`${pct}% = ${pct}/100 = ${formatExactDecimal(pct / 100)}\`.`,
        `2. Multiply by \`${total}\`: \`${exactAns}\`.`,
        "",
        "### Final Answer",
        `**${exactAns}**`,
      ].join("\n"),
    };
  }

  // 12. Pure mathematical / scientific expression (safe evaluator)
  const arithmeticCandidate = normalizedEq
    .replace(/^(?:please\s+)?(?:calculate|compute|evaluate|solve|find|simplify|what\s+is|exact\s+value\s+of)\s+/i, "")
    .replace(/\?+$/g, "")
    .trim();
  const numericResult = evaluateSafeArithmetic(arithmeticCandidate);
  if (numericResult !== null) {
    const exactAns = formatExactAndDecimal(numericResult);
    return {
      category: "Exact Arithmetic Evaluation",
      exactAnswer: exactAns,
      stepsMarkdown: [
        `### Exact Arithmetic & Scientific Evaluation (${bandLabel})`,
        `1. Parse \`${arithmeticCandidate}\` using exact PEMDAS precedence and full IEEE-754 cleanup.`,
        `2. Exact value: **${exactAns}**.`,
        "",
        "### Final Answer",
        `**${exactAns}**`,
      ].join("\n"),
    };
  }

  return null;
}

/**
 * Deterministically solves common arithmetic, algebra, number theory, base conversion,
 * physics formula, combinatorics, statistics, and calculus problems offline with full worked steps.
 */
export function solveLocallyWithSteps(
  problem: string,
  level: AcademicLevelId = "class-9-10",
  domain = "General"
): string {
  const band = getAcademicBand(level);
  const computed = tryComputeExactGroundTruth(problem, band.shortLabel);
  if (computed) {
    return computed.stepsMarkdown;
  }

  return [
    `### Guided Problem Breakdown (${band.title} • ${domain})`,
    `**Problem:** ${problem.trim()}`,
    "",
    "### Structured Solving Method",
    `1. **Given & Unknowns:** Extract every known quantity, unit, boundary condition, and target output at the **${band.shortLabel}** rigor level.`,
    "2. **Core Principle:** Identify the governing identity, physical conservation law, algorithm invariant, or mathematical theorem.",
    "3. **Step-by-Step Derivation:** Express the unknown symbolically first, simplify, substitute values cleanly, and verify dimensions or edge cases.",
    "",
    "*Note: Enable Live Google Gemini (already linked on Auto Mode) or ChatGPT for full custom symbolic derivations and word-problem proofs.*",
  ].join("\n");
}

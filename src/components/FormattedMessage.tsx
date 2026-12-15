"use client";

import React from "react";

const SUPERSCRIPT_DIGITS: Record<string, string> = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
  n: "ⁿ",
  "-": "⁻",
  "+": "⁺",
};

function formatMatrixEnvironment(kind: string, body: string): string {
  const rows = body
    .split(/\\\\(?:\[\d+(?:pt|px|em)\])?/g)
    .map((r) => r.trim())
    .filter(Boolean);
  if (rows.length === 0) return "";
  if (kind === "aligned" || kind === "align" || kind === "align*") {
    return rows.map((r) => r.replace(/&/g, " ")).join("\n");
  }
  const open = kind === "vmatrix" || kind === "Vmatrix" ? "|" : "[";
  const close = kind === "vmatrix" || kind === "Vmatrix" ? "|" : "]";
  return rows
    .map((r) => `${open} ${r.split("&").map((c) => c.trim()).join("   ")} ${close}`)
    .join("\n");
}

function toReadableMathExpression(raw: string): string {
  let text = raw
    .replace(/[\u202f\u2009\u200a\u200b\u00a0]/g, " ")
    .replace(/\u2011/g, "-")
    .replace(
      /\\begin\{(pmatrix|bmatrix|vmatrix|Vmatrix|matrix|aligned|align\*?)\}([\s\S]*?)\\end\{\1\}/g,
      (_m, kind: string, body: string) => formatMatrixEnvironment(kind, body)
    )
    .replace(/\\text\{([^{}]*)\}/g, " $1 ")
    .replace(/\\mathrm\{([^{}]*)\}/g, "$1")
    .replace(/\\mathbf\{([^{}]*)\}/g, "$1")
    .replace(/\\sqrt\{([^{}]+)\}/g, "√($1)")
    .replace(/\\(?:ge|geq)\b/g, " ≥ ")
    .replace(/\\(?:le|leq)\b/g, " ≤ ")
    .replace(/\\(?:neq|ne)\b/g, " ≠ ")
    .replace(/\\approx\b/g, " ≈ ")
    .replace(/\\equiv\b/g, " ≡ ")
    .replace(/\\(?:neg|lnot)\b/g, "¬")
    .replace(/\\(?:land|wedge)\b/g, " ∧ ")
    .replace(/\\(?:lor|vee)\b/g, " ∨ ")
    .replace(/\\cdot\b/g, " · ")
    .replace(/\\times\b/g, " × ")
    .replace(/\\div\b/g, " ÷ ")
    .replace(/\\pm\b/g, " ± ")
    .replace(/\\infty\b/g, "∞")
    .replace(/\\pi\b/g, "π")
    .replace(/\\theta\b/g, "θ")
    .replace(/\\alpha\b/g, "α")
    .replace(/\\beta\b/g, "β")
    .replace(/\\Delta\b/g, "Δ")
    .replace(/\\sum\b/g, "Σ")
    .replace(/\\(?:rightarrow|to)\b/g, " → ")
    .replace(/\\(?:implies|Rightarrow)\b/g, " ⇒ ")
    .replace(/\\(?:leftrightarrow|iff)\b/g, " ↔ ")
    .replace(/\\forall\b/g, "∀")
    .replace(/\\exists\b/g, "∃")
    .replace(/\\in\b/g, "∈")
    .replace(/\\notin\b/g, "∉")
    .replace(/\\oint\b/g, "∮")
    .replace(/\\int\b/g, "∫")
    .replace(/\\(?:displaystyle|textstyle|scriptstyle)\b/g, "")
    .replace(/\\quad|\\qquad|\\[,;:! ]/g, " ")
    .replace(/\\left|\\right/g, "")
    .replace(/\\\\(?:\[\d+(?:pt|px|em)\])?/g, "\n");

  text = text
    .replace(/_\{([^{}]+)\}/g, "_$1")
    .replace(/\^\{([0-9n+-]+)\}|\^([0-9n])/g, (_m, g1?: string, g2?: string) => {
      const seq = g1 || g2 || "";
      return seq
        .split("")
        .map((ch) => SUPERSCRIPT_DIGITS[ch] || ch)
        .join("");
    });

  for (let pass = 0; pass < 4; pass++) {
    text = text
      .replace(/\\boxed\{((?:[^{}]|\{[^{}]*\})+)\}/g, "$1")
      .replace(
        /\\(?:d|t)?frac\{((?:[^{}]|\{[^{}]*\})+)\}\{((?:[^{}]|\{[^{}]*\})+)\}/g,
        "($1)/($2)"
      )
      .replace(/\\(?:d|t)?frac\s*([A-Za-z0-9_³²¹⁰⁺⁻]+)\s*([A-Za-z0-9_³²¹⁰⁺⁻]+)/g, "($1)/($2)")
      .replace(/\\sqrt\{((?:[^{}]|\{[^{}]*\})+)\}/g, "√($1)");
  }

  return text
    .replace(/[{}]/g, "")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function replaceDelimitedMathSafely(
  input: string,
  pattern: RegExp,
  extractor: (...args: string[]) => string
): string {
  return input.replace(pattern, (...fullArgs) => {
    const matchStr = fullArgs[0] as string;
    const offset = fullArgs[fullArgs.length - 2] as number;
    const source = fullArgs[fullArgs.length - 1] as string;
    const expr = toReadableMathExpression(extractor(...fullArgs));
    if (!expr) return "";

    const prevChar = offset > 0 ? source[offset - 1] : "";
    const nextChar =
      offset + matchStr.length < source.length
        ? source[offset + matchStr.length]
        : "";

    const needsLeadSpace = Boolean(prevChar && /[A-Za-z0-9]/.test(prevChar));
    const needsTrailSpace = Boolean(nextChar && /[A-Za-z0-9]/.test(nextChar));
    return `${needsLeadSpace ? " " : ""}${expr}${needsTrailSpace ? " " : ""}`;
  });
}

/**
 * Converts any LaTeX display/inline math and thin Unicode spaces into clean
 * readable Markdown tables, formula cards, and properly spaced symbols.
 */
function normalizeReadableTutorMarkdown(raw: string): string {
  const preservedCode: string[] = [];
  const stashCode = (match: string): string => {
    const token = `\uE000MCODE${preservedCode.length}\uE001`;
    preservedCode.push(match);
    return token;
  };

  let out = raw
    .replace(/[\u202f\u2009\u200a\u200b\u00a0]/g, " ")
    .replace(/\u2011/g, "-")
    .replace(/\r\n/g, "\n")
    .replace(/```[\s\S]*?```/g, stashCode)
    .replace(/`[^`\n]+`/g, stashCode);

  // Render piecewise \begin{cases}...\end{cases} as clear structured bullet lines
  out = out.replace(
    /(?:\\\[\s*|\\\(\s*|\$\$\s*)?([A-Za-z0-9_()+\-*/\s]*=\s*)?\\begin\{cases\}([\s\S]*?)\\end\{cases\}(?:\s*\\\]|\s*\\\)|\s*\$\$)?/g,
    (_match, lhs: string | undefined, body: string) => {
      const cleanLhs = lhs ? toReadableMathExpression(lhs) : "";
      const branches = body
        .split(/\\\\(?:\[\d+(?:pt|px|em)\])?/g)
        .map((row) => row.trim())
        .filter(Boolean)
        .map((row) => {
          const [exprPart, condPart] = row.split("&").map((s) => toReadableMathExpression(s || ""));
          return condPart ? `- ${exprPart}   (${condPart})` : `- ${exprPart}`;
        });
      const header = cleanLhs ? `[[FORMULA_CARD_START]]\n${cleanLhs}\n` : `[[FORMULA_CARD_START]]\n`;
      return `\n${header}${branches.join("\n")}\n[[FORMULA_CARD_END]]\n`;
    }
  );

  // Convert remaining display \[...\] or $$...$$ into styled formula card
  out = out.replace(/\\\[([\s\S]*?)\\\]|\$\$([\s\S]*?)\$\$/g, (_m, a?: string, b?: string) => {
    const inner = toReadableMathExpression((a ?? b ?? "").trim());
    if (!inner) return "";
    return `\n[[FORMULA_CARD_START]]\n${inner}\n[[FORMULA_CARD_END]]\n`;
  });

  // Also convert any bare \begin{pmatrix/bmatrix/vmatrix} blocks outside delimiters
  out = out.replace(
    /\\begin\{(pmatrix|bmatrix|vmatrix|Vmatrix|matrix|aligned|align\*?)\}([\s\S]*?)\\end\{\1\}/g,
    (_m, kind: string, body: string) =>
      `\n[[FORMULA_CARD_START]]\n${toReadableMathExpression(formatMatrixEnvironment(kind, body))}\n[[FORMULA_CARD_END]]\n`
  );

  // Convert inline \(...\) and single-dollar inline math $...$ while preserving surrounding word spaces
  out = replaceDelimitedMathSafely(out, /\\\(([\s\S]*?)\\\)/g, (_m, inner) => inner);
  out = replaceDelimitedMathSafely(
    out,
    /\$(?!\d+(?:\.\d+)?\b)([^$\n]+)\$/g,
    (_m, inner) => inner
  );

  // Clean stray raw TeX tokens outside delimiters as well
  out = out
    .replace(/\\text\{([^{}]*)\}/g, " $1 ")
    .replace(/_\{([^{}]+)\}/g, "_$1")
    .replace(/\^\{([0-9n+-]+)\}|\^([0-9n])/g, (_m, g1?: string, g2?: string) => {
      const seq = g1 || g2 || "";
      return seq
        .split("")
        .map((ch) => SUPERSCRIPT_DIGITS[ch] || ch)
        .join("");
    })
    .replace(/\\boxed\{((?:[^{}]|\{[^{}]*\})+)\}/g, "$1")
    .replace(
      /\\(?:d|t)?frac\{((?:[^{}]|\{[^{}]*\})+)\}\{((?:[^{}]|\{[^{}]*\})+)\}/g,
      "($1)/($2)"
    )
    .replace(
      /\\(?:d|t)?frac\{((?:[^{}]|\{[^{}]*\})+)\}\{((?:[^{}]|\{[^{}]*\})+)\}/g,
      "($1)/($2)"
    )
    .replace(/\\sqrt\{((?:[^{}]|\{[^{}]*\})+)\}/g, "√($1)")
    .replace(/\\(?:ge|geq)\b/g, " ≥ ")
    .replace(/\\(?:le|leq)\b/g, " ≤ ")
    .replace(/\\(?:neq|ne)\b/g, " ≠ ")
    .replace(/\\approx\b/g, " ≈ ")
    .replace(/\\equiv\b/g, " ≡ ")
    .replace(/\\(?:neg|lnot)\b/g, "¬")
    .replace(/\\(?:land|wedge)\b/g, " ∧ ")
    .replace(/\\(?:lor|vee)\b/g, " ∨ ")
    .replace(/\\forall\b/g, "∀")
    .replace(/\\exists\b/g, "∃")
    .replace(/\\in\b/g, "∈")
    .replace(/\\notin\b/g, "∉")
    .replace(/\\pm\b/g, " ± ")
    .replace(/\\Delta\b/g, "Δ")
    .replace(/\\cdot\b/g, " · ")
    .replace(/\\times\b/g, " × ")
    .replace(/\\quad|\\qquad|\\[,;:!]/g, " ")
    .replace(/\\left|\\right/g, "")
    .replace(/\\(?:implies|Rightarrow)\b/g, " ⇒ ")
    .replace(/\\(?:to|rightarrow)\b/g, " → ")
    .replace(/\\oint\b/g, "∮")
    .replace(/\\int\b/g, "∫")
    .replace(/\\(?:displaystyle|textstyle|scriptstyle)\b/g, "");

  return out.replace(/\uE000MCODE(\d+)\uE001/g, (_m, idx: string) => {
    return preservedCode[Number(idx)] ?? "";
  });
}

function renderCodeAndPlain(text: string, dark: boolean, keyPrefix: string): React.ReactNode[] {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((chunk, i) => {
    if (chunk.startsWith("`") && chunk.endsWith("`") && chunk.length > 2) {
      return (
        <code
          key={`${keyPrefix}-${i}`}
          className={`rounded px-1.5 py-0.5 font-mono text-[11px] ${
            dark ? "bg-slate-800/90 text-cyan-300" : "bg-slate-200 text-indigo-700"
          }`}
        >
          {chunk.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={`${keyPrefix}-${i}`}>{chunk}</React.Fragment>;
  });
}

function renderInline(text: string, dark: boolean): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return tokens.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold">
          {renderCodeAndPlain(part.slice(2, -2), dark, `b${idx}`)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {renderCodeAndPlain(part.slice(1, -1), dark, `i${idx}`)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className={`rounded px-1.5 py-0.5 font-mono text-[11px] ${
            dark ? "bg-slate-800/90 text-cyan-300" : "bg-slate-200 text-indigo-700"
          }`}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function isPipeTableRow(line: string): boolean {
  const t = line.trim();
  return t.startsWith("|") && t.endsWith("|") && t.length >= 3 && t.includes("|");
}

function isPipeSeparatorRow(line: string): boolean {
  const t = line.trim();
  return /^\|[\s:|-]+\|$/.test(t) && t.includes("-");
}

function parsePipeCells(line: string): string[] {
  const trimmed = line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .replace(/([A-Za-z0-9₀-₉])\|([A-Za-z0-9₀-₉])/g, "$1∣$2");
  return trimmed.split("|").map((cell) => cell.trim());
}

type LineBlockSegment =
  | { kind: "line"; line: string }
  | { kind: "table"; headers: string[]; rows: string[][] };

function groupTablesAndLines(block: string): LineBlockSegment[] {
  const lines = block.split("\n");
  const segments: LineBlockSegment[] = [];
  let i = 0;

  while (i < lines.length) {
    if (isPipeTableRow(lines[i])) {
      const tableLines: string[] = [];
      while (i < lines.length && isPipeTableRow(lines[i])) {
        tableLines.push(lines[i]);
        i += 1;
      }

      if (tableLines.length >= 2) {
        const headers = parsePipeCells(tableLines[0]);
        const bodyStart = isPipeSeparatorRow(tableLines[1]) ? 2 : 1;
        const rows = tableLines
          .slice(bodyStart)
          .filter((r) => !isPipeSeparatorRow(r))
          .map(parsePipeCells);

        if (headers.length > 0 && rows.length > 0) {
          segments.push({ kind: "table", headers, rows });
          continue;
        }
      }

      for (const rawLine of tableLines) {
        segments.push({ kind: "line", line: rawLine });
      }
      continue;
    }

    segments.push({ kind: "line", line: lines[i] });
    i += 1;
  }

  return segments;
}

export function FormattedMessage({
  content,
  dark,
}: {
  content: string;
  dark: boolean;
}) {
  const normalized = normalizeReadableTutorMarkdown(content);
  const blocks = normalized.split(/(```[\s\S]*?```|\[\[FORMULA_CARD_START\]\][\s\S]*?\[\[FORMULA_CARD_END\]\])/g);

  return (
    <div className="min-w-0 max-w-full space-y-2 break-words text-[13px] sm:text-xs leading-relaxed">
      {blocks.map((block, bIdx) => {
        if (block.startsWith("```") && block.endsWith("```")) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, "");
          return (
            <pre
              key={bIdx}
              className={`max-w-full overflow-x-auto rounded-lg border p-3 font-mono text-[11px] ${
                dark
                  ? "border-slate-700 bg-slate-950/90 text-emerald-300"
                  : "border-slate-300 bg-slate-900 text-emerald-300"
              }`}
            >
              <code>{inner.trim()}</code>
            </pre>
          );
        }

        if (block.startsWith("[[FORMULA_CARD_START]]") && block.endsWith("[[FORMULA_CARD_END]]")) {
          const inner = block
            .replace("[[FORMULA_CARD_START]]", "")
            .replace("[[FORMULA_CARD_END]]", "")
            .trim();
          return (
            <div
              key={bIdx}
              className={`max-w-full overflow-x-auto rounded-xl border px-3.5 py-2.5 font-mono text-xs whitespace-pre-wrap ${
                dark
                  ? "border-[#38BDF8]/30 bg-[#080B12]/75 text-[#38BDF8]"
                  : "border-blue-300 bg-blue-50 text-slate-900"
              }`}
            >
              {inner}
            </div>
          );
        }

        const segments = groupTablesAndLines(block);
        return (
          <div key={bIdx} className="space-y-1.5">
            {segments.map((seg, sIdx) => {
              if (seg.kind === "table") {
                return (
                  <div
                    key={sIdx}
                    className={`my-2 w-full max-w-full overflow-x-auto rounded-xl border ${
                      dark
                        ? "border-white/15 bg-[#080B12]/65"
                        : "border-slate-300 bg-white/80"
                    }`}
                  >
                    <table className="w-full border-collapse text-left font-mono text-[11px]">
                      <thead>
                        <tr
                          className={
                            dark
                              ? "border-b border-white/15 bg-[#56E2C5]/10 text-[#56E2C5]"
                              : "border-b border-slate-200 bg-teal-50 text-teal-900"
                          }
                        >
                          {seg.headers.map((h, hIdx) => (
                            <th key={hIdx} className="whitespace-nowrap px-3 py-2 font-semibold">
                              {renderInline(h, dark)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {seg.rows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className={
                              dark
                                ? "border-b border-white/8 last:border-b-0 hover:bg-white/5"
                                : "border-b border-slate-200/80 last:border-b-0 hover:bg-slate-50"
                            }
                          >
                            {seg.headers.map((_h, cIdx) => (
                              <td key={cIdx} className="whitespace-nowrap px-3 py-1.5">
                                {renderInline(row[cIdx] || "", dark)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              }

              const line = seg.line;
              const trimmed = line.trim();
              if (!trimmed) return <div key={sIdx} className="h-1" />;

              if (/^-{2,}$/.test(trimmed) || /^\*{3,}$/.test(trimmed)) {
                return (
                  <hr
                    key={sIdx}
                    className={dark ? "my-2 border-white/12" : "my-2 border-slate-300"}
                  />
                );
              }

              if (
                trimmed.startsWith("### ") ||
                trimmed.startsWith("## ") ||
                trimmed.startsWith("# ")
              ) {
                return (
                  <div
                    key={sIdx}
                    className={`pt-1.5 text-xs sm:text-[13px] font-bold ${
                      dark ? "text-[#56E2C5]" : "text-teal-800"
                    }`}
                  >
                    {renderInline(trimmed.replace(/^#{1,3}\s+/, ""), dark)}
                  </div>
                );
              }

              if (/^(?:\*\*)?Check-in:(?:\*\*)?/i.test(trimmed)) {
                return (
                  <div
                    key={sIdx}
                    className={`mt-2 rounded-xl border px-3 py-2 text-xs ${
                      dark
                        ? "border-[#A3E635]/30 bg-[#A3E635]/10 text-[#F8FAFC]"
                        : "border-lime-600/30 bg-lime-50 text-slate-900"
                    }`}
                  >
                    {renderInline(trimmed, dark)}
                  </div>
                );
              }

              if (
                trimmed.startsWith("• ") ||
                trimmed.startsWith("- ") ||
                trimmed.startsWith("* ")
              ) {
                return (
                  <div key={sIdx} className="relative pl-4">
                    <span
                      aria-hidden="true"
                      className="absolute left-0.5 top-[0.48em] h-1.5 w-1.5 rounded-full bg-[#56E2C5]"
                    />
                    <span>{renderInline(trimmed.slice(2), dark)}</span>
                  </div>
                );
              }

              const numberedMatch = trimmed.match(/^(\d+\.)\s+([\s\S]+)$/);
              if (numberedMatch) {
                return (
                  <div key={sIdx} className="relative pl-6">
                    <span
                      className={`absolute left-0 top-[0.15em] font-mono text-[11px] font-bold ${
                        dark ? "text-[#38BDF8]" : "text-blue-700"
                      }`}
                    >
                      {numberedMatch[1]}
                    </span>
                    <span>{renderInline(numberedMatch[2], dark)}</span>
                  </div>
                );
              }

              return <div key={sIdx}>{renderInline(line, dark)}</div>;
            })}
          </div>
        );
      })}
    </div>
  );
}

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

function toReadableMathExpression(raw: string): string {
  let text = raw
    .replace(/\\text\{([^{}]*)\}/g, "$1")
    .replace(/\\mathrm\{([^{}]*)\}/g, "$1")
    .replace(/\\mathbf\{([^{}]*)\}/g, "$1")
    .replace(/\\sqrt\{([^{}]+)\}/g, "√($1)")
    .replace(/\\(?:ge|geq)\b/g, " ≥ ")
    .replace(/\\(?:le|leq)\b/g, " ≤ ")
    .replace(/\\(?:neq|ne)\b/g, " ≠ ")
    .replace(/\\approx\b/g, " ≈ ")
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
    .replace(/\\(?:rightarrow|to|implies|Rightarrow)\b/g, " → ")
    .replace(/\\(?:leftrightarrow|iff)\b/g, " ↔ ")
    .replace(/\\quad|\\qquad|\\[,;:! ]/g, " ")
    .replace(/\\left|\\right/g, "")
    .replace(/\\\\(?:\[\d+(?:pt|px|em)\])?/g, "\n");

  // Flatten simple subscripts like D_{x}, x_{1} before resolving nested \frac{...}{...}
  text = text.replace(/_\{([^{}]+)\}/g, "_$1");
  for (let pass = 0; pass < 3; pass++) {
    text = text
      .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1)/($2)")
      .replace(/\\frac\s*([A-Za-z0-9_]+)\s*([A-Za-z0-9_]+)/g, "($1)/($2)")
      .replace(/\\sqrt\{([^{}]+)\}/g, "√($1)");
  }

  text = text.replace(/\^\{([0-9n+-]+)\}|\^([0-9n])/g, (_m, g1?: string, g2?: string) => {
    const seq = g1 || g2 || "";
    const mapped = seq
      .split("")
      .map((ch) => SUPERSCRIPT_DIGITS[ch] || ch)
      .join("");
    return mapped;
  });

  return text
    .replace(/[{}]/g, "")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

/**
 * Converts any LaTeX display math (\[...\], $$...$$, \begin{cases}...\end{cases})
 * and inline math (\(...\), $...$) into clean human-readable lines & formula blocks.
 */
function normalizeReadableTutorMarkdown(raw: string): string {
  let out = raw;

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
      const header = cleanLhs ? `$$FORMULA_START$$\n${cleanLhs}\n` : `$$FORMULA_START$$\n`;
      return `\n${header}${branches.join("\n")}\n$$FORMULA_END$$\n`;
    }
  );

  // Convert remaining display \[...\] or $$...$$ into styled formula card
  out = out.replace(/\\\[([\s\S]*?)\\\]|\$\$([\s\S]*?)\$\$/g, (_m, a?: string, b?: string) => {
    const inner = toReadableMathExpression((a ?? b ?? "").trim());
    if (!inner) return "";
    return `\n$$FORMULA_START$$\n${inner}\n$$FORMULA_END$$\n`;
  });

  // Convert inline \(...\) and single-dollar inline math $...$ (ignoring currency like $100)
  out = out.replace(/\\\(([\s\S]*?)\\\)/g, (_m, inner: string) =>
    toReadableMathExpression(inner)
  );
  out = out.replace(/\$(?!\d+(?:\.\d+)?\b)([^$\n]+)\$/g, (_m, inner: string) =>
    toReadableMathExpression(inner)
  );

  // Clean stray raw TeX tokens outside delimiters as well
  out = out
    .replace(/\\text\{([^{}]*)\}/g, "$1")
    .replace(/_\{([^{}]+)\}/g, "_$1")
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1)/($2)")
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1)/($2)")
    .replace(/\\sqrt\{([^{}]+)\}/g, "√($1)")
    .replace(/\\(?:ge|geq)\b/g, " ≥ ")
    .replace(/\\(?:le|leq)\b/g, " ≤ ")
    .replace(/\\(?:neq|ne)\b/g, " ≠ ")
    .replace(/\\approx\b/g, " ≈ ")
    .replace(/\\pm\b/g, " ± ")
    .replace(/\\Delta\b/g, "Δ")
    .replace(/\\cdot\b/g, " · ")
    .replace(/\\times\b/g, " × ")
    .replace(/\\quad|\\qquad|\\[,;:!]/g, " ")
    .replace(/\\left|\\right/g, "")
    .replace(/\\(?:to|rightarrow)\b/g, " → ");

  return out;
}

/**
 * Safely renders basic markdown (**bold**, *italic*, `inline code`, fenced ```code``` blocks,
 * readable math formulas, and bullet lines) into React elements without dangerouslySetInnerHTML.
 */
function renderCodeAndPlain(text: string, dark: boolean, keyPrefix: string): React.ReactNode[] {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((chunk, i) => {
    if (chunk.startsWith("`") && chunk.endsWith("`") && chunk.length > 2) {
      return (
        <code
          key={`${keyPrefix}-${i}`}
          className={`rounded px-1.5 py-0.5 font-mono text-[11px] ${
            dark ? "bg-slate-800 text-cyan-300" : "bg-slate-200 text-indigo-700"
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
            dark ? "bg-slate-800 text-cyan-300" : "bg-slate-200 text-indigo-700"
          }`}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function FormattedMessage({
  content,
  dark,
}: {
  content: string;
  dark: boolean;
}) {
  const normalized = normalizeReadableTutorMarkdown(content);
  const blocks = normalized.split(/(```[\s\S]*?```|\$\$FORMULA_START\$\$[\s\S]*?\$\$FORMULA_END\$\$)/g);

  return (
    <div className="min-w-0 max-w-full space-y-2 break-words text-xs leading-relaxed">
      {blocks.map((block, bIdx) => {
        if (block.startsWith("```") && block.endsWith("```")) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, "");
          return (
            <pre
              key={bIdx}
              className={`overflow-x-auto rounded-lg border p-3 font-mono text-[11px] ${
                dark
                  ? "border-slate-700 bg-slate-900 text-emerald-300"
                  : "border-slate-300 bg-slate-900 text-emerald-300"
              }`}
            >
              <code>{inner.trim()}</code>
            </pre>
          );
        }

        if (block.startsWith("$$FORMULA_START$$") && block.endsWith("$$FORMULA_END$$")) {
          const inner = block
            .replace("$$FORMULA_START$$", "")
            .replace("$$FORMULA_END$$", "")
            .trim();
          return (
            <div
              key={bIdx}
              className={`rounded-xl border px-3.5 py-2.5 font-mono text-xs whitespace-pre-wrap ${
                dark
                  ? "border-[#38BDF8]/30 bg-[#080B12]/75 text-[#38BDF8]"
                  : "border-blue-300 bg-blue-50 text-slate-900"
              }`}
            >
              {inner}
            </div>
          );
        }

        const lines = block.split("\n");
        return (
          <div key={bIdx} className="space-y-1">
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={lIdx} className="h-1" />;
              if (trimmed.startsWith("### ") || trimmed.startsWith("## ")) {
                return (
                  <div key={lIdx} className="pt-1 font-bold text-indigo-300">
                    {renderInline(trimmed.replace(/^#{2,3}\s+/, ""), dark)}
                  </div>
                );
              }
              if (/^(?:\*\*)?Check-in:(?:\*\*)?/i.test(trimmed)) {
                return (
                  <div
                    key={lIdx}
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
                  <div key={lIdx} className="flex items-start gap-2 pl-1">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                    <span>{renderInline(trimmed.slice(2), dark)}</span>
                  </div>
                );
              }
              return <div key={lIdx}>{renderInline(line, dark)}</div>;
            })}
          </div>
        );
      })}
    </div>
  );
}

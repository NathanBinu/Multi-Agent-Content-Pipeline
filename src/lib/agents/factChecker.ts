// import { LLM_CONFIG } from "@/lib/llmConfig";
// import { openai } from "@/lib/openai";
// import type { ResearchResult } from "./researcher";

// export type FactCheckReport =
//   | { passed: true; issues: []; raw: string }
//   | { passed: false; issues: string[]; raw: string };

// export async function runFactChecker(draft: string, research: ResearchResult): Promise<FactCheckReport> {
//   const prompt = `
// You are a Fact Checker Agent.
// Check the draft ONLY against the research facts and sources provided.

// Output format:
// PASS
// or
// FAIL:
// - issue 1
// - issue 2

// DRAFT:
// ${draft}

// RESEARCH FACTS:
// ${research.facts.map((f) => `- ${f}`).join("\n")}

// SOURCES:
// ${research.sources.map((s, i) => `${i + 1}) ${s.title} - ${s.url}`).join("\n")}
//   `.trim();

//   const resp = await openai.chat.completions.create({
//     model: "openai/gpt-5.2-chat",
//     temperature: LLM_CONFIG.writer.temperature,
//     max_tokens: LLM_CONFIG.writer.maxTokens,
//     messages: [{ role: "user", content: prompt }],
//   });

//   const text = resp.choices[0]?.message?.content ?? "";
//   const trimmed = text.trim();

//   if (trimmed.startsWith("PASS")) {
//     return { passed: true, issues: [], raw: text };
//   }

//   const issues = trimmed
//     .split("\n")
//     .filter((l) => l.trim().startsWith("-"))
//     .map((l) => l.replace(/^-+\s*/, "").trim())
//     .filter(Boolean);

//   return { passed: false, issues: issues.length ? issues : ["Draft failed fact check but no issues were listed."], raw: text };
// }

//---------------------------------------------------------------------------------------------------------------------------------

// import { LLM_CONFIG } from "@/lib/llmConfig";
// import { openai } from "@/lib/openai";
// import type { ResearchOutput } from "./researcher";

// export type FactCheckReport =
//   | { passed: true; issues: []; raw: string }
//   | { passed: false; issues: string[]; raw: string };

// function buildSourcesIndex(research: ResearchOutput) {
//   const sources = research.sources ?? [];
//   return sources
//     .map(
//       (s: { title: string; url: string; snippet?: string }, i: number) =>
//         `[${i + 1}] ${s.title}\nURL: ${s.url}\nSnippet: ${s.snippet ?? ""}`
//     )
//     .join("\n\n");
// }

// export async function runFactChecker(
//   draft: string,
//   research: ResearchOutput
// ): Promise<FactCheckReport> {
//   const prdFacts = research.prdFacts ?? research.facts ?? [];
//   const sourcesIndex = buildSourcesIndex(research);

//   const prompt = `
// You are a STRICT Fact Checker Agent.

// You must evaluate the draft using:
// 1) PRD FACTS (authoritative for product-specific claims)
// 2) SOURCES (for general/best-practice/industry context claims)

// Checks you MUST perform:
// A) Product-specific accuracy:
// - Any claim about the product's features, scope, audience, non-goals, or success metrics must be supported by PRD FACTS.
// - If not supported, flag it.

// B) Citation correctness:
// - Any best-practice/industry/definition claim must have a citation like [n].
// - Every citation number [n] must exist in SOURCES.
// - If a cited claim appears unrelated to the cited source snippet/title, flag "citation mismatch".
// - If citations are missing for non-trivial general statements, flag "missing citation".

// C) Output format:
// Return ONLY:
// PASS
// or
// FAIL:
// - issue 1
// - issue 2

// Make issues actionable: mention the section/sentence and what to change.

// PRD FACTS:
// ${prdFacts.map((f: string) => `- ${f}`).join("\n")}

// SOURCES:
// ${sourcesIndex || "(No sources found)"}

// DRAFT:
// ${draft}
// `.trim();

//   const resp = await openai.chat.completions.create({
//     model: "openai/gpt-5.2-chat",
//     temperature: LLM_CONFIG.factChecker.temperature,
//     max_tokens: LLM_CONFIG.factChecker.maxTokens,
//     messages: [{ role: "user", content: prompt }],
//   });

//   const text = resp.choices[0]?.message?.content ?? "";
//   const trimmed = text.trim();

//   if (trimmed.toUpperCase().startsWith("PASS")) {
//     return { passed: true, issues: [], raw: trimmed };
//   }

//   const issues = trimmed
//     .split("\n")
//     .map((l) => l.trim())
//     .filter((l) => l.startsWith("-"))
//     .map((l) => l.replace(/^-+\s*/, "").trim())
//     .filter(Boolean);

//   return {
//     passed: false,
//     issues: issues.length ? issues : ["Draft failed fact check but no issues were listed."],
//     raw: trimmed,
//   };
// }

//----------------------------------------------------------------------------------------------------------------

import { LLM_CONFIG } from "@/lib/llmConfig";
import { openai } from "@/lib/openai";
import type { ResearchOutput } from "./researcher";

export type FactCheckReport =
  | { passed: true; issues: []; raw: string }
  | { passed: false; issues: string[]; raw: string };

function buildSourcesIndex(research: ResearchOutput) {
  const sources = research.sources ?? [];
  return sources
    .map(
      (s, i) =>
        `[${i + 1}] ${s.title}\nURL: ${s.url}\nSnippet: ${s.snippet ?? ""}`
    )
    .join("\n\n");
}

export async function runFactChecker(
  draft: string,
  research: ResearchOutput
): Promise<FactCheckReport> {
  const prdFacts = research.prdFacts ?? research.facts ?? [];
  const sourcesIndex = buildSourcesIndex(research);

  const prompt = `
You are a Fact Checker Agent for a PRD-to-blog pipeline.

You must evaluate the draft using:
1) PRD FACTS (authoritative for product-specific claims)
2) SOURCES (for external support when needed)

Required checks:

A) Product-specific accuracy (STRICT)
- Any claim about the product’s features, scope, target users/audience, requirements, non-goals, or success criteria MUST be supported by PRD FACTS.
- If not supported, FAIL and list the claim and what to change.

B) Citations (MODERATE, aligned to marketing blog)
- Do NOT require citations for basic framing/context-setting sentences.
- REQUIRE citations only for:
  1) statistics, numbers, percentages, benchmarks
  2) strong universal claims (“always”, “never”, “industry standard”, “proven”, “research shows”)
  3) claims that explicitly rely on external authority or definitions central to the argument
- Any citation like [n] must refer to an existing source in SOURCES.
- If a citation is clearly unrelated to the claim, flag "citation mismatch".

C) Completeness (STRICT)
- FAIL if the draft ends mid-sentence or has an incomplete section.

Output format:
Return ONLY:
PASS
or
FAIL:
- issue 1
- issue 2

PRD FACTS:
${prdFacts.map((f) => `- ${f}`).join("\n")}

SOURCES:
${sourcesIndex || "(No sources found)"}

DRAFT:
${draft}
`.trim();

  const resp = await openai.chat.completions.create({
    model: "openai/gpt-5.2-chat",
    // ✅ Use the fact-checker config (not writer)
    temperature: LLM_CONFIG.factChecker.temperature,
    max_tokens: LLM_CONFIG.factChecker.maxTokens,
    messages: [{ role: "user", content: prompt }],
  });

  const text = resp.choices[0]?.message?.content ?? "";
  const trimmed = text.trim();

  if (trimmed.toUpperCase().startsWith("PASS")) {
    return { passed: true, issues: [], raw: trimmed };
  }

  const issues = trimmed
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("-"))
    .map((l) => l.replace(/^-+\s*/, "").trim())
    .filter(Boolean);

  return {
    passed: false,
    issues: issues.length ? issues : ["Draft failed fact check but no issues were listed."],
    raw: trimmed,
  };
}

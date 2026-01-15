// import { LLM_CONFIG } from "@/lib/llmConfig";
// import { openai } from "@/lib/openai";
// import type { FactCheckReport } from "./factChecker";
// import type { ResearchResult } from "./researcher";

// export async function runWriter(
//     prd: string, research: ResearchResult, factCheckReport?: FactCheckReport
// ) {
//     const revisionBlock = report?.passed
//   ? ""
//   : report
//   ? `
// REVISION REQUIRED:
// The fact-checker flagged issues. Revise the draft to fix them.
// Issues:
// ${report.issues.map((x, i) => `${i + 1}. ${x}`).join("\n")}

// Rules:
// - Fix ONLY the issues listed.
// - Do not introduce new claims not supported by the PRD or research facts.
// - Ensure the blog ends cleanly (no incomplete sentences).
// `
//   : "";
//   const prompt = `
// You are a Writer Agent. Write a blog post from the PRD using the research facts.
// Requirements:
// - Clear structure with headings
// - Include citations inline like [Source 1], [Source 2] matching the source list
// - Do not invent specific statistics. If unsure, keep it general.

// PRD:
// ${prd}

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

//   return resp.choices[0]?.message?.content ?? "";
// }

//-----------------------------------------------------------------------------------------------


// import { LLM_CONFIG } from "@/lib/llmConfig";
// import { openai } from "@/lib/openai";
// import type { FactCheckReport } from "./factChecker";
// import type { ResearchResult } from "./researcher";

// export async function runWriter(
//   prd: string,
//   research: ResearchResult,
//   factCheckReport?: FactCheckReport
// ) {
//   const revisionBlock =
//     factCheckReport && !factCheckReport.passed
//       ? `
// REVISION REQUIRED:
// The fact-checker flagged issues. Revise the draft to fix them.

// Issues:
// ${(factCheckReport.issues ?? [])
//   .map((issue: string, i: number) => `${i + 1}. ${issue}`)
//   .join("\n")}

// Rules:
// - Fix ONLY the issues listed.
// - Do not introduce new claims not supported by the PRD or research facts.
// - Ensure the blog ends cleanly (no incomplete sentences).
// `
//       : "";

//   const prompt = `
// You are a Writer Agent. Write a blog post from the PRD using the research facts.

// Requirements:
// - Clear structure with headings
// - Professional, non-technical tone
// - Include citations inline like [1], [2] matching the source list
// - Do not invent specific statistics. If unsure, keep it general.
// ${revisionBlock ? `\n${revisionBlock}\n` : ""}

// PRD:
// ${prd}

// RESEARCH FACTS:
// ${(research.facts ?? []).map((f: string) => `- ${f}`).join("\n")}

// SOURCES:
// ${(research.sources ?? [])
//   .map(
//     (s: { title: string; url: string; snippet?: string }, i: number) =>
//       `[${i + 1}] ${s.title} - ${s.url}`
//   )
//   .join("\n")}
//   `.trim();

//   const resp = await openai.chat.completions.create({
//     model: "openai/gpt-5.2-chat",
//     temperature: LLM_CONFIG.writer.temperature,
//     max_tokens: LLM_CONFIG.writer.maxTokens,
//     messages: [{ role: "user", content: prompt }],
//   });

//   return resp.choices[0]?.message?.content ?? "";
// }

//----------------------------------------------------------------------------------------------------------------

// import { LLM_CONFIG } from "@/lib/llmConfig";
// import { openai } from "@/lib/openai";
// import type { FactCheckReport } from "./factChecker";
// import type { ResearchOutput } from "./researcher";

// export async function runWriter(
//   prd: string,
//   research: ResearchOutput,
//   factCheckReport?: FactCheckReport
// ) {
//   const prdFacts = research.prdFacts ?? research.facts ?? [];
//   const sources = research.sources ?? [];
//   const researchSummary = research.researchSummary ?? "";

//   const revisionBlock =
//     factCheckReport && !factCheckReport.passed
//       ? `
// REVISION REQUIRED:
// The fact-checker flagged issues. Revise the draft to fix them.

// Issues:
// ${(factCheckReport.issues ?? [])
//   .map((issue: string, i: number) => `${i + 1}. ${issue}`)
//   .join("\n")}

// Rules:
// - Fix ONLY the issues listed.
// - Do not introduce new product-specific claims unless they are explicitly supported by PRD FACTS.
// - Any best-practice / general statement must have a valid citation like [1], [2] that matches the sources list.
// - Ensure the blog ends cleanly (no incomplete sentences).
// `
//       : "";

//   const sourcesList = sources
//     .map((s: { title: string; url: string }, i: number) => `[${i + 1}] ${s.title} - ${s.url}`)
//     .join("\n");

//   const prompt = `
// You are a Writer Agent. Write a marketing blog post based on a PRD.

// Hard rules:
// - Product-specific claims (features, scope, target users, non-goals) MUST be supported by PRD FACTS.
// - Best-practice / industry context claims MUST be supported by SOURCES and include citations like [1], [2].
// - Do not invent statistics. If you need numbers, keep it qualitative.
// - Use a professional, non-technical tone with clear headings.
// - Aim for ~800–1200 words.

// ${revisionBlock ? `\n${revisionBlock}\n` : ""}

// PRD (raw input):
// ${prd}

// PRD FACTS (authoritative):
// ${prdFacts.map((f: string) => `- ${f}`).join("\n")}

// RESEARCH FINDINGS (use for general context; cite sources):
// ${researchSummary || "(No research findings returned)"}

// SOURCES (for citations):
// ${sourcesList || "(No sources found)"}
// `.trim();

//   const resp = await openai.chat.completions.create({
//     model: "openai/gpt-5.2-chat",
//     temperature: LLM_CONFIG.writer.temperature,
//     max_tokens: LLM_CONFIG.writer.maxTokens,
//     messages: [{ role: "user", content: prompt }],
//   });

//   return resp.choices[0]?.message?.content ?? "";
// }

//----------------------------------------------------------------------------------------------------------------

// import { LLM_CONFIG } from "@/lib/llmConfig";
// import { openai } from "@/lib/openai";
// import type { FactCheckReport } from "./factChecker";
// import type { ResearchOutput } from "./researcher";

// export async function runWriter(
//   prd: string,
//   research: ResearchOutput,
//   factCheckReport?: FactCheckReport
// ) {
//   const prdFacts = research.prdFacts ?? research.facts ?? [];
//   const sources = research.sources ?? [];
//   const researchSummary = research.researchSummary ?? "";

//   // If fact-checker failed, provide targeted revision instructions
//   const revisionBlock =
//     factCheckReport && !factCheckReport.passed
//       ? `
// REVISION REQUIRED:
// The fact-checker flagged issues. Revise the draft to fix them.

// Issues:
// ${(factCheckReport.issues ?? [])
//   .map((issue, i) => `${i + 1}. ${issue}`)
//   .join("\n")}

// Revision rules:
// - Fix ONLY the issues listed above.
// - Do not introduce new product-specific claims unless supported by PRD FACTS.
// - If the issue is "missing citation", either add a valid citation [n] or rephrase the sentence as a softer opinion ("many teams find...") without stating it as universal fact.
// - Ensure the output ends with a complete conclusion. Do not leave headings/sentences unfinished.
// `
//       : "";

//   const sourcesList = sources
//     .map((s, i) => `[${i + 1}] ${s.title} - ${s.url}`)
//     .join("\n");

//   const prompt = `
// You are a Writer Agent in a PRD-to-blog pipeline.

// Goal:
// Write a clear, professional, non-technical blog post (800–1200 words) suitable for a company website,
// grounded in the PRD and supported by the provided sources.

// Hard rules:
// - Product-specific statements (features, scope, users, success criteria) MUST be supported by PRD FACTS.
// - Use citations like [1], [2] for external support ONLY when making non-trivial claims (stats, numbers, "industry standard", "proven", "always/never", or claims that depend on authority).
// - Do NOT invent statistics.
// - Do NOT end mid-sentence or mid-section. Always finish with a complete "Conclusion" section.

// ${revisionBlock}

// PRD (raw):
// ${prd}

// PRD FACTS (authoritative):
// ${prdFacts.map((f) => `- ${f}`).join("\n")}

// RESEARCH FINDINGS (optional context; cite only when needed):
// ${researchSummary || "(No research findings returned)"}

// SOURCES (for citations when needed):
// ${sourcesList || "(No sources found)"}
// `.trim();

//   const resp = await openai.chat.completions.create({
//     model: "openai/gpt-5.2-chat",
//     temperature: LLM_CONFIG.writer.temperature,
//     max_tokens: LLM_CONFIG.writer.maxTokens,
//     messages: [{ role: "user", content: prompt }],
//   });

//   return resp.choices[0]?.message?.content ?? "";
// }

//----------------------------------------------------------------------------------------------------------------

import { LLM_CONFIG } from "@/lib/llmConfig";
import { openai } from "@/lib/openai";
import type { FactCheckReport } from "./factChecker";
import type { ResearchOutput } from "./researcher";

const WRITER_MODEL = process.env.OPENROUTER_MODEL ?? "openai/gpt-5.2-chat";

// export async function runWriter(
//   prdText: string,
//   research: ResearchOutput,
//   report?: FactCheckReport
// ): Promise<string> {
//   const prdFacts = (research?.prdFacts ?? research?.facts ?? []).join("\n- ");
//   const sources = (research?.sources ?? [])
//     .map((s, i) => `[${i + 1}] ${s.title}\nURL: ${s.url}\nSnippet: ${s.snippet ?? ""}`)
//     .join("\n\n");

//   const revisionBlock = report?.passed
//     ? ""
//     : report?.raw
//       ? `\n\nREVISION NOTES FROM FACT-CHECKER (fix these):\n${report.raw}\n`
//       : "";

//   const system = `You are a professional product marketing writer.
// You convert a PRD + research notes into a publish-ready blog post.
// You must follow these rules:
// - Only make product-specific claims that are supported by PRD FACTS.
// - For general industry/best-practice claims, cite the provided SOURCES using [1], [2], etc.
// - Write in a clear, professional, non-technical tone (unless PRD explicitly requests technical).
// - The post must be complete, not cut off, and must end with the literal token: END_OF_POST
// - Do NOT include anything after END_OF_POST.`;

//   const user = `PRD (source of truth for product-specific claims):
// ${prdText}

// PRD FACTS (allowed for product-specific claims):
// - ${prdFacts || "(none provided)"}

// RESEARCH SUMMARY (general background you can draw from WITH citations):
// ${research?.researchSummary ?? research?.raw ?? "(none)"}

// SOURCES (cite as [1], [2], etc.):
// ${sources || "(none)"}

// Write a structured blog post (800–1200 words unless PRD says otherwise).
// Use headings and a scannable layout.

// ${revisionBlock}

// IMPORTANT:
// - If revision notes exist, fix them.
// - Ensure the post ends with END_OF_POST on its own line.`;

//   const res = await openai.chat.completions.create({
//     model: WRITER_MODEL,
//     messages: [
//       { role: "system", content: system },
//       { role: "user", content: user },
//     ],
//     temperature: LLM_CONFIG.writer.temperature,
//     // ✅ Prevent truncation: enforce a reasonable minimum for a full post
//     max_tokens: Math.max(LLM_CONFIG.writer.maxTokens ?? 900, 1200),
//   });

//   return res.choices[0]?.message?.content?.trim() ?? "";
// }

export async function runWriter(
    prdText: string,
    research: ResearchOutput,
    report?: FactCheckReport
  ): Promise<string> {
    const prdFacts = (research?.prdFacts ?? research?.facts ?? []).join("\n- ");
    const sources = (research?.sources ?? [])
      .map((s, i) => `[${i + 1}] ${s.title}\nURL: ${s.url}\nSnippet: ${s.snippet ?? ""}`)
      .join("\n\n");
  
    const revisionBlock = report?.passed
      ? ""
      : report?.raw
        ? `\n\nREVISION NOTES FROM FACT-CHECKER (fix these):\n${report.raw}\n`
        : "";
  
    const system = `You are a professional product marketing writer.
  You convert a PRD + research notes into a publish-ready blog post.
  
  Hard requirements:
  - The post must be COMPLETE (no cut-off sentences).
  - Target length: 900–1,100 words (must stay within 800–1,200).
  - The post MUST end with the literal token: END_OF_POST
  - Do NOT include anything after END_OF_POST.
  
  Truthfulness + citations:
  - Only make product-specific claims that are explicitly supported by PRD FACTS.
  - For general industry/best-practice claims, cite the provided SOURCES using [1], [2], etc.
  - Never invent sources or facts. If PRD does not support a claim, rephrase as a general benefit or omit.
  
  Style:
  - Clear, professional, non-technical tone (unless PRD explicitly requests technical).
  - Use short paragraphs, scannable formatting, and clear headings.
  
  Structure (always follow this outline):
  1) Title (H1)
  2) Hook + problem framing (2–3 paragraphs)
  3) What the product is (based on PRD facts)
  4) Who it’s for (based on PRD facts)
  5) Key requirements translated into benefits (PRD facts → reader value)
  6) How it works (HIGH-LEVEL, non-technical, steps/bullets; only from PRD facts)
  7) Success criteria / how you measure success (PRD facts)
  8) Closing summary + next step (must be present)
  
  Anti-truncation / token budgeting rule:
  - Reserve space for Section 8 (closing) and END_OF_POST.
  - If you are running out of space, you MUST shorten Sections 2–7 (cut examples, reduce bullets, tighten paragraphs),
    but you must still include a full closing section and END_OF_POST.
  - Never end mid-sentence. If needed, replace the last paragraph with a shorter closing rather than cutting off.
  
  Final check before you answer:
  - Verify the last line is exactly: END_OF_POST
  - Verify the post ends cleanly with a concluding paragraph just before END_OF_POST.`;
  
    const user = `PRD (source of truth for product-specific claims):
  ${prdText}
  
  PRD FACTS (allowed for product-specific claims):
  - ${prdFacts || "(none provided)"}
  
  RESEARCH SUMMARY (general background you can draw from WITH citations):
  ${research?.researchSummary ?? research?.raw ?? "(none)"}
  
  SOURCES (cite as [1], [2], etc.):
  ${sources || "(none)"}
  
  Write a structured blog post (800–1200 words unless PRD says otherwise).
  Use headings and a scannable layout.
  
  ${revisionBlock}
  
  IMPORTANT:
  - If revision notes exist, fix them.
  - Ensure the post ends with END_OF_POST on its own line.`;
  
    // ✅ Give the model enough room. 2400 tokens is a safe default for 900–1100 words + formatting.
    const maxTokens =
      typeof LLM_CONFIG.writer.maxTokens === "number"
        ? Math.max(LLM_CONFIG.writer.maxTokens, 2000)
        : 2400;
  
    const generate = async (extraUserNudge?: string) => {
      const res = await openai.chat.completions.create({
        model: WRITER_MODEL,
        messages: [
          { role: "system", content: system },
          { role: "user", content: extraUserNudge ? `${user}\n\n${extraUserNudge}` : user },
        ],
        temperature: LLM_CONFIG.writer.temperature,
        max_tokens: maxTokens,
      });
  
      return res.choices[0]?.message?.content?.trim() ?? "";
    };
  
    let out = await generate();
  
    // ✅ One automatic retry if the model still truncated (missing END_OF_POST)
    if (!/\nEND_OF_POST\s*$/.test(out)) {
      out = await generate(
        `Your previous draft was cut off. Rewrite the post completely (not a continuation) and ensure it ends with END_OF_POST on its own line. If needed, shorten earlier sections to fit.`
      );
    }
  
    return out;
  }
  

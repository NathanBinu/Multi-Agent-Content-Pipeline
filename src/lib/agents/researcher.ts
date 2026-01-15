import { LLM_CONFIG } from "@/lib/llmConfig";
import { openai } from "@/lib/openai";
import { serpSearch } from "@/lib/serpapi";

// export type ResearchResult = {
//   bulletFacts: string[];
//   sources: { title: string; url: string }[];
//   raw: string;
// };

// export async function runResearcher(prd: string): Promise<ResearchResult> {
//   // MVP: LLM-only research (works without SerpAPI).
//   // Later you’ll swap in web search and pass snippets into this prompt.
//   const prompt = `
// You are a Researcher Agent. Read the PRD and extract:
// 1) 8–12 factual bullets that a blog post should cover.
// 2) A "Sources" section. If you do not have real URLs, put placeholder sources that look realistic and mark them as (placeholder).
// Return in this exact format:

// FACTS:
// - ...
// SOURCES:
// - Title | URL
// RAW_NOTES:
// ... (short)
// PRD:
// ${prd}
//   `.trim();

//   const resp = await openai.chat.completions.create({
//     model: "openai/gpt-5.2-chat",
//     temperature: LLM_CONFIG.writer.temperature,
//     max_tokens: LLM_CONFIG.writer.maxTokens,
//     messages: [{ role: "user", content: prompt }],
//   });

//   const text = resp.choices[0]?.message?.content ?? "";

//   const facts: string[] = [];
//   const sources: { title: string; url: string }[] = [];

//   const lines = text.split("\n").map((l) => l.trim());
//   let mode: "facts" | "sources" | "raw" | "none" = "none";

//   for (const line of lines) {
//     if (line.startsWith("FACTS:")) {
//       mode = "facts";
//       continue;
//     }
//     if (line.startsWith("SOURCES:")) {
//       mode = "sources";
//       continue;
//     }
//     if (line.startsWith("RAW_NOTES:")) {
//       mode = "raw";
//       continue;
//     }

//     if (mode === "facts" && line.startsWith("-")) {
//       facts.push(line.replace(/^-+\s*/, ""));
//     }

//     if (mode === "sources" && line.startsWith("-")) {
//       const cleaned = line.replace(/^-+\s*/, "");
//       const parts = cleaned.split("|").map((p) => p.trim());
//       if (parts.length >= 2) sources.push({ title: parts[0], url: parts[1] });
//     }
//   }

//   return { bulletFacts: facts, sources, raw: text };
// }

//----------------------------------------------------------------------------------------------------------------

// export type ResearchResult = ResearchOutput;

// export type ResearchOutput = {
//     facts: string[];
//     sources: { title: string; url: string; snippet: string }[];
//     rawNotes: string;
//     raw?: string;
//   };
  
//   function buildSearchQueries(prd: string): string[] {
//     // Simple heuristic: use product name + purpose + “PRD” + “marketing blog”
//     // You can improve later with an LLM-generated query planner.
//     const lines = prd.split("\n").map((l) => l.trim());
//     const productLine = lines.find((l) => l.toLowerCase().includes("product name:"));
//     const productName = productLine?.split(":")[1]?.trim() || "the product";
  
//     return [
//       `${productName} product requirements document PRD explained`,
//       `how to turn PRD into marketing blog post best practices`,
//       `product marketing content best practices structured blog`,
//     ];
//   }
  
//   export async function runResearcher(prd: string): Promise<ResearchOutput> {
//     const queries = buildSearchQueries(prd);
  
//     // 1) Fetch real web results
//     const results = await Promise.all(queries.map((q) => serpSearch(q, 4)));
  
//     const flattened = results.flat().slice(0, 8);
  
//     // 2) Create a compact evidence pack
//     const evidence = flattened
//       .map((r, i) => `(${i + 1}) ${r.title}\nURL: ${r.link}\nSnippet: ${r.snippet}`)
//       .join("\n\n");
  
//     // 3) Ask the LLM to extract facts grounded in evidence
//     const prompt = `
//   You are a research assistant. Use the PRD and the evidence pack to produce:
//   1) FACTS: 6-10 bullet points that are strictly supported by PRD or evidence.
//   2) SOURCES: List the source URLs you used (max 6).
//   3) RAW_NOTES: 2-3 lines about how the PRD should be positioned.
  
//   Rules:
//   - Do NOT invent sources.
//   - If a claim isn't supported, don't include it.
//   - Keep facts short and concrete.
  
//   PRD:
//   ${prd}
  
//   EVIDENCE PACK:
//   ${evidence}
//   `;
  
//     const resp = await openai.chat.completions.create({
//       model: "openai/gpt-5.2-chat",
//       temperature: LLM_CONFIG.researcher.temperature,
//       max_tokens: LLM_CONFIG.researcher.maxTokens,
//       messages: [{ role: "user", content: prompt }],
//     });
  
//     const text = resp.choices[0]?.message?.content ?? "";
  
//     // 4) Lightweight parsing (good enough for MVP)
//     const facts: string[] = [];
//     const sources: { title: string; url: string; snippet: string }[] = [];
  
//     // Parse sources from our flattened results (we’ll attach these to metadata)
//     for (const r of flattened.slice(0, 6)) {
//       sources.push({ title: r.title, url: r.link, snippet: r.snippet });
//     }
  
//     // Parse FACTS section from model output
//     const factsBlock = text.split("SOURCES:")[0];
//     factsBlock
//       .split("\n")
//       .filter((l) => l.trim().startsWith("-"))
//       .forEach((l) => facts.push(l.replace(/^-/, "").trim()));
  
//     const rawNotes = text.includes("RAW_NOTES:")
//       ? text.split("RAW_NOTES:")[1].trim()
//       : "";
  
//     return { facts, sources, rawNotes, raw: rawNotes };
//   }

//----------------------------------------------------------------------------------------------------------------

export type ResearchSource = { title: string; url: string; snippet: string };

export type ResearchOutput = {
  // Backward compatible: existing code may reference `facts`
  // We'll set facts = prdFacts (authoritative, derived from PRD only).
  facts: string[];

  // Clear separation of concerns for the next steps:
  prdFacts: string[]; // facts grounded ONLY in PRD
  queries: string[]; // what we searched
  sources: ResearchSource[]; // external sources from SerpAPI
  researchSummary: string; // LLM-generated findings + angles w/ citations
  rawNotes: string; // quick debug notes
  raw: string; // kept for compatibility with your other agents/logging
};

/** -----------------------------
 * PRD parsing helpers (generic)
 * ------------------------------ */

function extractLineAfter(prd: string, label: string) {
  const re = new RegExp(`${label}:\\s*(.+)`, "i");
  return prd.match(re)?.[1]?.trim() ?? "";
}

function extractSectionBullets(prd: string, heading: string, max = 8) {
  // Finds "Heading:" and reads until the next blank line block
  const re = new RegExp(`${heading}:\\s*([\\s\\S]*?)(\\n\\s*\\n|$)`, "i");
  const m = prd.match(re);
  if (!m) return [];
  return m[1]
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.replace(/^[-*]\s+/, "")) // remove bullet prefix
    .slice(0, max);
}

function detectDomainHints(prd: string) {
  const hints: string[] = [];

  if (/(e-?commerce|shopify|checkout|cart|conversion)/i.test(prd)) hints.push("ecommerce");
  if (/(analytics|dashboard|metrics|kpi|report)/i.test(prd)) hints.push("analytics");
  if (/(customer journey|journey|funnel|attribution)/i.test(prd)) hints.push("customer journey");
  if (/(event tracking|instrumentation|tracking plan)/i.test(prd)) hints.push("event tracking");
  if (/(mobile|ios|android)/i.test(prd)) hints.push("mobile");
  if (/(b2b|saas)/i.test(prd)) hints.push("saas");

  return Array.from(new Set(hints));
}

// function buildPRDFacts(prd: string) {
//   const productName = extractLineAfter(prd, "Product Name");
//   const overviewLines = extractSectionBullets(prd, "Overview", 3);
//   const problemLines = extractSectionBullets(prd, "Problem Statement", 3);
//   const goals = extractSectionBullets(prd, "Goals", 6);
//   const audience = extractSectionBullets(prd, "Target Audience", 6);
//   const features = extractSectionBullets(prd, "Core Features", 8);
//   const nonGoals = extractSectionBullets(prd, "Non-Goals", 6);
//   const tone = extractSectionBullets(prd, "Tone Requirements", 4);
//   const success = extractSectionBullets(prd, "Success Metrics", 6);

//   const facts: string[] = [];

//   if (productName) facts.push(`PRD product name: ${productName}`);
//   if (overviewLines.length) facts.push(`PRD overview: ${overviewLines.join(" ")}`);
//   if (problemLines.length) facts.push(`PRD problem: ${problemLines.join(" ")}`);
//   if (goals.length) facts.push(`PRD goals: ${goals.join(" | ")}`);
//   if (audience.length) facts.push(`PRD target audience: ${audience.join(" | ")}`);
//   if (features.length) facts.push(`PRD core features: ${features.join(" | ")}`);
//   if (nonGoals.length) facts.push(`PRD non-goals: ${nonGoals.join(" | ")}`);
//   if (tone.length) facts.push(`PRD tone requirements: ${tone.join(" | ")}`);
//   if (success.length) facts.push(`PRD success metrics: ${success.join(" | ")}`);

//   return facts;
// }

function buildPRDFacts(prd: string) {
    const productName = extractLineAfter(prd, "Product Name") || extractLineAfter(prd, "Product");
  
    // Helper: try multiple possible headings and return the first non-empty bullets
    const pick = (headings: string[], max = 8) => {
      for (const h of headings) {
        const bullets = extractSectionBullets(prd, h, max);
        if (bullets.length) return bullets;
      }
      return [];
    };
  
    // Map common PRD variants → canonical buckets
    const overviewLines = pick(["Overview", "Summary", "Description"], 3);
  
    // Many PRDs use "Objective" instead of "Overview"
    const objectiveLines = pick(["Objective", "Objectives"], 4);
  
    const problemLines = pick(
      ["Problem Statement", "Problem", "Background", "Pain Points", "Challenges"],
      4
    );
  
    // Goals can show up as "Goals" or inside requirements
    const goals = pick(["Goals", "Goal"], 8);
  
    const users = pick(["Target Audience", "Target Users", "Users", "User Personas"], 8);
  
    // Core functionality may appear as features OR requirements
    const features = pick(["Core Features", "Key Features", "Features", "Feature Set"], 10);
  
    const requirements = pick(["Key Requirements", "Requirements", "Functional Requirements"], 12);
  
    const nonGoals = pick(["Non-Goals", "Non Goals", "Out of Scope", "Scope Exclusions"], 8);
  
    const tone = pick(["Tone Requirements", "Tone", "Style", "Voice"], 6);
  
    const success = pick(
      ["Success Metrics", "Success Criteria", "Acceptance Criteria", "KPIs"],
      10
    );
  
    const facts: string[] = [];
  
    if (productName) facts.push(`PRD product name: ${productName}`);
  
    // Prefer Overview, but fall back to Objective if Overview is missing
    const overviewOrObjective =
      overviewLines.length ? overviewLines : objectiveLines;
  
    if (overviewOrObjective.length)
      facts.push(`PRD overview/objective: ${overviewOrObjective.join(" ")}`);
  
    if (problemLines.length) facts.push(`PRD problem: ${problemLines.join(" | ")}`);
  
    if (goals.length) facts.push(`PRD goals: ${goals.join(" | ")}`);
  
    // Prefer "users", but allow it to be empty
    if (users.length) facts.push(`PRD target users/audience: ${users.join(" | ")}`);
  
    // Keep features and requirements separate (fact-checker will like this)
    if (features.length) facts.push(`PRD core features: ${features.join(" | ")}`);
    if (requirements.length) facts.push(`PRD key requirements: ${requirements.join(" | ")}`);
  
    if (nonGoals.length) facts.push(`PRD non-goals/out of scope: ${nonGoals.join(" | ")}`);
  
    if (tone.length) facts.push(`PRD tone requirements: ${tone.join(" | ")}`);
  
    if (success.length) facts.push(`PRD success criteria/metrics: ${success.join(" | ")}`);
  
    return facts;
  }
  

/** ---------------------------------------
 * Query strategy (PRD-aware, generic)
 * ---------------------------------------- */
// function buildQueriesFromPRD(prd: string) {
//   const productName = extractLineAfter(prd, "Product Name") || "product";
//   const goals = extractSectionBullets(prd, "Goals", 5);
//   const features = extractSectionBullets(prd, "Core Features", 6);
//   const overview = extractSectionBullets(prd, "Overview", 2).join(" ");

//   const hints = detectDomainHints(prd);
//   const hintPrefix = hints.length ? `${hints.join(" ")} ` : "";

//   // Base queries that are useful for many PRDs (adjusted by hintPrefix)
//   // Note: we avoid searching the fictional product name for “facts”.
//   const base = [
//     `${hintPrefix}best practices for product positioning and messaging`,
//     `${hintPrefix}customer journey analytics best practices`,
//     `${hintPrefix}funnel analysis best practices metrics`,
//     `${hintPrefix}event tracking best practices instrumentation`,
//     `${hintPrefix}real-time dashboards best practices`,
//   ];

//   // Feature-driven queries: convert PRD bullets into web searches
//   const featureQueries = features.map((f) => `${hintPrefix}${f} best practices`);
//   const goalQueries = goals.map((g) => `${hintPrefix}${g} best practices`);

//   // Optional: a short overview-based fallback query (kept small)
//   const overviewQuery = overview ? `${hintPrefix}${overview}`.slice(0, 120) : "";

//   // Control cost: keep only a handful of queries
//   const queries = Array.from(
//     new Set([...base, ...featureQueries, ...goalQueries, overviewQuery].filter(Boolean))
//   ).slice(0, 6);

//   // If the PRD is totally different (e.g., payments, logistics, healthcare),
//   // hintPrefix might be empty; these queries still remain generally useful,
//   // and featureQueries will do the real targeting.
//   return queries;
// }

function buildQueriesFromPRD(prd: string) {
    // Support multiple PRD templates
    const productName = extractLineAfter(prd, "Product Name") || "product";
  
    const pick = (headings: string[], max = 6) => {
      for (const h of headings) {
        const bullets = extractSectionBullets(prd, h, max);
        if (bullets.length) return bullets;
      }
      return [];
    };
  
    const goals =
      pick(["Goals", "Goal", "Objective", "Objectives"], 5);
  
    const features =
      pick(["Core Features", "Key Features", "Features", "Key Requirements", "Requirements"], 6);
  
    const overview =
      pick(["Overview", "Summary", "Description"], 2).join(" ");
  
    const hints = detectDomainHints(prd);
    const hintPrefix = hints.length ? `${hints.join(" ")} ` : "";
  
    // Detect if PRD is asking for marketing/blog output (so we fetch writing/readability sources)
    const wantsBlogOutput =
      /(blog|marketing|company website|website|landing page|non-technical|structured|tone|voice|800|1,200|word count|content writer|product marketing)/i.test(
        prd
      );
  
    // Base “content writing / structure” queries (only when PRD wants blog output)
    const writingBase = wantsBlogOutput
      ? [
          `marketing blog post structure best practices headings scannability`,
          `web writing readability best practices headings bullet points`,
          `plain language writing for non-technical audiences best practices`,
          `product announcement blog post best practices positioning messaging`,
        ]
      : [];
  
    // Base “positioning/messaging” (useful for marketing PRDs in general)
    const positioningBase = [
      `${hintPrefix}best practices for product positioning and messaging`,
    ];
  
    // Domain-specific best-practice queries ONLY when hints suggest they apply
    const domainBase: string[] = [];
    if (hints.includes("customer journey")) {
      domainBase.push(`${hintPrefix}customer journey analytics best practices`);
    }
    if (hints.includes("analytics")) {
      domainBase.push(`${hintPrefix}product analytics best practices dashboards`);
    }
    if (/(funnel)/i.test(prd) || hints.includes("customer journey")) {
      domainBase.push(`${hintPrefix}funnel analysis best practices metrics`);
    }
    if (hints.includes("event tracking")) {
      domainBase.push(`${hintPrefix}event tracking best practices instrumentation tracking plan`);
    }
    if (/(real-time|realtime)/i.test(prd) || /(dashboard)/i.test(prd)) {
      domainBase.push(`${hintPrefix}real-time dashboards best practices`);
    }
  
    // Feature-driven queries (turn PRD bullets into searches)
    const featureQueries = features.map((f) => `${hintPrefix}${f} best practices`);
  
    const goalQueries = goals.map((g) => `${hintPrefix}${g} best practices`);
  
    // Optional overview fallback (short)
    const overviewQuery = overview ? `${hintPrefix}${overview}`.slice(0, 120) : "";
  
    // Build candidates in priority order
    const candidates = [
      ...positioningBase,
      ...domainBase,
      ...writingBase,
      ...featureQueries,
      ...goalQueries,
      overviewQuery,
      // last-resort generic fallback (always safe)
      `${hintPrefix}${productName} value proposition messaging best practices`,
    ].filter(Boolean);
  
    // Deduplicate + cap (cost control)
    const queries = Array.from(new Set(candidates)).slice(0, 6);
  
    return queries;
  }
  

/** ---------------------------------------
 * LLM summarization: sources -> findings
 * ---------------------------------------- */
function formatSourcesForPrompt(sources: ResearchSource[]) {
  return sources
    .map(
      (s, i) =>
        `[${i + 1}] ${s.title}\nURL: ${s.url}\nSnippet: ${s.snippet || "(no snippet)"}`
    )
    .join("\n\n");
}

export async function runResearcher(prd: string): Promise<ResearchOutput> {
  const queries = buildQueriesFromPRD(prd);

  // 1) Fetch web results (small per query to control tokens/cost)
  const resultsByQuery = await Promise.all(queries.map((q) => serpSearch(q, 3)));
  const flattened = resultsByQuery.flat();

  // 2) Dedupe by URL and keep top N
  const seen = new Set<string>();
  const sources: ResearchSource[] = [];
  for (const r of flattened) {
    const url = r.link;
    if (!url || seen.has(url)) continue;
    seen.add(url);

    sources.push({
      title: r.title || "Untitled",
      url,
      snippet: r.snippet || "",
    });

    if (sources.length >= 6) break;
  }

  // 3) Deterministic PRD facts (authoritative, hallucination-proof)
  const prdFacts = buildPRDFacts(prd);

  // 4) LLM turns PRD + snippets into usable research findings with citations
  const sourcesBlock = formatSourcesForPrompt(sources);

  const prompt = `
You are the Researcher Agent in a content generation pipeline.

Your job:
- Use PRD facts to understand the product and its requirements.
- Use ONLY the provided source snippets to add general best-practice context.
- Produce concise findings that can help a Writer draft a marketing blog post.

Hard rules:
- Do NOT invent facts or sources.
- Product-specific claims must come from PRD FACTS only.
- Any best-practice / industry / definitional statement that comes from sources MUST end with a citation like [1] or [2].
- If the snippets do not support a claim, say "Insufficient evidence in snippets."

PRD FACTS (authoritative):
${prdFacts.map((f) => `- ${f}`).join("\n")}

SOURCES (snippet-level evidence only):
${sourcesBlock || "(No sources found)"}

Return EXACTLY in this format:

FINDINGS:
- bullet 1 [n]
- bullet 2 [n]
- bullet 3 [n]

SUGGESTED_ANGLES:
- angle 1
- angle 2
- angle 3
`.trim();

  const resp = await openai.chat.completions.create({
    model: "openai/gpt-5.2-chat",
    temperature: LLM_CONFIG.researcher.temperature,
    max_tokens: LLM_CONFIG.researcher.maxTokens,
    messages: [{ role: "user", content: prompt }],
  });

  const researchSummary = resp.choices[0]?.message?.content ?? "";
  const rawNotes = `queries=${queries.length}; sources=${sources.length}`;

  // Backward compatibility: facts == prdFacts
  return {
    facts: prdFacts,
    prdFacts,
    queries,
    sources,
    researchSummary,
    rawNotes,
    raw: researchSummary || rawNotes,
  };
}
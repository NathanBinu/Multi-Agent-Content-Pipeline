// import { LLM_CONFIG } from "@/lib/llmConfig";
// import { openai } from "@/lib/openai";

// export async function runPolisher(verifiedDraft: string) {
//   const prompt = `
// You are a Style-Polisher Agent.
// Improve tone, clarity, and grammar, while preserving the factual meaning.
// Tone: friendly, professional, confident.
// Do not remove citations like [Source 1].

// DRAFT:
// ${verifiedDraft}
//   `.trim();

//   const resp = await openai.chat.completions.create({
//     model: "openai/gpt-5.2-chat",
//     temperature: LLM_CONFIG.writer.temperature,
//     max_tokens: LLM_CONFIG.writer.maxTokens,
//     messages: [{ role: "user", content: prompt }],
//   });

//   return resp.choices[0]?.message?.content ?? "";
// }

import { LLM_CONFIG } from "@/lib/llmConfig";
import { openai } from "@/lib/openai";

function hasEndToken(text: string) {
  return /\nEND_OF_POST\s*$/.test((text ?? "").trim());
}

export async function runPolisher(verifiedDraft: string) {
  const prompt = `
You are a Style-Polisher Agent.

Goal:
- Improve tone, clarity, grammar, and scannability.
- Preserve meaning and ALL factual claims.
- Do NOT remove or renumber citations like [1], [2], etc.
- Do NOT add new facts, features, metrics, timelines, or claims.

Hard requirements:
- The output must be COMPLETE (no cut-off sentences).
- Preserve headings and overall structure.
- The output MUST end with the literal token END_OF_POST on its own line.
- Do NOT include anything after END_OF_POST.

If the input contains END_OF_POST, keep it and ensure it remains the final line.

DRAFT:
${verifiedDraft}
`.trim();

  // ✅ Polishing often needs as many (or more) tokens than writing.
  const maxTokens =
    typeof (LLM_CONFIG as any)?.polisher?.maxTokens === "number"
      ? Math.max((LLM_CONFIG as any).polisher.maxTokens, 2000)
      : Math.max(2200, (LLM_CONFIG.writer.maxTokens ?? 1200) * 2);

  const temperature =
    typeof (LLM_CONFIG as any)?.polisher?.temperature === "number"
      ? (LLM_CONFIG as any).polisher.temperature
      : Math.min(0.4, LLM_CONFIG.writer.temperature ?? 0.7);

  const generate = async (extraNudge?: string) => {
    const resp = await openai.chat.completions.create({
      model: "openai/gpt-5.2-chat",
      temperature,
      max_tokens: maxTokens,
      messages: [
        {
          role: "user",
          content: extraNudge ? `${prompt}\n\n${extraNudge}` : prompt,
        },
      ],
    });

    return resp.choices[0]?.message?.content?.trim() ?? "";
  };

  let out = await generate();

  // ✅ One retry if the polisher truncated or dropped END_OF_POST
  if (!hasEndToken(out)) {
    out = await generate(
      `Your previous output was cut off or missing END_OF_POST.
Rewrite the FULL polished post again (not a continuation).
If needed, shorten wording slightly but keep all sections and citations.
End with END_OF_POST on its own line.`
    );
  }

  // Worst-case fallback: never return something broken
  if (!hasEndToken(out)) {
    return verifiedDraft.trim();
  }

  return out;
}

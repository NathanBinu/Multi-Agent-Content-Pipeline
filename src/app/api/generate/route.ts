// import { runFactChecker } from "@/lib/agents/factChecker";
// import { runPolisher } from "@/lib/agents/polisher";
// import { runResearcher } from "@/lib/agents/researcher";
// import { runWriter } from "@/lib/agents/writer";
// import { supabaseServer } from "@/lib/supabaseServer";
// import { NextResponse } from "next/server";
// import { z } from "zod";

// const BodySchema = z.object({
//   prdTitle: z.string().optional(),
//   prdText: z.string().min(20, "PRD is too short"),
// });

// export async function POST(req: Request) {
//     const { prd } = await req.json();
//   const supabase = supabaseServer();

//   const body = await req.json();
//   const parsed = BodySchema.safeParse(body);
//   if (!parsed.success) {
//     return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
//   }

//   const { prdTitle, prdText } = parsed.data;

//   // 1) Create run
//   const { data: runRow, error: runErr } = await supabase
//     .from("runs")
//     .insert({ prd_title: prdTitle ?? null, prd_text: prdText, status: "running" })
//     .select()
//     .single();

//   if (runErr || !runRow) {
//     return NextResponse.json({ error: runErr?.message ?? "Failed to create run" }, { status: 500 });
//   }

//   const runId = runRow.id as string;

//   async function logStep(agent: string, inputText: string, outputText: string, metadata: Record<string, unknown> = {}) {
//     await supabase.from("agent_logs").insert({
//       run_id: runId,
//       agent: "researcher",
//       input_text: prd,
//       output_text: JSON.stringify(research, null, 2),
//       metadata: { sources: research.sources },
//     });
//   }

//   try {
//     // 2) Researcher
//     const research = await runResearcher(prdText);
//     await logStep("researcher", prdText, research.raw, { sources: research.sources });

//     // 3) Writer
//     let draft = await runWriter(prdText, research);
//     await logStep("writer", JSON.stringify({ prdText, research }, null, 2), draft);

//     // 4) Fact checker with retry loop (MVP: 2 retries)
//     let report = await runFactChecker(draft, research);
//     await logStep("fact_checker", draft, report.raw, { passed: report.passed, issues: report.passed ? [] : report.issues });

//     const maxRetries = 2;
//     let attempt = 0;

//     while (!report.passed && attempt < maxRetries) {
//       attempt += 1;

//       // Rewrite with feedback
//       const feedback = report.issues.join("\n");
//       const revisedDraft = await runWriter(
//         `Revise the draft using this feedback:\n${feedback}\n\nOriginal PRD:\n${prdText}`,
//         research
//       );

//       draft = revisedDraft;
//       await logStep("writer", `REVISION_ATTEMPT_${attempt}\nFeedback:\n${feedback}`, draft, { revisionAttempt: attempt });

//       report = await runFactChecker(draft, research);
//       await logStep("fact_checker", draft, report.raw, {
//         passed: report.passed,
//         issues: report.passed ? [] : report.issues,
//         attempt,
//       });
//     }

//     // 5) Polisher (even if not passed, we polish the latest draft for MVP)
//     const polished = await runPolisher(draft);
//     await logStep("polisher", draft, polished);

//     // 6) Save final post
//     const title = prdTitle ?? "Generated Blog Post";
//     const { error: postErr } = await supabase.from("posts").insert({
//       run_id: runId,
//       title,
//       content: polished,
//       sources: research.sources,
//     });

//     if (postErr) throw new Error(postErr.message);

//     // 7) Mark run complete
//     await supabase
//       .from("runs")
//       .update({ status: report.passed ? "completed" : "completed_with_warnings", completed_at: new Date().toISOString() })
//       .eq("id", runId);

//     return NextResponse.json({ runId, status: report.passed ? "completed" : "completed_with_warnings" });
//   } catch (err: any) {
//     await supabase.from("runs").update({ status: "failed" }).eq("id", runId);
//     return NextResponse.json({ runId, error: err?.message ?? "Pipeline failed" }, { status: 500 });
//   }
// }

//------------------------------------------------------------------------------------------------------------------------------------

// import { NextResponse } from "next/server";
// import { z } from "zod";

// import { runFactChecker } from "@/lib/agents/factChecker";
// import { runPolisher } from "@/lib/agents/polisher";
// import { runResearcher } from "@/lib/agents/researcher";
// import { runWriter } from "@/lib/agents/writer";
// import { supabaseServer } from "@/lib/supabaseServer";

// const BodySchema = z.object({
//   prdTitle: z.string().optional(),
//   prdText: z.string().min(20, "PRD is too short"),
// });

// export async function POST(req: Request) {
//   const supabase = supabaseServer();

//   // declare here so catch() can reference it safely
//   let runId: string | null = null;

//   try {
//     // 1) Validate input
//     const body = await req.json();
//     const parsed = BodySchema.parse(body);

//     const prdText = parsed.prdText;
//     const prdTitle = parsed.prdTitle ?? "Generated Blog Post"; // <- fixes string | undefined

//     // 2) Create run row
//     runId = crypto.randomUUID();

//     const { error: runErr } = await supabase.from("runs").insert({
//       id: runId,
//       title: prdTitle,
//       prd_text: prdText,
//       status: "running",
//     });

//     if (runErr) throw new Error(runErr.message);

//     // 3) Research (SerpAPI-backed)
//     const research = await runResearcher(prdText);

//     const { error: researchLogErr } = await supabase.from("agent_logs").insert({
//       run_id: runId,
//       agent: "researcher",
//       input_text: prdText,
//       output_text: JSON.stringify(research, null, 2),
//       metadata: { sources: research.sources ?? [] },
//     });

//     if (researchLogErr) throw new Error(researchLogErr.message);

//     // 4) Write first draft
//     let draft = await runWriter(prdText, research);

//     const { error: writerLogErr } = await supabase.from("agent_logs").insert({
//       run_id: runId,
//       agent: "writer",
//       input_text: "PRD + research",
//       output_text: draft,
//       metadata: {},
//     });

//     if (writerLogErr) throw new Error(writerLogErr.message);

//     // 5) Fact-check loop (max retries)
//     const MAX_RETRIES = 2;
//     let report = await runFactChecker(draft, research);

//     const { error: fcLogErr1 } = await supabase.from("agent_logs").insert({
//       run_id: runId,
//       agent: "fact_checker",
//       input_text: "Draft + research",
//       output_text: JSON.stringify(report, null, 2),
//       metadata: { attempt: 0 },
//     });

//     if (fcLogErr1) throw new Error(fcLogErr1.message);

//     for (let attempt = 1; attempt <= MAX_RETRIES && !report.passed; attempt++) {
//       // Ask writer to revise based on fact-check feedback
//       draft = await runWriter(prdText, research, report);

//       const { error: writerRetryErr } = await supabase.from("agent_logs").insert({
//         run_id: runId,
//         agent: "writer",
//         input_text: `Revision requested (attempt ${attempt})`,
//         output_text: draft,
//         metadata: { attempt },
//       });

//       if (writerRetryErr) throw new Error(writerRetryErr.message);

//       report = await runFactChecker(draft, research);

//       const { error: fcRetryErr } = await supabase.from("agent_logs").insert({
//         run_id: runId,
//         agent: "fact_checker",
//         input_text: `Re-check attempt ${attempt}`,
//         output_text: JSON.stringify(report, null, 2),
//         metadata: { attempt },
//       });

//       if (fcRetryErr) throw new Error(fcRetryErr.message);
//     }

//     // 6) Polish ONLY if passed (or you can choose fallback behavior)
//     let finalPost = draft;

//     if (report.passed) {
//       finalPost = await runPolisher(draft);

//       const { error: polishLogErr } = await supabase.from("agent_logs").insert({
//         run_id: runId,
//         agent: "polisher",
//         input_text: "Verified draft",
//         output_text: finalPost,
//         metadata: {},
//       });

//       if (polishLogErr) throw new Error(polishLogErr.message);
//     }

//     // 7) Save post row
//     const { error: postErr } = await supabase.from("posts").insert({
//       run_id: runId,
//       title: prdTitle,
//       content: finalPost,
//       sources: research.sources ?? [],
//     });

//     if (postErr) throw new Error(postErr.message);

//     // 8) Mark run complete
//     const finalStatus = report.passed ? "completed" : "completed_with_warnings";

//     const { error: doneErr } = await supabase
//       .from("runs")
//       .update({
//         status: finalStatus,
//         completed_at: new Date().toISOString(),
//       })
//       .eq("id", runId);

//     if (doneErr) throw new Error(doneErr.message);

//     return NextResponse.json({ runId, status: finalStatus });
//   } catch (err: any) {
//     // Mark run failed if we already created it
//     if (runId) {
//       await supabase.from("runs").update({ status: "failed" }).eq("id", runId);
//     }
//     return NextResponse.json(
//       { runId, error: err?.message ?? "Pipeline failed" },
//       { status: 500 }
//     );
//   }
// }

//----------------------------------------------------------------------------------------------------------------

// import { runFactChecker } from "@/lib/agents/factChecker";
// import { runPolisher } from "@/lib/agents/polisher";
// import { runResearcher } from "@/lib/agents/researcher";
// import { runWriter } from "@/lib/agents/writer";
// import { supabaseServer } from "@/lib/supabaseServer";
// import { NextResponse } from "next/server";
// import { z } from "zod";

// const BodySchema = z.object({
//   prdTitle: z.string().optional(),
//   prdText: z.string().min(20, "PRD is too short"),
// });

// export async function POST(req: Request) {
//   const supabase = supabaseServer();

//   // ✅ FIX: Only read req.json() once
//   const body = await req.json();
//   const parsed = BodySchema.safeParse(body);
//   if (!parsed.success) {
//     return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
//   }

//   const { prdTitle, prdText } = parsed.data;

//   // 1) Create run
//   // NOTE: Use columns that exist in your schema. If yours are named differently, adjust here.
//   const { data: runRow, error: runErr } = await supabase
//     .from("runs")
//     .insert({
//       title: prdTitle ?? null,       // ✅ FIX: use title if your runs table has it
//       prd_text: prdText,
//       status: "running",
//     })
//     .select()
//     .single();

//   if (runErr || !runRow) {
//     return NextResponse.json(
//       { error: runErr?.message ?? "Failed to create run" },
//       { status: 500 }
//     );
//   }

//   const runId = runRow.id as string;

//   // ✅ FIX: logStep must actually use params passed in, not hardcoded values
//   async function logStep(
//     agent: string,
//     inputText: string,
//     outputText: string,
//     metadata: Record<string, unknown> = {}
//   ) {
//     const { error } = await supabase.from("agent_logs").insert({
//       run_id: runId,
//       agent,
//       input_text: inputText,
//       output_text: outputText,
//       metadata,
//     });

//     if (error) {
//       // optional: console.warn("logStep error:", error.message);
//     }
//   }

//   try {
//     // 2) Researcher
//     const research = await runResearcher(prdText);
//     await logStep(
//       "researcher",
//       prdText,
//       JSON.stringify(research, null, 2), // ✅ FIX: store full structured output
//       { queries: research.queries, sources: research.sources }
//     );

//     // 3) Writer
//     let draft = await runWriter(prdText, research);
//     await logStep("writer", prdText, draft);

//     // 4) Fact-check loop (up to 2 retries)
//     let report = await runFactChecker(draft, research);
//     await logStep(
//       "fact_checker",
//       draft,
//       report.raw,
//       { passed: report.passed, issues: report.issues }
//     );

//     const maxRetries = 2;
//     let attempt = 0;

//     while (!report.passed && attempt < maxRetries) {
//       attempt += 1;

//       const feedback = report.issues.join("\n");

//       // ✅ FIX: keep PRD separate, and give feedback to writer explicitly
//       draft = await runWriter(
//         prdText,
//         research,
//         report // only if your writer supports it; otherwise remove this arg
//       );

//       await logStep(
//         "writer",
//         `REVISION_ATTEMPT_${attempt}\nFeedback:\n${feedback}`,
//         draft,
//         { revisionAttempt: attempt }
//       );

//       report = await runFactChecker(draft, research);
//       await logStep(
//         "fact_checker",
//         draft,
//         report.raw,
//         { passed: report.passed, issues: report.issues, attempt }
//       );
//     }

//     // ✅ FIX: Only polish + save final post if the fact-check PASSED
//     if (!report.passed) {
//       await supabase
//         .from("runs")
//         .update({
//           status: "needs_revision",
//           completed_at: new Date().toISOString(),
//         })
//         .eq("id", runId);

//       return NextResponse.json(
//         { runId, status: "needs_revision", issues: report.issues },
//         { status: 422 }
//       );
//     }

//     // 5) Polisher
//     const polished = await runPolisher(draft);
//     await logStep("polisher", draft, polished);

//     // 6) Save final post
//     const title = prdTitle ?? "Generated Blog Post";
//     const { error: postErr } = await supabase.from("posts").insert({
//       run_id: runId,
//       title,
//       content: polished,
//       sources: research.sources,
//     });
//     if (postErr) throw new Error(postErr.message);

//     // 7) Mark run complete
//     await supabase
//       .from("runs")
//       .update({ status: "completed", completed_at: new Date().toISOString() })
//       .eq("id", runId);

//     return NextResponse.json({ runId, status: "completed" });
//   } catch (err: any) {
//     await supabase.from("runs").update({ status: "failed" }).eq("id", runId);
//     return NextResponse.json(
//       { runId, error: err?.message ?? "Pipeline failed" },
//       { status: 500 }
//     );
//   }
// }

//----------------------------------------------------------------------------------------------------------------

// import { NextResponse } from "next/server";
// import { z } from "zod";

// import type { FactCheckReport } from "@/lib/agents/factChecker";
// import { runFactChecker } from "@/lib/agents/factChecker";
// import { runPolisher } from "@/lib/agents/polisher";
// import { runResearcher } from "@/lib/agents/researcher";
// import { runWriter } from "@/lib/agents/writer";
// import { supabaseServer } from "@/lib/supabaseServer";


// // const BodySchema = z.object({
// //   prdTitle: z.string().optional(),
// //   prdText: z.string().min(20),
// //   // Backwards compatibility if your UI still sends { prd: "..." }
// //   prd: z.string().optional(),
// // });
// const BodySchema = z
//   .object({
//     prdTitle: z.string().optional(),
//     prdText: z.string().optional(),
//     prd: z.string().optional(),       // backwards compatibility
//     prd_text: z.string().optional(),  // ✅ NEW: support UI accidentally sending prd_text
//   })
//   .refine(
//     (b) =>
//       (b.prdText?.trim()?.length ?? 0) >= 20 ||
//       (b.prd?.trim()?.length ?? 0) >= 20 ||
//       (b.prd_text?.trim()?.length ?? 0) >= 20,
//     {
//       message:
//         "Request must include prdText (preferred), prd, or prd_text with at least 20 characters.",
//     }
//   );


// function stripEndToken(text: string) {
//   return text.replace(/\n?END_OF_POST\s*$/m, "").trim();
// }

// function hasEndToken(text: string) {
//   return /\nEND_OF_POST\s*$/m.test(text.trim());
// }

// export async function POST(req: Request) {
//   const supabase = supabaseServer();
//   let runId: string | null = null;

//   try {
//     // ✅ CHANGE #1: parse body ONCE, support both prdText and prd
//     const body = BodySchema.parse(await req.json());
//     // const prdText = body.prdText ?? body.prd ?? "";
//     // const prdTitle = body.prdTitle ?? "";
//     // const prdText = (body.prdText ?? body.prd ?? "").trim();
//     // CHANGE: unify PRD text from prdText/prd/prd_text (never null)
//     const prdText = (body.prdText ?? body.prd ?? body.prd_text ?? "").trim();
//     const prdTitle = (body.prdTitle ?? "").trim();

//     // Create run
//     const { data: runRow, error: runErr } = await supabase
//       .from("runs")
//       .insert({
//         title: prdTitle || null,
//         prd_text: prdText,
//         status: "running",
//       })
//       .select("id")
//       .single();

//     if (runErr) throw new Error(runErr.message);
//     runId = runRow.id;

//     // Helper to log each agent step
//     const logStep = async (agent: string, input: any, output: any) => {
//       await supabase.from("agent_logs").insert({
//         run_id: runId,
//         agent,
//         input: typeof input === "string" ? input : JSON.stringify(input),
//         output: typeof output === "string" ? output : JSON.stringify(output),
//       });
//     };

//     // 1) Researcher
//     const research = await runResearcher(prdText);
//     await logStep("researcher", prdText, research);

//     // 2) Writer + Fact-check loop
//     const MAX_RETRIES = 3;
//     let draft = "";

//     //let report = await runFactChecker("", research); // placeholder init (Method not used as it wastes tokens)
//     // Initialize a default report locally instead.
//     let report: FactCheckReport = { passed: false, issues: [], raw: "" };

//     let passed = false;

//     for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
//       draft = await runWriter(prdText, research, attempt === 0 ? undefined : report);
//       await logStep("writer", { prdText, attempt }, draft);

//       // CHANGE #2: if writer didn’t finish, don’t waste fact-check calls — force retry
//       if (!hasEndToken(draft)) {
//         report = {
//           passed: false,
//           issues: [
//             `Writer output was truncated or incomplete (missing END_OF_POST). Retry the writer and ensure a complete ending.`,
//           ],
//           raw: `FAIL:\n- Missing END_OF_POST (writer likely truncated).`,
//         };
//         await logStep("fact_checker", { attempt, reason: "missing_end_token" }, report);
//         continue;
//       }

//       const cleanDraft = stripEndToken(draft);

//       report = await runFactChecker(cleanDraft, research);
//       await logStep("fact_checker", { attempt }, report);

//       if (report.passed) {
//         passed = true;
//         draft = cleanDraft;
//         break;
//       }
//     }

//     // If still not passed after retries, mark needs_revision and stop
//     if (!passed) {
//       await supabase.from("runs").update({ status: "needs_revision" }).eq("id", runId);
//       return NextResponse.json({ runId, status: "needs_revision", issues: report.issues ?? [] });
//     }

//     // 3) Polisher
//     const polished = await runPolisher(draft);
//     await logStep("polisher", draft, polished);

//     // 4) Save final post
//     const { error: postErr } = await supabase.from("posts").insert({
//       run_id: runId,
//       title: prdTitle || null,
//       content: polished,
//       sources: research.sources ?? [],
//     });
//     if (postErr) throw new Error(postErr.message);

//     // 5) Done
//     await supabase
//       .from("runs")
//       .update({ status: "completed", completed_at: new Date().toISOString() })
//       .eq("id", runId);

//     return NextResponse.json({ runId, status: "completed" });
//   } catch (err: any) {
//     if (runId) await supabase.from("runs").update({ status: "failed" }).eq("id", runId);
//     return NextResponse.json(
//       { runId, error: err?.message ?? "Pipeline failed" },
//       { status: 500 }
//     );
//   }
// }

//----------------------------------------------------------------------------------------------------------------

import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { z } from "zod";

import type { FactCheckReport } from "@/lib/agents/factChecker";
import { runFactChecker } from "@/lib/agents/factChecker";
import { runPolisher } from "@/lib/agents/polisher";
import { runResearcher } from "@/lib/agents/researcher";
import { runWriter } from "@/lib/agents/writer";
import { supabaseServer } from "@/lib/supabaseServer";

// ✅ Ensure we are not running on Edge (edge can be flaky with long calls)
export const runtime = "nodejs";
export const maxDuration = 120;

const BodySchema = z
  .object({
    prdTitle: z.string().optional(),
    prdText: z.string().optional(),
    prd: z.string().optional(),
    prd_text: z.string().optional(),
  })
  .refine(
    (b) =>
      (b.prdText?.trim()?.length ?? 0) >= 20 ||
      (b.prd?.trim()?.length ?? 0) >= 20 ||
      (b.prd_text?.trim()?.length ?? 0) >= 20,
    {
      message:
        "Request must include prdText (preferred), prd, or prd_text with at least 20 characters.",
    }
  );

function stripEndToken(text: string) {
  return text.replace(/\n?END_OF_POST\s*$/m, "").trim();
}
function hasEndToken(text: string) {
  return /\nEND_OF_POST\s*$/m.test(text.trim());
}

/** Avoid Supabase row rejections for giant payloads (Postgres text is large, but your column might be limited). */
function safeStringify(value: any, maxChars = 50_000) {
  let str: string;
  try {
    str = typeof value === "string" ? value : JSON.stringify(value);
  } catch {
    str = String(value);
  }
  if (str.length <= maxChars) return str;
  return str.slice(0, maxChars) + `\n\n[TRUNCATED ${str.length - maxChars} chars]`;
}

/**
 * ✅ Use service role on the server if present.
 * This fixes "used to work" issues when RLS policies change.
 */
function getServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (url && serviceKey) {
    return createClient(url, serviceKey, {
      auth: { persistSession: false },
    });
  }

  return supabaseServer();
}

export async function POST(req: Request) {
  const supabase = getServerSupabase();
  let runId: string | null = null;

  // Keep steps in-memory so UI can render even if DB insert fails later
  const inMemorySteps: Array<{ agent: string; input: any; output: any }> = [];

  try {
    const body = BodySchema.parse(await req.json());
    const prdText = (body.prdText ?? body.prd ?? body.prd_text ?? "").trim();
    const prdTitle = (body.prdTitle ?? "").trim();

    // 0) Create run
    const { data: runRow, error: runErr } = await supabase
      .from("runs")
      .insert({
        title: prdTitle || null,
        prd_text: prdText,
        status: "running",
      })
      .select("id")
      .single();

    if (runErr) throw new Error(`runs.insert failed: ${runErr.message}`);
    runId = runRow.id;

    // Log helper: matches the agent_logs schema (input_text, output_text, metadata)
    const logStep = async (agent: string, input: any, output: any) => {
      inMemorySteps.push({ agent, input, output });

      const { error } = await supabase.from("agent_logs").insert({
        run_id: runId,
        agent,
        input_text: safeStringify(input),
        output_text: safeStringify(output),
        metadata: {
          ts: new Date().toISOString(),
        },
      });

      if (error) {
        console.error(`[agent_logs.insert] runId=${runId} agent=${agent}`, error);
        throw new Error(`agent_logs.insert failed for ${agent}: ${error.message}`);
      }
    };

    // 1) Researcher
    const research = await runResearcher(prdText);
    await logStep("researcher", prdText, research);

    // 2) Writer + Fact-check loop 
    const MAX_RETRIES = 3;
    let draft = "";
    let report: FactCheckReport = { passed: false, issues: [], raw: "" };
    let passed = false;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      draft = await runWriter(prdText, research, attempt === 0 ? undefined : report);
      await logStep("writer", { prdText, attempt }, draft);

      const isLastAttempt = attempt === MAX_RETRIES;

      // If missing END token, retry — but on last attempt, proceed anyway
      if (!hasEndToken(draft)) {
        report = {
          passed: false,
          issues: [
            "Writer output was truncated or incomplete (missing END_OF_POST). Retrying for a complete ending.",
          ],
          raw: "WARN: Missing END_OF_POST (writer likely truncated).",
        };
        await logStep("fact_checker", { attempt, reason: "missing_end_token" }, report);

        if (!isLastAttempt) continue;

        // last attempt fallback: accept best-effort draft and continue
        draft = draft.trim();
      } else {
        draft = stripEndToken(draft);
      }

      // Fact-check best-effort draft
      report = await runFactChecker(draft, research);
      await logStep("fact_checker", { attempt, best_effort: true }, report);

      if (report.passed) {
        passed = true;
        break;
      }
    }

    // If fact-check never passes, we continue anyway in order to create a final post
    if (!passed) {
      await logStep(
        "pipeline_notice",
        { reason: "fact_check_failed_after_retries" },
        { issues: report.issues ?? [] }
      );
    }

    // 3) Polisher
    const polished = await runPolisher(draft);
    await logStep("polisher", draft, polished);

    // 4) Save final post
    const { error: postErr } = await supabase.from("posts").insert({
      run_id: runId,
      title: prdTitle || null,
      content: polished,
      sources: research.sources ?? [],
    });
    if (postErr) throw new Error(`posts.insert failed: ${postErr.message}`);

    // 5) Done (mark warning status when best-effort was used)
    const finalStatus = passed ? "completed" : "completed_with_warnings";
    await supabase
      .from("runs")
      .update({ status: finalStatus, completed_at: new Date().toISOString() })
      .eq("id", runId);

    return NextResponse.json({
      runId,
      status: finalStatus,
      steps: inMemorySteps,
      final: polished,
      warnings: passed ? [] : report.issues ?? [],
    });
  } catch (err: any) {
    if (runId) {
      await supabase.from("runs").update({ status: "failed" }).eq("id", runId);
    }
    return NextResponse.json(
      { runId, error: err?.message ?? "Pipeline failed" },
      { status: 500 }
    );
  }
}

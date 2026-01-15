// import { supabaseBrowser } from "@/lib/supabaseBrowser";

// type PageProps = {
//   params: { runId: string };
// };

// export default async function RunPage({ params }: PageProps) {
//   const supabase = supabaseBrowser();
//   const runId = params.runId;

//   const { data: run } = await supabase.from("runs").select("*").eq("id", runId).single();
//   const { data: logs } = await supabase
//     .from("agent_logs")
//     .select("*")
//     .eq("run_id", runId)
//     .order("created_at", { ascending: true });

//   const { data: post } = await supabase.from("posts").select("*").eq("run_id", runId).single();

//   return (
//     <main className="max-w-4xl mx-auto p-6 space-y-6">
//       <div className="space-y-1">
//         <h1 className="text-2xl font-semibold">Run Timeline</h1>
//         <div className="text-sm opacity-80">
//           Status: <span className="font-mono">{run?.status ?? "unknown"}</span>
//         </div>
//       </div>

//       <section className="space-y-2">
//         <h2 className="text-xl font-semibold">PRD</h2>
//         <div className="rounded border p-3 whitespace-pre-wrap">{run?.prd_text}</div>
//       </section>

//       <section className="space-y-3">
//         <h2 className="text-xl font-semibold">Agent Steps</h2>

//         {logs?.map((log: any) => (
//           <div key={log.id} className="rounded border p-4 space-y-2">
//             <div className="flex items-center justify-between">
//               <div className="font-semibold">{log.agent}</div>
//               <div className="text-xs opacity-70">{new Date(log.created_at).toLocaleString()}</div>
//             </div>

//             <details>
//               <summary className="cursor-pointer opacity-80">Input</summary>
//               <pre className="mt-2 whitespace-pre-wrap text-sm">{log.input_text}</pre>
//             </details>

//             <details open>
//               <summary className="cursor-pointer opacity-80">Output</summary>
//               <pre className="mt-2 whitespace-pre-wrap text-sm">{log.output_text}</pre>
//             </details>

//             {log.metadata && (
//               <details>
//                 <summary className="cursor-pointer opacity-80">Metadata</summary>
//                 <pre className="mt-2 whitespace-pre-wrap text-sm">
//                   {JSON.stringify(log.metadata, null, 2)}
//                 </pre>
//               </details>
//             )}
//           </div>
//         ))}
//       </section>

//       <section className="space-y-2">
//         <h2 className="text-xl font-semibold">Final Blog Post</h2>
//         {post?.content ? (
//           <article className="rounded border p-4 whitespace-pre-wrap">{post.content}</article>
//         ) : (
//           <div className="opacity-80">No post found yet.</div>
//         )}
//       </section>
//     </main>
//   );
// }

//---------------------------------------------------------------------------------------------------------------------

// "use client";

// import { supabaseBrowser } from "@/lib/supabaseBrowser";
// import { useParams } from "next/navigation";
// import { useEffect, useState } from "react";

// export default function RunPage() {
//     const params = useParams<{ runId: string }>();
//     const runId = params.runId;

//   const supabase = supabaseBrowser();

//   const [run, setRun] = useState<any>(null);
//   const [logs, setLogs] = useState<any[]>([]);
//   const [post, setPost] = useState<any>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     if (!runId) return;

//     let isMounted = true;

//     async function fetchAll() {
//       setLoading(true);

//       const { data: runData } = await supabase
//         .from("runs")
//         .select("*")
//         .eq("id", runId)
//         .single();

//       const { data: logsData } = await supabase
//         .from("agent_logs")
//         .select("*")
//         .eq("run_id", runId)
//         .order("created_at", { ascending: true });

//       const { data: postData } = await supabase
//         .from("posts")
//         .select("*")
//         .eq("run_id", runId)
//         .single();

//       if (!isMounted) return;

//       setRun(runData ?? null);
//       setLogs(logsData ?? []);
//       setPost(postData ?? null);
//       setLoading(false);
//     }

//     fetchAll();

//     // Optional: auto-refresh every 2 seconds while run is still processing
//     const interval = setInterval(() => {
//       fetchAll();
//     }, 2000);

//     return () => {
//       isMounted = false;
//       clearInterval(interval);
//     };
//   }, [runId]);

//   return (
//     <main className="max-w-4xl mx-auto p-6 space-y-6">
//       <div className="space-y-1">
//         <h1 className="text-2xl font-semibold">Run Timeline</h1>
//         <div className="text-sm opacity-80">
//           Status: <span className="font-mono">{run?.status ?? (loading ? "loading..." : "unknown")}</span>
//         </div>
//         <div className="text-xs opacity-70 font-mono break-all">Run ID: {runId}</div>
//       </div>

//       <section className="space-y-2">
//         <h2 className="text-xl font-semibold">PRD</h2>
//         <div className="rounded border p-3 whitespace-pre-wrap min-h-[80px]">
//           {run?.prd_text ?? (loading ? "Loading..." : "No PRD found.")}
//         </div>
//       </section>

//       <section className="space-y-3">
//         <h2 className="text-xl font-semibold">Agent Steps</h2>

//         {logs.length === 0 && (
//           <div className="opacity-80">{loading ? "Loading..." : "No agent logs found yet."}</div>
//         )}

//         {logs.map((log) => (
//           <div key={log.id} className="rounded border p-4 space-y-2">
//             <div className="flex items-center justify-between">
//               <div className="font-semibold">{log.agent}</div>
//               <div className="text-xs opacity-70">
//                 {new Date(log.created_at).toLocaleString()}
//               </div>
//             </div>

//             <details>
//               <summary className="cursor-pointer opacity-80">Input</summary>
//               <pre className="mt-2 whitespace-pre-wrap text-sm">{log.input_text}</pre>
//             </details>

//             <details open>
//               <summary className="cursor-pointer opacity-80">Output</summary>
//               <pre className="mt-2 whitespace-pre-wrap text-sm">{log.output_text}</pre>
//             </details>

//             {log.metadata && (
//               <details>
//                 <summary className="cursor-pointer opacity-80">Metadata</summary>
//                 <pre className="mt-2 whitespace-pre-wrap text-sm">
//                   {JSON.stringify(log.metadata, null, 2)}
//                 </pre>
//               </details>
//             )}
//           </div>
//         ))}
//       </section>

//       <section className="space-y-2">
//         <h2 className="text-xl font-semibold">Final Blog Post</h2>
//         {post?.content ? (
//           <article className="rounded border p-4 whitespace-pre-wrap">{post.content}</article>
//         ) : (
//           <div className="opacity-80">{loading ? "Loading..." : "No post found yet."}</div>
//         )}
//       </section>
//     </main>
//   );
// }

//---------------------------------------------------------------------------------------------------------------------------------------

"use client";

import { supabaseBrowser } from "@/lib/supabaseBrowser";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type RunRow = {
  id: string;
  title?: string | null;
  prd_text?: string | null;
  status?: string | null;
  created_at?: string | null;
  completed_at?: string | null;
};

type AgentLogRow = {
  id: string;
  run_id: string;
  agent: string;
  input_text?: string | null;
  output_text?: string | null;
  metadata?: any;
  created_at: string;
};

type PostRow = {
  id: string;
  run_id: string;
  title?: string | null;
  content?: string | null;
  created_at?: string | null;
};

function formatTime(ts?: string | null) {
  if (!ts) return "";
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString();
}

function isTerminalStatus(status?: string | null) {
  const s = (status ?? "").toLowerCase();
  return s === "completed" || s === "failed" || s === "needs_revision";
}

function statusBadge(status?: string | null) {
  const s = (status ?? "unknown").toLowerCase();
  if (s === "completed") return "bg-emerald-400";
  if (s === "running") return "bg-indigo-400";
  if (s === "needs_revision") return "bg-amber-400";
  if (s === "failed") return "bg-red-400";
  return "bg-zinc-500";
}

export default function RunPage() {
  const router = useRouter();
  const params = useParams<{ runId: string }>();
  const runId = params.runId;

  const supabase = supabaseBrowser();

  const [run, setRun] = useState<RunRow | null>(null);
  const [logs, setLogs] = useState<AgentLogRow[]>([]);
  const [post, setPost] = useState<PostRow | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const terminal = useMemo(() => isTerminalStatus(run?.status), [run?.status]);

  async function fetchAll() {
    setError(null);

    const [{ data: runData, error: runErr }, { data: logsData, error: logsErr }] =
      await Promise.all([
        supabase.from("runs").select("*").eq("id", runId).single(),
        supabase
          .from("agent_logs")
          .select("*")
          .eq("run_id", runId)
          .order("created_at", { ascending: true }),
      ]);

    // posts: use maybeSingle if available; fallback to single
    let postData: any = null;
    try {
      const q: any = supabase.from("posts").select("*").eq("run_id", runId);
      const res = q.maybeSingle ? await q.maybeSingle() : await q.single();
      postData = res.data ?? null;
      // ignore "row not found" for single() case
    } catch {
      postData = null;
    }

    if (runErr) setError(runErr.message);
    if (logsErr) setError((prev) => prev ?? logsErr.message);

    setRun((runData as any) ?? null);
    setLogs((logsData as any) ?? []);
    setPost((postData as any) ?? null);

    setLoading(false);
  }

  useEffect(() => {
    if (!runId) return;
    let mounted = true;

    (async () => {
      if (!mounted) return;
      setLoading(true);
      await fetchAll();
    })();

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runId]);

  // Poll while not terminal
  useEffect(() => {
    if (!runId) return;
    if (terminal) return;

    const interval = setInterval(() => {
      fetchAll();
    }, 1500);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runId, terminal]);

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
  }

  const prdTitle = run?.title?.trim() || "Run Details";
  const prdText = run?.prd_text ?? "";

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* subtle background glow (same as home) */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-1/2 top-[-120px] h-[360px] w-[720px] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="absolute right-[-120px] top-[240px] h-[420px] w-[420px] rounded-full bg-fuchsia-500/10 blur-3xl" />
      </div>

      <div className="mx-auto max-w-4xl px-6 py-12">
        {/* Header (same structure as home) */}
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/50 px-3 py-1 text-xs text-zinc-300">
            <span className={`h-2 w-2 rounded-full ${statusBadge(run?.status)}`} />
            Run: {run?.status ?? (loading ? "loading…" : "unknown")}
          </div>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
            {prdTitle}
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-300">
            Review the PRD, see each agent step, and copy the final post when it’s ready.
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-zinc-400 font-mono break-all">
              Run ID: {runId}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => router.push("/")}
                className="rounded-xl border border-zinc-800 bg-zinc-900/30 px-4 py-2 text-xs text-zinc-200 hover:bg-zinc-900/60"
              >
                ← Back
              </button>
              <button
                onClick={() => fetchAll()}
                className="rounded-xl border border-zinc-800 bg-zinc-900/30 px-4 py-2 text-xs text-zinc-200 hover:bg-zinc-900/60"
              >
                Refresh
              </button>
              <button
                onClick={() => copy(runId)}
                className="rounded-xl border border-zinc-800 bg-zinc-900/30 px-4 py-2 text-xs text-zinc-200 hover:bg-zinc-900/60"
              >
                Copy Run ID
              </button>
              <button
                onClick={() => copy(post?.content ?? "")}
                disabled={!post?.content}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Copy Final
              </button>
            </div>
          </div>
        </div>

        {/* Card (same card style as home) */}
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.02)] backdrop-blur">
          <div className="grid gap-6">
            {/* Error */}
            {error && (
              <div className="rounded-xl border border-red-900/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            )}

            {/* PRD */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-medium text-zinc-200">PRD</h2>
                <span className="text-xs text-zinc-500">
                  {Math.max(0, prdText.trim().length)} chars
                </span>
              </div>

              <div className="w-full rounded-xl border border-zinc-800 bg-zinc-950/60 px-4 py-3 text-sm leading-6 text-zinc-100 whitespace-pre-wrap">
                {prdText || (loading ? "Loading..." : "No PRD found.")}
              </div>
            </div>

            {/* Agent Steps */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-medium text-zinc-200">Agent Steps</h2>
                <span className="text-xs text-zinc-500">
                  {logs.length} step{logs.length === 1 ? "" : "s"}
                </span>
              </div>

              {logs.length === 0 ? (
                <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-4 py-3 text-sm text-zinc-300">
                  {loading ? "Loading..." : "No agent logs found yet."}
                </div>
              ) : (
                <div className="grid gap-3">
                  {logs.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div className="text-sm font-semibold text-zinc-100">
                          {log.agent}
                        </div>
                        <div className="text-xs text-zinc-500">
                          {formatTime(log.created_at)}
                        </div>
                      </div>

                      <div className="mt-3 grid gap-3">
                        <details className="group">
                          <summary className="cursor-pointer text-sm text-zinc-300 hover:text-zinc-100">
                            Input{" "}
                            <span className="text-xs text-zinc-500">
                              (click to expand)
                            </span>
                          </summary>
                          <div className="mt-2 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">
                            <pre className="whitespace-pre-wrap text-xs leading-5 text-zinc-100">
                              {log.input_text ?? "(none)"}
                            </pre>
                            <div className="mt-2 flex gap-2">
                              <button
                                onClick={() => copy(log.input_text ?? "")}
                                className="rounded-lg border border-zinc-800 bg-zinc-900/30 px-3 py-1 text-xs text-zinc-200 hover:bg-zinc-900/60"
                              >
                                Copy
                              </button>
                            </div>
                          </div>
                        </details>

                        <details className="group" open>
                          <summary className="cursor-pointer text-sm text-zinc-300 hover:text-zinc-100">
                            Output{" "}
                            <span className="text-xs text-zinc-500">
                              (expanded)
                            </span>
                          </summary>
                          <div className="mt-2 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">
                            <pre className="whitespace-pre-wrap text-xs leading-5 text-zinc-100">
                              {log.output_text ?? "(none)"}
                            </pre>
                            <div className="mt-2 flex gap-2">
                              <button
                                onClick={() => copy(log.output_text ?? "")}
                                className="rounded-lg border border-zinc-800 bg-zinc-900/30 px-3 py-1 text-xs text-zinc-200 hover:bg-zinc-900/60"
                              >
                                Copy
                              </button>
                            </div>
                          </div>
                        </details>

                        {log.metadata && (
                          <details className="group">
                            <summary className="cursor-pointer text-sm text-zinc-300 hover:text-zinc-100">
                              Metadata{" "}
                              <span className="text-xs text-zinc-500">
                                (click to expand)
                              </span>
                            </summary>
                            <div className="mt-2 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">
                              <pre className="whitespace-pre-wrap text-xs leading-5 text-zinc-100">
                                {JSON.stringify(log.metadata, null, 2)}
                              </pre>
                            </div>
                          </details>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Final Blog Post */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-medium text-zinc-200">Final Blog Post</h2>
                <span className="text-xs text-zinc-500">
                  {post?.content ? `${post.content.length} chars` : ""}
                </span>
              </div>

              {post?.content ? (
                <article className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-4 py-3 text-sm leading-6 text-zinc-100 whitespace-pre-wrap">
                  {post.content}
                </article>
              ) : (
                <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-4 py-3 text-sm text-zinc-300">
                  {loading
                    ? "Loading..."
                    : terminal
                      ? "No post found."
                      : "Generating… (this page refreshes automatically)"}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Footer help (same vibe as home) */}
        <div className="mt-8 grid gap-4 text-xs text-zinc-400 sm:grid-cols-3">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4">
            <div className="text-zinc-200">✅ PRD visibility</div>
            <div className="mt-1">Your original input stays attached to the run.</div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4">
            <div className="text-zinc-200">🧠 Agent trace</div>
            <div className="mt-1">Expandable Input/Output for each step.</div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4">
            <div className="text-zinc-200">📌 Easy copying</div>
            <div className="mt-1">Copy run id, steps, and final output quickly.</div>
          </div>
        </div>
      </div>
    </main>
  );
}

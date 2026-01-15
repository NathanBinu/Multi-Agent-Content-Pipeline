// import Image from "next/image";

// export default function Home() {
//   return (
//     <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
//       <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
//         <Image
//           className="dark:invert"
//           src="/next.svg"
//           alt="Next.js logo"
//           width={100}
//           height={20}
//           priority
//         />
//         <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
//           <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
//             To get started, edit the page.tsx file.
//           </h1>
//           <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
//             Looking for a starting point or more instructions? Head over to{" "}
//             <a
//               href="https://vercel.com/templates?framework=next.js&utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
//               className="font-medium text-zinc-950 dark:text-zinc-50"
//             >
//               Templates
//             </a>{" "}
//             or the{" "}
//             <a
//               href="https://nextjs.org/learn?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
//               className="font-medium text-zinc-950 dark:text-zinc-50"
//             >
//               Learning
//             </a>{" "}
//             center.
//           </p>
//         </div>
//         <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
//           <a
//             className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc] md:w-[158px]"
//             href="https://vercel.com/new?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
//             target="_blank"
//             rel="noopener noreferrer"
//           >
//             <Image
//               className="dark:invert"
//               src="/vercel.svg"
//               alt="Vercel logomark"
//               width={16}
//               height={16}
//             />
//             Deploy Now
//           </a>
//           <a
//             className="flex h-12 w-full items-center justify-center rounded-full border border-solid border-black/[.08] px-5 transition-colors hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a] md:w-[158px]"
//             href="https://nextjs.org/docs?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
//             target="_blank"
//             rel="noopener noreferrer"
//           >
//             Documentation
//           </a>
//         </div>
//       </main>
//     </div>
//   );
// }

//-----------------------------------------------------------------------------------------------------------------------------------

// "use client";

// import { useState } from "react";

// export default function HomePage() {
//   const [prdTitle, setPrdTitle] = useState("");
//   const [prdText, setPrdText] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [runId, setRunId] = useState<string | null>(null);
//   const [error, setError] = useState<string | null>(null);

//   async function onGenerate() {
//     setLoading(true);
//     setError(null);
//     setRunId(null);

//     try {
//       const res = await fetch("/api/generate", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ prdTitle, prdText }),
//       });

//       const data = await res.json();
//       if (!res.ok) {
//         setError(JSON.stringify(data.error ?? data, null, 2));
//         return;
//       }

//       setRunId(data.runId);
//     } catch (e: any) {
//       setError(e?.message ?? "Request failed");
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <main className="max-w-3xl mx-auto p-6 space-y-4">
//       <h1 className="text-2xl font-semibold">Multi-Agent PRD → Blog Generator</h1>

//       <div className="space-y-2">
//         <label className="block text-sm">PRD Title (optional)</label>
//         <input
//           className="w-full rounded border p-2 text-black"
//           value={prdTitle}
//           onChange={(e) => setPrdTitle(e.target.value)}
//           placeholder="Example: Data Ops Pipeline for Content Teams"
//         />
//       </div>

//       <div className="space-y-2">
//         <label className="block text-sm">PRD Text</label>
//         <textarea
//           className="w-full rounded border p-2 h-56 text-black"
//           value={prdText}
//           onChange={(e) => setPrdText(e.target.value)}
//           placeholder="Paste your PRD here..."
//         />
//       </div>

//       <button
//         onClick={onGenerate}
//         disabled={loading}
//         className="rounded bg-white text-black px-4 py-2 disabled:opacity-50"
//       >
//         {loading ? "Running pipeline..." : "Generate"}
//       </button>

//       {error && (
//         <pre className="p-3 rounded bg-red-900/40 border border-red-700 overflow-auto text-sm">
//           {error}
//         </pre>
//       )}

//       {runId && (
//         <div className="p-3 rounded border">
//           <div>Run created: <span className="font-mono">{runId}</span></div>
//           <a className="underline" href={`/runs/${runId}`}>View run timeline</a>
//         </div>
//       )}
//     </main>
//   );
// }

//------------------------------------------------------------------------------------------------------------------------------

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function HomePage() {
  const router = useRouter();
  const [prdTitle, setPrdTitle] = useState("");
  const [prdText, setPrdText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = prdText.trim().length >= 20 && !loading;

  async function onGenerate() {
    setError(null);

    if (prdText.trim().length < 20) {
      setError("PRD text must be at least 20 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prdTitle: prdTitle.trim() || undefined,
          prdText: prdText.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Failed to generate blog post.");
      }

      if (!data?.runId) {
        throw new Error("No runId returned from API.");
      }

      router.push(`/runs/${data.runId}`);
    } catch (e: any) {
      setError(e?.message ?? "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* subtle background glow */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-1/2 top-[-120px] h-[360px] w-[720px] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="absolute right-[-120px] top-[240px] h-[420px] w-[420px] rounded-full bg-fuchsia-500/10 blur-3xl" />
      </div>

      <div className="mx-auto max-w-4xl px-6 py-12">
        {/* Header */}
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/50 px-3 py-1 text-l text-zinc-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Multi-Agent PRD → Blog Generator
          </div>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
            Turn PRDs into publish-ready blog posts
          </h1>
          <p className="mt-3 max-w-2xl text-m leading-6 text-zinc-300">
            Paste your PRD, generate agent steps, and get a polished marketing post with citations.
          </p>
        </div>

        {/* Card */}
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.02)] backdrop-blur">
          <div className="grid gap-6">
            {/* PRD Title */}
            <div>
              <label className="mb-2 block text-sm font-bold text-zinc-200">
                PRD Title <span className="text-zinc-500">(optional)</span>
              </label>
              <input
                value={prdTitle}
                onChange={(e) => setPrdTitle(e.target.value)}
                placeholder="Example: Content Ops Pipeline MVP"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950/60 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none ring-indigo-500/40 focus:ring-2"
              />
            </div>

            {/* PRD Text */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="block text-sm font-bold text-zinc-200">
                  PRD Text
                </label>
                <span className="text-xs text-zinc-500">
                  {Math.max(0, prdText.trim().length)} chars
                </span>
              </div>

              <textarea
                value={prdText}
                onChange={(e) => setPrdText(e.target.value)}
                placeholder={`Paste your PRD here...\n\nTip: Include Objective, Target Users, Key Requirements, and Success Criteria.`}
                rows={12}
                className="w-full resize-y rounded-xl border border-zinc-800 bg-zinc-950/60 px-4 py-3 text-sm leading-6 text-zinc-100 placeholder:text-zinc-600 outline-none ring-indigo-500/40 focus:ring-2"
              />

              <div className="mt-2 text-xs text-zinc-500">
                Minimum 20 characters required.
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-xl border border-red-900/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                onClick={onGenerate}
                disabled={!canSubmit}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Generating…
                  </>
                ) : (
                  "Generate"
                )}
              </button>

              <div className="text-xs text-zinc-400">
                You’ll be redirected to a run page with steps + final output.
              </div>
            </div>
          </div>
        </section>

        {/* Footer help */}
        <div className="mt-8 grid gap-4 text-xs text-amber-50 sm:grid-cols-3">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4">
            <div className="text-zinc-200, font-bold">✅ Structured output</div>
            <div className="mt-1">Headings, scannable layout, and citations.</div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4">
            <div className="text-zinc-200, font-bold">🧠 Agent visibility</div>
            <div className="mt-1">Researcher → Writer → Fact-checker → Polisher.</div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4">
            <div className="text-zinc-200, font-bold">🔒 More reliable runs</div>
            <div className="mt-1">Server-side logging + completed final saved.</div>
          </div>
        </div>
      </div>
    </main>
  );
}

# Multi-Agent PRD → Blog Generator

A full-stack AI application that transforms Product Requirements Documents (PRDs) into **publish-ready marketing blog posts** using a **multi-agent LLM pipeline**, complete with research, fact-checking, citations, and a polished frontend experience.

---

## ✨ Overview

Product teams write PRDs for internal alignment. Marketing teams need clear, audience-ready narratives.

This project bridges that gap.

The **Multi-Agent PRD → Blog Generator** accepts a PRD as input and produces:
- A structured, non-technical marketing blog post (800–1200 words)
- Transparent agent steps (Researcher → Writer → Fact-Checker → Polisher)
- Source-aware claims with citations
- A clean, modern UI for both input and run-level inspection

---

## 🚀 Key Features

### 🧠 Multi-Agent Content Pipeline
The backend orchestrates multiple specialized agents:
1. **Researcher** – Extracts PRD facts, gathers best-practice context, and sources citations
2. **Writer** – Drafts a structured blog post using only approved PRD facts and cited sources
3. **Fact-Checker** – Validates claims, structure, completeness, and citation strength
4. **Polisher** – Refines tone, flow, and clarity for final publication

Each step is logged and visible in the UI.

---

### 📄 Structured, Publish-Ready Output
- Clear headings and scannable layout
- Non-technical, professional tone
- Explicit `END_OF_POST` enforcement to prevent truncation
- Length control (800–1200 words)
- Only PRD-backed product claims
- Best-practice claims supported by citations

---

### 🖥️ Modern Frontend (Next.js + Tailwind)
- Dark, high-contrast, production-quality UI
- Emphasis on project identity at first glance
- PRD input form with validation and character counter
- Dedicated run page showing:
  - PRD
  - Agent steps (inputs, outputs, metadata)
  - Final blog post
- Auto-refresh while runs are processing

---

### 🔒 Reliable Server-Side Logging
- All runs, agent steps, and final posts are persisted in Supabase
- Uses server-side Supabase client (service role) for reliability
- Frontend never depends on fragile client-side writes

---

## 🧱 Tech Stack

### Frontend
- **Next.js (App Router)**
- **React**
- **Tailwind CSS**
- Client-side Supabase (read-only)

### Backend
- **Next.js API Routes**
- **OpenAI API**
- **Zod** (request validation)
- **Supabase (Postgres + JSONB)**

### Infrastructure
- Supabase tables:
  - `runs`
  - `agent_logs`
  - `posts`

---

## 📁 Project Structure

```
src/
├─ app/
│  ├─ page.tsx                    # Home page (PRD input)
│  ├─ api/
│  │  └─ generate/
│  │     └─ route.ts              # Multi-agent orchestration
│  └─ runs/
│     └─ [runId]/
│        └─ page.tsx              # Run timeline + final output
│
├─ lib/
│  ├─ agents/
│  │  ├─ researcher.ts
│  │  ├─ writer.ts
│  │  ├─ factChecker.ts
│  │  └─ polisher.ts
│  ├─ openai.ts
│  ├─ llmConfig.ts
│  ├─ serpapi.ts
│  ├─ supabaseServer.ts
│  └─ supabaseBrowser.ts
│
├─ public/
├─ globals.css
└─ layout.tsx
```

---

## 🧠 How the Pipeline Works

1. **User submits PRD** on the home page
2. `/api/generate` creates a new `run`
3. Agents execute sequentially:
   - Researcher extracts facts + sources
   - Writer drafts the post
   - Fact-checker validates claims and structure
   - Writer revises if needed
   - Polisher finalizes output
4. Each step is logged in `agent_logs`
5. Final blog post is saved to `posts`
6. UI redirects to `/runs/[runId]` for full visibility

---

## 🧪 Reliability Safeguards

- Zod validation for all requests
- Explicit `END_OF_POST` enforcement
- Retry loop for writer + fact-checker
- Payload size protection
- In-memory fallback for agent steps
- Server-side Supabase writes to avoid RLS issues

---

## 🖼️ UI Highlights

- Clear emphasis on **project name and purpose**
- Improved text sizing for readability
- Structured cards and sections
- Agent steps expandable with input/output
- Final blog post rendered cleanly for review

---

## ▶️ Running Locally

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd multi-agent-prd-blog-generator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file in the root directory (see Environment Variables section below)

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

---

## ⚙️ Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# OpenAI Configuration
OPENAI_API_KEY=your_openai_key

# SerpAPI Configuration (for research agent)
SERPAPI_API_KEY=your_serpapi_key
```

---

## 📦 Database Setup

The application requires the following Supabase tables:

### `runs` table
```sql
create table runs (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamp with time zone default now(),
  prd_text text not null,
  status text not null,
  metadata jsonb
);
```

### `agent_logs` table
```sql
create table agent_logs (
  id uuid primary key default uuid_generate_v4(),
  run_id uuid references runs(id),
  created_at timestamp with time zone default now(),
  agent_name text not null,
  input jsonb,
  output jsonb,
  metadata jsonb
);
```

### `posts` table
```sql
create table posts (
  id uuid primary key default uuid_generate_v4(),
  run_id uuid references runs(id),
  created_at timestamp with time zone default now(),
  content text not null,
  metadata jsonb
);
```

---

## 🚢 Deployment

This project is optimized for deployment on [Vercel](https://vercel.com):

1. Push your code to a Git repository (GitHub, GitLab, or Bitbucket)
2. Import the project into Vercel
3. Add all environment variables in the Vercel project settings
4. Deploy!

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Powered by [OpenAI](https://openai.com/)
- Database by [Supabase](https://supabase.com/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)

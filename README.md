# Engenharia Viva: Interactive Software Engineering Lab

> **PT-BR**: Laboratório interativo em 3D (Next.js 16, Three.js e PostgreSQL/Neon) com **10 princípios fundamentais de Engenharia de Software**. Cada módulo reúne simulação *Com vs. Sem*, diagrama animado próprio, telemetria real, código fonte comentável e casos reais de portfólio.
>
> **EN**: An interactive 3D engineering sandbox (Next.js 16, Three.js, and PostgreSQL/Neon) covering **10 core Software Engineering principles**. Each lab pairs *With vs. Without* controls, a dedicated animated flow diagram, real telemetry, source code inspection, and portfolio case studies.

---

## The 5 Architecture Layers and 10 Labs

| Layer | Principle | Execution Mode | Interactive Highlights |
|---|---|---|---|
| **1. Frontend & UX** | **UX Architecture** | Live React / SSR | Streaming SSR, fixed-height skeletons (0 CLS), Optimistic UI with rollback, multi-viewport preview, and parallel streaming diagram |
| **1. Frontend & UX** | **Memoization** | Live React | Live render profiler, 3D component tree, and `React.memo` isolation diagram comparing cascade renders against targeted updates |
| **2. Edge & Traffic** | **Rate Limiting** | Live API | Real `200 OK` vs. `429 Too Many Requests` and `X-RateLimit-*` headers using **Token Bucket** and **Sliding Window** |
| **2. Edge & Traffic** | **Load Balancing** | 3D Engine | Round Robin, Least Connections, and Weighted routing; click any 3D server tower to take it offline and test failover |
| **3. Application** | **Caching** | Live API | Cache-Aside (`TtlLruCache`) with configurable TTL, burst requests, and manual invalidation |
| **3. Application** | **Idempotency** | Live Postgres / API | Fire 5x concurrent checkout retries with and without a persisted `Idempotency-Key` to inspect ledger deduplication |
| **4. Data & Async** | **Database Indexing** | Live Postgres / Neon | Race `Seq Scan` against `B-Tree Index Scan` across 50,000 rows with live `EXPLAIN ANALYZE`, a 3D B-Tree, and a disk-page sweep diagram |
| **4. Data & Async** | **Messaging & Queues** | 3D Engine | Synchronous HTTP stalls vs. async broker (`202 Accepted`), scalable workers, retries, and a Dead Letter Queue (DLQ) |
| **5. Quality & Delivery** | **Automated Testing** | Interactive Suite | Inject real mutant bugs into `calculateOrderTotal()` and watch Unit, Integration, and E2E gates intercept regressions |
| **5. Quality & Delivery** | **DevOps & CI/CD** | 3D Pipeline | Run `Lint → Test → Build → Rollout` across Recreate, Blue-Green, and Canary with automated 4-second rollback |

---

## Running Locally

### Option A: Zero-Config Mode (no Docker or `.env` needed)

```bash
npm install
npm run test     # Runs Vitest unit tests across all core engines
npm run dev      # Starts on http://localhost:3000 with deterministic in-memory fallback
```

### Option B: Local PostgreSQL via Docker Compose

```bash
docker compose up -d
cp .env.example .env
# Set DATABASE_URL="postgresql://sep_user:sep_password@localhost:5432/sep_lab" in .env
npm run db:push
npm run db:seed  # Inserts 50,000 compact rows and runs ANALYZE
npm run dev
```

---

## Deploying to Vercel + NeonDB (Free Tier)

The database layer fits comfortably inside **NeonDB Free Tier quotas** (100 CU-hrs/month, 1 GB storage, 5 GB egress):
- Uses `@neondatabase/serverless` over HTTP with no idle pooled connections, so compute auto-suspends between visits.
- Keeps `benchmark_records` compact at 50,000 rows (`~12 MB` including B-Tree indexes, under `1.5%` of the 1 GB cap).
- Runs zero background queries; Neon only wakes when a visitor clicks a benchmark or checkout button.
- Sets `maxDuration = 15` on DB API routes so Vercel waits cleanly through cold wake-ups.
- Automatically prunes `demo_payments` and `idempotency_keys` to `250` rows max.

### Step-by-Step Deploy Guide

1. **Create a NeonDB project**
   - Create a free PostgreSQL database in the Neon console (pick a region close to your Vercel project, such as `us-east-1`).
   - Copy the connection string (`postgresql://<user>:<pass>@<endpoint>.neon.tech/<db>?sslmode=require`).

2. **Push schema and seed 50,000 rows once (from your machine)**
   - Create a local `.env` (gitignored) with:
     ```env
     DATABASE_URL="postgresql://<user>:<pass>@<endpoint>.neon.tech/<db>?sslmode=require"
     DATABASE_DRIVER="neon"
     ```
   - Run:
     ```bash
     npm run db:push
     npm run db:seed
     ```
   - `db:seed` is idempotent; re-running it skips insertion if 50,000 rows already exist.

3. **Deploy on Vercel**
   - Push this repository to GitHub and import it in Vercel (default Next.js build settings work with no extra config).
   - Under **Settings → Environment Variables** (*Production* and *Preview*), add:
     - `DATABASE_URL` = your NeonDB connection string
     - `DATABASE_DRIVER` = `neon`
   - Deploy.

4. **Post-Deploy Checks**
   - Open `https://<your-domain>/api/health` and confirm `"mode": "neon"` and `"configured": true`.
   - Confirm the top navigation badge shows **`NeonDB ativo`** (or **`Live NeonDB`** on `/en`).
   - Visit `/pt/lab/indexing` and click **Comparar Ambos** to verify real PostgreSQL `EXPLAIN ANALYZE` plans.
   - Visit `/pt/lab/idempotency`, fire **Retry Storm (5x)**, reload the page, and confirm persistence in NeonDB.

---

## Customizing Portfolio Cases

Every lab includes an **"In my portfolio" / "No meu portfólio"** drawer. Edit your own projects, metrics, stack tags, and GitHub or live URLs (in PT and EN) inside:

```text
src/content/portfolio-cases.ts
```

---

## Project Structure

```text
src/
├── app/
│   ├── [locale]/              # Bilingual routes (/pt & /en): Landing, 3D Map, 10 Labs, Legal
│   ├── api/
│   │   ├── health/            # Reports DB runtime mode without waking NeonDB
│   │   └── labs/              # Live API routes (indexing, caching, idempotency, rate-limit)
│   └── icon.png               # Custom favicon
├── components/
│   ├── flow-diagrams/         # 10 dedicated animated Sem vs. Com SVG topologies
│   ├── Label3D.tsx            # WebGL 3D billboard labels
│   └── ...                    # Floating Navbar, Command Palette (Cmd+K), Portfolio Drawer
├── core/
│   ├── principles/            # Catalog, bilingual lab guides, and flow diagram specs
│   └── engines/               # Pure, unit-tested engineering algorithms
├── infra/db/                  # Drizzle schema, Neon/pg dual client, 50k seed, and fallback store
├── content/                   # Bilingual portfolio case studies (portfolio-cases.ts)
└── features/                  # Landing View, 3D Architecture Hub, and all 10 interactive labs
```

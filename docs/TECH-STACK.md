# Technology Stack

> **Status:** Proposed
> **Last updated:** 2026-06-02
> **Owner:** Engineering

## Guiding Principles

1. **Type safety end-to-end** — Shared TypeScript types from database to UI reduce bugs and improve velocity.
2. **Production-ready defaults** — Every choice must be battle-tested, well-documented, and actively maintained.
3. **Simplicity over flexibility** — Prefer one well-understood tool over three configurable ones. YAGNI until proven otherwise.
4. **Cost-conscious scaling** — Start on managed platforms; migrate to self-hosted only when unit economics demand it.
5. **Developer experience matters** — Fast feedback loops (hot reload, instant tests, type checking) keep the team productive.

---

## Stack Summary

| Layer | Choice | Version |
|-------|--------|---------|
| Language | TypeScript | 5.x |
| Frontend | React + Next.js | 15 / 15 |
| Backend | Next.js API routes + Hono | 15 / 4.x |
| Database | PostgreSQL | 17 |
| ORM | Drizzle ORM | 0.x |
| Authentication | Auth.js (NextAuth) | 5.x |
| Validation | Zod | 3.x |
| Styling | Tailwind CSS | 4.x |
| Unit Testing | Vitest | 3.x |
| E2E Testing | Playwright | 1.x |
| Linting | ESLint + Prettier | 9.x / 3.x |
| Package Manager | pnpm | 10.x |
| CI/CD | GitHub Actions | — |
| Deployment | Vercel (staging + prod) | — |

---

## Detailed Decisions

### 1. Language: TypeScript

**Decision:** TypeScript as the sole language across the entire stack.

**Rationale:**
- Eliminates the context-switch cost of multiple languages.
- End-to-end type safety from database schema (via Drizzle) through API layer to UI components.
- Largest ecosystem of libraries and tooling.
- Excellent IDE support (VS Code, WebStorm).

**Trade-offs:**
- Slight build-time overhead compared to Go or Rust — acceptable for our scale.
- Not ideal for CPU-intensive workloads — we can introduce isolated microservices in Go later if needed.

**When to reconsider:** If we need heavy data-processing pipelines or ML inference, introduce Python or Go for those specific services only.

---

### 2. Frontend: React + Next.js

**Decision:** Next.js with the App Router, React Server Components, and Server Actions.

**Rationale:**
- Industry standard with the largest talent pool and ecosystem.
- Server Components reduce client-side JavaScript shipped to users.
- File-based routing, API routes, and middleware built in — fewer decisions to make.
- Vercel (Next.js creators) provides zero-config deployment with excellent DX.
- Strong TypeScript integration.

**Alternatives considered:**

| Option | Why rejected |
|--------|-------------|
| Vue + Nuxt | Smaller ecosystem, fewer enterprise deployments, harder hiring. |
| Svelte + SvelteKit | Superior runtime performance but significantly smaller ecosystem and community. Higher risk for a new project. |
| Astro | Excellent for content sites but less suited for interactive web applications. |

**Trade-offs:**
- Heavier framework than Svelte or Astro — mitigated by Server Components and code splitting.
- Vercel coupling — mitigated by Next.js being open-source and deployable anywhere.
- App Router still evolving — we commit to staying on the latest stable version.

---

### 3. Backend: Next.js API Routes + Hono

**Decision:** Use Next.js API routes for simple CRUD endpoints and Hono for any standalone API services.

**Rationale:**
- Next.js API routes handle 90% of backend needs without a separate server — fewer moving parts.
- Hono provides a lightweight, edge-compatible alternative when we need a standalone API (e.g., webhooks, background workers).
- Both are TypeScript-native with excellent type inference.
- Hono's middleware ecosystem is growing fast and works on any runtime (Node, Bun, Deno, Edge).

**Alternatives considered:**

| Option | Why rejected |
|--------|-------------|
| Express | Legacy, slower, weak TypeScript support. Not recommended for new projects in 2025+. |
| Fastify | Excellent performance but adds a separate server process. Unnecessary complexity for initial scope. |
| Python FastAPI | Introduces a second language. Only justified if we need ML/data science capabilities. |
| Go / Rust | Overkill for initial scope. High performance but slow development velocity and steeper hiring curve. |

**Trade-offs:**
- Next.js API routes have request size and timeout limits on Vercel (designed for quick responses, not long-running jobs).
- Hono is newer than Express — smaller but growing middleware ecosystem.

**When to reconsider:** If we need long-running background jobs, introduce a dedicated worker service (likely Hono on Railway/Fly.io). If we need ML inference, add a Python microservice.

---

### 4. Database: PostgreSQL

**Decision:** PostgreSQL as the primary (and initially only) data store.

**Rationale:**
- Most capable relational database — JSONB, arrays, full-text search, CTEs, window functions.
- ACID compliance for reliable transactions.
- Excellent managed options (Supabase, Neon, Railway, Vercel Postgres).
- Strong ORM support (Drizzle, Prisma, Kysely).
- Scales from prototype to millions of rows without architecture changes.

**Alternatives considered:**

| Option | Why rejected |
|--------|-------------|
| MySQL | Fewer advanced features. PostgreSQL's JSONB alone justifies the switch. |
| SQLite | Single-writer limitation. Great for local-first but not for a multi-user web app. |
| MongoDB | No joins, eventual consistency risks, schema flexibility becomes schema chaos. PostgreSQL JSONB covers document needs. |
| Redis | Not suitable as a primary store. Will add later for caching/rate-limiting if needed. |

**Trade-offs:**
- Slightly more complex setup than SQLite — acceptable with managed providers.
- Connection pooling needed on serverless — Neon and Supabase handle this natively.

**Managed provider:** Start with Neon or Supabase for generous free tiers, branching, and connection pooling. Self-host later if unit economics require it.

---

### 5. ORM / Database Layer: Drizzle ORM

**Decision:** Drizzle ORM for all database interactions.

**Rationale:**
- SQL-like TypeScript API — you see the SQL you're writing.
- Zero runtime overhead (no heavy query engine like Prisma).
- Type-safe schema definitions that serve as source of truth.
- Excellent migration story with `drizzle-kit`.
- Works natively with PostgreSQL, MySQL, SQLite.

**Alternatives considered:**

| Option | Why rejected |
|--------|-------------|
| Prisma | Heavier runtime, generated client adds build complexity, query engine overhead. Better DX for schema-first but Drizzle catches up fast. |
| Kysely | More flexible but requires manual schema typing. Drizzle provides schema-as-code. |
| Raw SQL | No type safety, manual mapping boilerplate. Use via `drizzle.sql` for complex queries only. |

**Trade-offs:**
- Drizzle is newer than Prisma — fewer community resources and examples.
- Some advanced features (multi-schema, complex migrations) are still maturing.

**Convention:** Use Drizzle for all standard queries. Fall back to `drizzle.sql` for complex queries, CTEs, or performance-critical paths.

---

### 6. Authentication: Auth.js (NextAuth v5)

**Decision:** Auth.js v5 with database-backed sessions.

**Rationale:**
- Native Next.js integration (middleware, route handlers).
- Zero-setup OAuth providers (Google, GitHub, email, etc.).
- Self-hosted — no vendor lock-in or per-user pricing.
- Database adapter for PostgreSQL (via Drizzle adapter).
- Supports both session-based and JWT strategies.

**Alternatives considered:**

| Option | Why rejected |
|--------|-------------|
| Clerk | Excellent DX and UI components but vendor lock-in and costs scale with MAU. Re-evaluate if we need pre-built auth UI urgently. |
| Lucia | Full control but we'd build and maintain password reset, 2FA, OAuth flows ourselves. Not worth the effort. |
| Supabase Auth | Couples auth to Supabase. Limiting if we change database providers. |
| Custom auth | Security risk and maintenance burden. Auth is hard; delegate to a library. |

**Trade-offs:**
- Auth.js documentation can be sparse for advanced flows.
- Less pre-built UI compared to Clerk.
- Next.js-centric — if we add a non-Next.js service, we'll need to share session validation logic.

---

### 7. Validation: Zod

**Decision:** Zod for all input validation (API boundaries, form submissions, environment variables).

**Rationale:**
- TypeScript-first schema validation with automatic type inference.
- Works everywhere: API routes, React forms, environment config.
- Composable schemas — build complex validations from simple primitives.
- Integrates with React Hook Form, tRPC, and most form libraries.

**Convention:** Validate at the boundary. Every API route validates its input with a Zod schema before processing.

---

### 8. Styling: Tailwind CSS

**Decision:** Tailwind CSS v4 with the Next.js integration.

**Rationale:**
- Utility-first CSS eliminates naming decisions and dead CSS.
- Excellent DX with IntelliSense plugin.
- Tree-shaken — only used classes ship to production.
- Works with any component library (shadcn/ui, Radix, Headless UI).

**Component library:** Use shadcn/ui for accessible, composable primitives. Copy components into the codebase (not a dependency) for full control.

---

### 9. Testing: Vitest + Playwright

**Decision:** Vitest for unit/integration tests, Playwright for end-to-end tests.

**Vitest rationale:**
- Native ESM support, instant hot reload in watch mode.
- Jest-compatible API (easy migration if needed).
- Built-in TypeScript, coverage, and benchmarking.

**Playwright rationale:**
- Cross-browser (Chromium, Firefox, WebKit).
- Auto-waiting for elements — fewer flaky tests than Cypress.
- Test recorder for quick test generation.
- Parallel execution out of the box.

**Testing strategy (pyramid):**

```
         /\
        / E2E \          ← Playwright: critical user journeys (5-10 tests)
       /________\
      /  Integration \   ← Vitest: API routes with test database (50-100 tests)
     /________________\
    /    Unit Tests    \ ← Vitest: business logic, utilities (200+ tests)
   /____________________\
```

**Alternatives considered:**

| Option | Why rejected |
|--------|-------------|
| Jest | Slower, not ESM-native, requires more config. Vitest is the modern successor. |
| Cypress | Slower and flakier than Playwright. Debugging GUI is nice but doesn't compensate. |

---

### 10. Package Manager: pnpm

**Decision:** pnpm as the sole package manager.

**Rationale:**
- Fastest installs (hard links to content-addressable store).
- Strict dependency resolution — catches phantom dependencies.
- Built-in workspace support for potential monorepo.
- Smaller disk footprint than npm/yarn.

---

### 11. CI/CD: GitHub Actions

**Decision:** GitHub Actions for continuous integration and deployment.

**Rationale:**
- Native GitHub integration (no separate CI service).
- Generous free tier for public and private repos.
- Marketplace of reusable actions.
- Vercel handles deployment automatically on merge to `main`.

**Pipeline:**
1. On PR: lint, type-check, unit tests, integration tests.
2. On merge to `main`: deploy to staging (Vercel preview).
3. Manual promotion to production (Vercel production deploy).

---

### 12. Deployment: Vercel

**Decision:** Vercel for staging and production hosting.

**Rationale:**
- Zero-config Next.js deployment (creators of Next.js).
- Preview deployments on every PR — instant review environments.
- Edge functions for low-latency responses globally.
- Generous hobby tier; pro tier scales reasonably.

**Alternatives considered:**

| Option | Why rejected |
|--------|-------------|
| Railway | More flexible (any language) but less optimized for Next.js. Consider for worker services. |
| Fly.io | Better for Docker-native global deployment but more operational overhead. |
| AWS | Overkill for current scope. Revisit if we need fine-grained infrastructure control. |
| Self-hosted | Maximum control but full ops burden. Not justified at current team size. |

**Trade-offs:**
- Vendor coupling to Vercel — mitigated by Next.js being open-source and deployable anywhere.
- Serverless execution limits (10s default, 60s max on hobby) — acceptable for API routes; use background workers for longer jobs.
- Costs increase with usage — monitor and set alerts.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────┐
│                    Browser                       │
│          React + Next.js (Client)               │
└────────────────────┬────────────────────────────┘
                     │ HTTPS
┌────────────────────▼────────────────────────────┐
│              Vercel (Edge + Serverless)          │
│  ┌──────────────────────────────────────────┐   │
│  │        Next.js App Router                │   │
│  │  ┌─────────────┐  ┌──────────────────┐  │   │
│  │  │  Pages/RSC  │  │   API Routes     │  │   │
│  │  └─────────────┘  └────────┬─────────┘  │   │
│  │                             │             │   │
│  │                    ┌────────▼─────────┐   │   │
│  │                    │   Drizzle ORM    │   │   │
│  │                    └────────┬─────────┘   │   │
│  └─────────────────────────────┼─────────────┘   │
└────────────────────────────────┼─────────────────┘
                                 │ TCP/SSL
                    ┌────────────▼────────────┐
                    │   PostgreSQL (Neon)     │
                    │   - Application data    │
                    │   - Auth sessions       │
                    └─────────────────────────┘
```

---

## Security Considerations

- **Auth tokens:** httpOnly cookies, never localStorage. Short-lived access tokens (15 min) + refresh tokens.
- **Input validation:** Zod schemas on every API boundary. No unvalidated user input reaches the database.
- **SQL injection:** Impossible with Drizzle parameterized queries. Raw SQL via `drizzle.sql` must use parameterized inputs.
- **CORS:** Explicit origin allowlists. No wildcard `*` in production.
- **Security headers:** Helmet-equivalent middleware in Next.js config.
- **Environment secrets:** Validated at startup with Zod. Never committed to git.
- **Dependency auditing:** `pnpm audit` in CI. Dependabot enabled.

---

## Development Environment

```bash
# Prerequisites
node >= 20
pnpm >= 10

# Setup
pnpm install
pnpm dev          # Start Next.js dev server
pnpm test         # Run Vitest
pnpm test:e2e     # Run Playwright
pnpm db:push      # Push Drizzle schema to database
pnpm db:studio    # Open Drizzle Studio (database GUI)
pnpm lint         # ESLint + Prettier check
pnpm typecheck    # TypeScript compiler check
```

---

## Future Considerations

These are **not** decisions for today but signals to watch:

| Signal | Potential Action |
|--------|-----------------|
| Background jobs needed (email, reports) | Add Inngest or Trigger.dev for durable job queue |
| Real-time features (notifications, chat) | Add Pusher or use Supabase Realtime |
| File uploads needed | Add S3/R2 with presigned URLs |
| Search becomes complex | Add Meilisearch or Typesense |
| API consumed by mobile apps | Extract shared API as tRPC or OpenAPI layer |
| Traffic exceeds Vercel limits | Evaluate Fly.io or self-hosted Docker |
| Team grows beyond 5 devs | Consider Turborepo for monorepo caching |
| ML/AI features needed | Add Python microservice with FastAPI |

---

## Revision History

| Date | Author | Changes |
|------|--------|---------|
| 2026-06-02 | Engineer Agent | Initial technology stack proposal |

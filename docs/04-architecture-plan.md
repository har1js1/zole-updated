# Architecture plan — separate greenfield solution

## Positioning

**New product.** Borrow **workflows and scoring concepts** from the analyzed legacy app; do **not** ship a refactor of `zole-punkti` or maintain API/path compatibility.

Priorities in order:

1. **Security** — modern auth, server-side truth, rate limits  
2. **Design** — premium, calm, obvious for all ages  
3. **Responsiveness** — phone-first, excellent TV mode  
4. **Code quality** — strict TS, tested domain, thin UI  

See [06-engineering-standards.md](06-engineering-standards.md) for the full bar.

## Stack (final recommendation)

| Layer | Choice | Why this project |
|-------|--------|------------------|
| Web | **Vite**, **React 19**, **TypeScript (strict)** | Rich multi-flow UI, mature a11y ecosystem, excellent mobile perf when split correctly |
| Routing | **React Router 7** | Clear `/admin`, `/t/:slug`, deep links for TV |
| Styling | **Tailwind 4** + **design tokens** | Fast iteration, consistent spacing, responsive utilities |
| UI kit | **Radix UI** + internal component library | Focus management, dialogs, accessible primitives — required for older users |
| Forms | **React Hook Form** + **Zod** resolver | Large touch-friendly forms without re-render jank |
| Server state | **TanStack Query v5** | Cache + optimistic hand entry with rollback |
| Real-time | **SSE** via `@microsoft/fetch-event-source` | One-way broadcast fits scoreboard; simpler ops than WebSockets |
| API | **Hono** on **Node 22 LTS** | Lightweight, typed middleware, first-class SSE, easy Zod integration |
| ORM | **Drizzle** + **PostgreSQL** | Typed schema, migrations, good fit for tournaments/hands/rankings |
| Sessions | **Redis** (or Postgres session table at small scale) | Revocable sessions, rate-limit counters, optional SSE pub/sub |
| Tests | **Vitest**, **Playwright**, **MSW** | Unit domain, API contract, E2E critical paths |
| CI | GitHub Actions (or similar) | lint, test, typecheck, build on every PR |

**Not using for v1:** Next.js (no SSR need for app shell), Firebase (custom tournament rules), legacy JSON file as source of truth.

## Monorepo layout

```
apps/
  web/                 # Player, host, admin, live views
  api/                 # Hono app, Drizzle, SSE hub
packages/
  scoring/             # Pure functions + exhaustive tests
  shared/              # Zod schemas, DTO types, constants
  eslint-config/       # Optional shared lint config
docs/
```

## Domain layer

- All point math in `packages/scoring` — configurable presets (defaults documented in [02-domain-zole-scoring.md](02-domain-zole-scoring.md)).
- API calls `scoring.computeHand()` on every create/update; rejects client mismatch.
- Leaderboard derived in SQL or deterministic reducer — same output as scoring package for tests.

## Real-time architecture

```
┌─────────┐  POST /hands   ┌─────────┐     NOTIFY      ┌─────────┐
│  Web    │───────────────►│   API   │────────────────►│ Postgres│
│ Query   │◄── SSE patch ──│  + Hub  │                 └─────────┘
└─────────┘                └────┬────┘
                                │ publish (multi-instance)
                                ▼
                           Redis channel
```

Events: `tournament.updated`, `hand.created`, `hand.updated`, `hand.deleted`, `leaderboard.updated`.

Client merges into Query cache; optimistic UI for hand create with server reconciliation.

## Web information architecture

| Route | Purpose |
|-------|---------|
| `/` | Landing: join by code, browse public archives (optional) |
| `/join` | Code entry, session establishment |
| `/t/:slug` | Tournament hub |
| `/t/:slug/table/:tableId` | Hand entry wizard |
| `/t/:slug/live` | Rankings / TV |
| `/t/:slug/host/*` | Host dashboard (protected) |
| `/admin/*` | Platform admin (protected) |
| `/history/:id` | Archived results + rankings |

Slug = human-shareable id (not legacy hex `tid` requirement).

## Phases

### Phase 1 — Foundation (week 1–2)

- Monorepo, CI, tokens, Button/Card/Input, strict TS  
- Drizzle schema: tournaments, members, tables, hands, archives  
- Scoring package + tests  

### Phase 2 — API + auth (week 2–3)

- Create tournament, join, host elevation  
- Hand CRUD with server scoring  
- SSE stream + integration tests  

### Phase 3 — Player experience (week 3–4)

- Join flow, table wizard, live board  
- Responsive polish, skeletons, error boundaries  

### Phase 4 — Host + admin (week 4–5)

- Rounds, seating, corrections, archive  
- Admin list/manage  

### Phase 5 — Hardening

- Playwright E2E, load test SSE, security review checklist, Lighthouse mobile ≥ 90  

## Design reference

- Mood: private club, evening tournament, cards as subtle motif — not casino neon.  
- Implement in `apps/web/src/styles/tokens.css` + Storybook (optional) for component review.

## Legacy document

[03-legacy-analysis.md](03-legacy-analysis.md) — **reference only**. Do not add “compat layer” tasks to the backlog unless explicitly requested.
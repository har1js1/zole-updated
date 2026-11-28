# Zole — Agent Guide

Real-time tournament and hand scoring for **Zole** (Latvian card game). This document is the entry point for humans and coding agents. Read it before writing code.

## Product stance

This is a **separate greenfield product**, not a fork or deploy of `zole-punkti`. The old zip was analyzed for **domain and workflows only**. We ship **new** APIs, auth, UI, and persistence with **excellent** code quality, security, design, and responsiveness (see [docs/06-engineering-standards.md](docs/06-engineering-standards.md)).

## What we are building

A **mobile-first**, **Latvian-language** web app where:

- Players join a tournament with a **secret code**, pick their table, and **log hand points** that everyone sees **in real time**.
- A **host (rīkotājs)** creates tournaments, registers players, runs rounds, and archives results.
- A separate **admin** route manages all active tournaments (server-wide `ADMIN_PASSWORD`).
- **Rankings** (lielie punkti + mazie punkti bilance) persist in the API/database and survive after tournaments end.

**Not in scope for v1:** playing Zole in the browser (no card UI). This is a **scoreboard and tournament manager** only.

## Required reading (in order)

| Doc | Purpose |
|-----|---------|
| [docs/06-engineering-standards.md](docs/06-engineering-standards.md) | **Quality, security, design, responsiveness bar** |
| [docs/04-architecture-plan.md](docs/04-architecture-plan.md) | Greenfield stack, API, real-time, phases |
| [docs/02-domain-zole-scoring.md](docs/02-domain-zole-scoring.md) | Point tables, standings — domain reference |
| [docs/05-ux-accessibility.md](docs/05-ux-accessibility.md) | Older players, touch targets, plain Latvian copy |
| [docs/01-product-vision.md](docs/01-product-vision.md) | Routes, personas, success criteria |
| [docs/03-legacy-analysis.md](docs/03-legacy-analysis.md) | Legacy zip — **reference only**, no API parity |

External rules reference: [spelezoli.lv/game-rule](https://spelezoli.lv/game-rule) (card play). Host-configurable presets on the platform.

## Repository layout (target)

```
zole-updated/
  apps/
    web/          # Vite + React + TS — player, host, admin, TV views
    api/          # Node (Hono or Fastify) — REST + SSE, persistence
  packages/
    scoring/      # Pure TS: BASE rules, deltas(), stand(), lpFor() — unit tested
    shared/       # API types, Zod schemas
  docs/           # Product + domain (this folder)
  .cursor/rules/  # Short agent rules
```

Until scaffolding exists, implement new logic in `packages/scoring` first, then wire API and UI.

## Golden rules for agents

1. **Greenfield** — New `/api/v1` design, Drizzle schema, Radix-based UI — no copying legacy file structure or SHA256-in-URL tokens.
2. **Server is source of truth** — Hand points computed on API with `packages/scoring`; never trust client-only math.
3. **Scoring is pure** — No React in `packages/scoring`; full Vitest coverage on presets and edge cases.
4. **Security by default** — Argon2id, httpOnly sessions, rate limits, Zod everywhere — [06-engineering-standards.md](docs/06-engineering-standards.md).
5. **Design system** — Use tokens and `components/ui`; premium, calm, mobile-first; Lighthouse mobile ≥ 90 target.
6. **Real-time** — SSE with typed events; patch TanStack Query cache; optimistic save with rollback.
7. **Latvian UI** — User-facing strings in Latvian (`lv`). Code and agent docs in English.
8. **Small diffs** — One feature per PR; no unrelated refactors.

## Legacy reference (do not port blindly)

Analyzed snapshot: `zole-punkti-main` — use for feature checklist and default point presets only. **Do not** treat its API, crypto, or monolith as implementation template.

## Task workflow

Use **`/next`** in Agent chat to implement a single item from [docs/IMPLEMENTATION_TASKS.md](docs/IMPLEMENTATION_TASKS.md). The agent must pick the lowest **runnable** pending task (all `depends_on` are `done`); if blocked, report blockers instead of skipping ahead. Do not run tests in the agent; the developer commits after manual `pnpm test` with `git add .`, then `git commit -m`, then `git push` (see task list).

## Commands (once scaffolded)

```bash
pnpm install
pnpm dev          # web + api
pnpm test         # scoring package + API
pnpm build
```

## Environment (API)

| Variable | Purpose |
|----------|---------|
| `PORT` | HTTP port (default 3000) |
| `DATABASE_URL` | Postgres (rankings, archives) |
| `REDIS_URL` | Optional: pub/sub + hot state |
| `ADMIN_PASSWORD` | Admin route / global tournament list |
| `SESSION_SECRET` | Sign cookies |
| `REDIS_URL` | Sessions + optional SSE fan-out |

## When stuck

- Scoring wrong? Tests in `packages/scoring` and [02-domain-zole-scoring.md](docs/02-domain-zole-scoring.md).
- Auth/session issues? [06-engineering-standards.md](docs/06-engineering-standards.md).
- UX too complex? [05-ux-accessibility.md](docs/05-ux-accessibility.md) — wizard, one primary action per screen.
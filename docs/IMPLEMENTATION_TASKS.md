# Implementation tasks (`/next`)

One task per `/next` invocation. **Do not run tests** in the agent — the developer runs them manually, commits when green.

Update this file after each task: set `status: done`.

## Dependency graph

Tasks run in order. **`depends_on`** must all be `done` before a task is runnable.

```text
01 → 02 → 03 → 04 → 05 → 06 → 07
                    └──────────────┬→ 08 → 10
06,03 ──────────────────────────→ 09
06 ─────────────────────────────→ 11
```

| Task | depends_on |
|------|------------|
| 01 | — |
| 02 | 01 |
| 03 | 02 |
| 04 | 03 |
| 05 | 03, 04 |
| 06 | 05 |
| 07 | 02 |
| 08 | 06 |
| 09 | 06, 03 |
| 10 | 05, 06, 08 |
| 11 | 06 |

`/next` picks the **lowest-numbered pending** task whose dependencies are satisfied.

---

## Task 01 — Agent docs & rules

- **status:** done
- **depends_on:** —
- **scope:** `AGENTS.md`, `docs/`, `.cursor/rules/`
- **test:** none
- **git add:** `AGENTS.md README.md docs .cursor/rules`
- **commit:** `docs: add agent guide and product architecture docs`

---

## Task 02 — Monorepo scaffold

- **status:** done
- **depends_on:** 01
- **scope:** root `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, `.gitignore`, `.env.example`
- **test:** none
- **git add:** `package.json pnpm-workspace.yaml tsconfig.base.json .gitignore .env.example`
- **commit:** `chore: scaffold pnpm monorepo and shared TypeScript config`

---

## Task 03 — Scoring package

- **status:** done
- **depends_on:** 02
- **scope:** `packages/scoring`
- **test:** `pnpm --filter @zole/scoring test`
- **git add:** `packages/scoring`
- **commit:** `feat(scoring): add hand deltas, standings, and Vitest coverage`

---

## Task 04 — Shared schemas

- **status:** done
- **depends_on:** 03
- **scope:** `packages/shared`
- **test:** `pnpm --filter @zole/shared typecheck`
- **git add:** `packages/shared`
- **commit:** `feat(shared): add Zod validation for tournaments and hands`

---

## Task 05 — API core

- **status:** done
- **depends_on:** 03, 04
- **scope:** `apps/api`
- **test:** `pnpm --filter @zole/api test`
- **git add:** `apps/api`
- **commit:** `feat(api): add REST, SSE, SQLite store, and server-side scoring`

---

## Task 06 — Web MVP

- **status:** done
- **depends_on:** 05
- **scope:** `apps/web` (home, join, tournament, table wizard, live)
- **test:** `pnpm --filter @zole/web typecheck`
- **git add:** `apps/web`
- **commit:** `feat(web): add mobile-first join, table wizard, and live board`

---

## Task 07 — `/next` workflow

- **status:** done
- **depends_on:** 02
- **scope:** `.cursor/commands/next.md`, this file, README section
- **test:** none (reload window; confirm `/next` in menu)
- **git add:** `.cursor/commands/next.md docs/IMPLEMENTATION_TASKS.md README.md AGENTS.md`
- **commit:** `chore: add /next command and implementation task tracker`

**Acceptance**

- [x] `.cursor/commands/next.md` exists
- [x] Dependency checks documented for `/next`

---

## Task 08 — Host session after create

- **status:** pending
- **depends_on:** 06
- **scope:** After `POST /tournaments`, web calls `/join` with host code so cookie is set before `/t/:slug`
- **test:** `pnpm --filter @zole/web typecheck`
- **git add:** `apps/web/src/pages/HomePage.tsx`
- **commit:** `fix(web): establish host session when creating a tournament`

**Acceptance**

- [ ] Creator reaches tournament menu without re-entering host password
- [ ] SSE stream works immediately on tournament page

---

## Task 09 — Custom & Pule hand entry (UI)

- **status:** pending
- **depends_on:** 06, 03
- **scope:** `TablePage.tsx` — custom numeric inputs; Pule one-tap save
- **test:** `pnpm --filter @zole/scoring test` + manual hand save
- **git add:** `apps/web/src/pages/TablePage.tsx`
- **commit:** `feat(web): support Custom and Pule hand entry on table`

**Note:** Runnable in parallel with 08 after 06 is done; `/next` still picks the lower id first (08 before 09).

---

## Task 10 — Host next round (API + minimal UI)

- **status:** pending
- **depends_on:** 05, 06, 08
- **scope:** `store.advanceRound()`, `POST /api/v1/tournaments/:slug/next-round` (host only), button on tournament hub for host role
- **test:** `pnpm --filter @zole/api test`
- **git add:** `apps/api/src/store.ts apps/api/src/store.test.ts apps/api/src/app.ts apps/web/src/lib/api.ts apps/web/src/pages/TournamentPage.tsx`
- **commit:** `feat: host can advance tournament round and re-seat tables`

**Blocked until:** 08 (host session after create)

**Rules**

- Host session only; re-seat by LP then SM via `seatPlayers` on sorted names
- SSE notify after advance

---

## Task 11 — Production polish (small)

- **status:** pending
- **depends_on:** 06
- **scope:** `apps/web/src/vite-env.d.ts`, tournament index default route, empty live copy
- **test:** `pnpm --filter @zole/web build`
- **git add:** `apps/web`
- **commit:** `chore(web): fix build types and tournament default route`

**Note:** Runnable after 06; `/next` runs 08 → 09 → … before 11 while those stay pending.

---

## After all tasks

```bash
pnpm install
pnpm test
pnpm --filter @zole/web build
```
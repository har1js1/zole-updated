# Zole — real-time tournament points

Greenfield app: React + Vite UI, Hono API, SQLite persistence, shared scoring library with tests.

## Setup

```bash
pnpm install
cp .env.example .env   # repo root (or apps/api/.env); API loads both on start
```

**API** (port 3001):

```bash
pnpm --filter @zole/api dev
```

If you see **`EADDRINUSE: :::3001`**, another API is still running (earlier terminal or `tsx watch`). Stop it with Ctrl+C in that window, or on Windows:

```bash
netstat -ano | findstr :3001
taskkill //PID <pid> //F
```

**Web** (port 5173, proxies `/api` when `VITE_API_URL` is empty):

```bash
pnpm --filter @zole/web dev
```

Set `WEB_ORIGIN=http://localhost:5173` on the API for CORS. Set `ADMIN_PASSWORD` to use `/admin`.

### Windows: blocked native modules (WDAC / `pnpm` build scripts)

- **API** uses Node’s built-in [`node:sqlite`](https://nodejs.org/api/sqlite.html) (no `better-sqlite3` compile step). Requires **Node ≥ 22.5** (you have 26).
- **Web** sets `ROLLUP_SKIP_NODE_NATIVE=1` so Vite avoids Rollup’s `.node` addon when policy blocks it.
- If `pnpm` reports **Ignored build scripts**, run `pnpm approve-builds` and allow **esbuild** (for Vite) only if the web app fails to start. You do **not** need `better-sqlite3` anymore.

After dependency changes: `pnpm install` from the repo root.

## Tests (run manually)

```bash
pnpm test
```

- `packages/scoring` — hand math, placement ties, layouts
- `apps/api` — idempotent saves, dealer edge case, leaderboard

## Implementing with `/next`

1. Open **Agent** chat and run **`/next`** (project command in `.cursor/commands/next.md`).
2. The agent completes **one** task from [docs/IMPLEMENTATION_TASKS.md](./docs/IMPLEMENTATION_TASKS.md).
3. Run the **test** command from the reply; if it passes, copy the **Commit** block in order:

```bash
git add .
git commit -m "<message from task>"
git push
```

Reload the window once if `/next` does not appear in the `/` menu.

## Docs

See [AGENTS.md](./AGENTS.md) and `docs/`.
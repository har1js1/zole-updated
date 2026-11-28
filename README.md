# Zole — real-time tournament points

Greenfield app: React + Vite UI, Hono API, SQLite persistence, shared scoring library with tests.

## Setup

```bash
pnpm install
cp .env.example apps/api/.env   # optional; or set env vars
```

**API** (port 3001):

```bash
pnpm --filter @zole/api dev
```

**Web** (port 5173, proxies `/api` when `VITE_API_URL` is empty):

```bash
pnpm --filter @zole/web dev
```

Set `WEB_ORIGIN=http://localhost:5173` on the API for CORS. Set `ADMIN_PASSWORD` to use `/admin`.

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
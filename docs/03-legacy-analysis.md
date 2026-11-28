# Legacy analysis: `zole-punkti-main` (reference only)

**Not the codebase we ship.** This document captures the analyzed zip for product discovery. The new app uses a different API, auth, database, and UI — see [04-architecture-plan.md](04-architecture-plan.md) and [06-engineering-standards.md](06-engineering-standards.md).

Source: zip `zole-punkti-main` — 4 files, production-ready monolith.

## Architecture summary

```
┌─────────────┐     REST (JSON)      ┌──────────────┐
│ index.html  │◄────────────────────►│  server.js   │
│ (SPA 120KB) │     SSE /events     │  Node HTTP   │
└─────────────┘                      └──────┬───────┘
                                            │
                                     data.json (+ optional
                                     Upstash Redis gz:zole2)
```

**Strengths**

- Battle-tested tournament flows (create, join, multi-table, rounds, archive).
- Efficient SSE: typed messages `full | cfg | add | upd | del | gone` + `Last-Event-ID` replay (~300 buffer).
- Debounced persistence (disk 1.5s, Redis ≥15s gzip).
- Rate limit on join/admin (8 failures / 6 min per IP).
- Token model: `tok` (player API), `hk` (host-only mutations), passwords hashed per `tid`.

**Weaknesses (why we rebuild)**

- Entire UI in one HTML file — unmaintainable, no component tests.
- No typed API contract; easy to break clients.
- Rankings only in JSON blob — hard to query, no relational history.
- Accessibility and routing limited; admin is a view state, not a route.

## API surface (preserve semantics)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/events?t&k` | join token query | SSE stream |
| GET | `/api/list` | — | Active tournaments `{tid,name}[]` |
| POST | `/api/create` | body passwords | Create tournament |
| POST | `/api/join` | tid + password | Returns `token`, optional `host` |
| POST | `/api/admin` | ADMIN_PASSWORD | List or enter tournament |
| POST | `/api/t/:tid/cfg` | X-Token + X-Host | Update config |
| POST | `/api/t/:tid/round` | X-Token | Add hand |
| POST | `/api/t/:tid/round/:id` | X-Host | Edit hand deltas |
| DELETE | `/api/t/:tid/round/:id` | X-Token | Delete hand |
| POST | `/api/t/:tid/order` | X-Token | Table player order + dealer |
| POST | `/api/t/:tid/archive` | X-Host | Finish + archive |
| DELETE | `/api/t/:tid` | X-Host | Delete active |
| GET | `/api/archive` | — | List archives |
| GET | `/api/archive/:id` | — | Snapshot |
| DELETE/POST | `/api/archive/:id/...` | password | claim / restore / delete |

## Tournament `cfg` shape (conceptual)

- `name`, `tid`, `players[]`, `tables[]` (`{ n, players[], dl? }`)
- `round`, `total` (0 = unlimited rounds), `start`, `limit` `{ k: n|h|t|ht, h, t, v }`
- `lp` — placement points array length 4
- `rules` — `{ mode, opp, games }`
- `tm` — timer state for time-limited rounds
- `out[]`, `showOut`, `hist[]` — seating snapshots per past round

## Client views

| View | Function |
|------|----------|
| `home` | Hero, join list, create, admin entry, local solo tables |
| `tmenu` | Hub after join |
| `table` | Hand entry + history at chosen table |
| `tv` | Leaderboard / per-round / per-table modes, fullscreen |
| `host` | Rounds, seating, timer, export, archive |
| `stats` | Sortable stats + SVG chart |
| `admin` | Global list when `ADMIN_PASSWORD` set |
| `hist*` | Archived tournament read-only |

## Real-time client flow

1. Join stores `{ token, host?, name }` in `localStorage` `myT[tid]`.
2. `EventSource` connects; first message may be `full` snapshot or replay from `Last-Event-ID`.
3. Mutations via `fetch` with headers; server broadcasts delta to all SSE clients on that `tid`.

## Features to carry forward

- Dual password (player vs host)
- Table picker persisted `tbl_${tid}`
- Dealer animation + order sync API
- Host can correct hands after the fact
- Excel export (xlsx built without deps) — v2 can use `sheetjs` or server export
- Solo mode (local only) — optional in new app; lower priority than tournament path

## Features to improve

- **Routing:** deep links `/t/:id/table`, shareable TV URL
- **Optimistic UI** with server reconciliation
- **Postgres** for archives + leaderboard queries
- **Component library** (shadcn or custom) with design tokens
- **Offline banner** when SSE disconnects (legacy silently retries via EventSource)

## Security notes for rewrite

- Keep `timingSafeEqual` for admin password
- Per-tid salted hashes for join/host passwords (legacy: `sha256(tid+':'+password)`)
- Do not expose `hk` to non-host clients in API responses after join unless password was host password
- Cap request body size (legacy 1MB)

## Optional data import (out of scope unless requested)

If organizers need historical tournaments from the old app, a one-off script may map `data.json` archives into the new Postgres schema — not a runtime compatibility layer.
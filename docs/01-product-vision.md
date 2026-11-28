# Product vision

**Separate product** from the legacy `zole-punkti` monolith — same problem space, new implementation. Quality expectations: [06-engineering-standards.md](06-engineering-standards.md).

## Problem

Zole tournaments are played at physical tables. Someone must track **mazie punkti** per hand and **lielie punkti** per table round. Paper and spreadsheets are error-prone; players want **live standings** on their phones.

## Users

| Persona | Needs |
|---------|--------|
| **Spēlētājs** | Join with code, find my table, tap result buttons, see everyone’s totals update |
| **Rīkotājs (host)** | Create event, set passwords, seat players, start next round, fix mistakes, archive |
| **Skatītājs / zāle** | Full-screen **TV** leaderboard, optional round timer |
| **Admin** | List all live tournaments, enter any as host (ops at venue) |

Many users are **50+**. They use mid-range Android phones, not daily apps. Clarity beats density.

## Core journeys

### Player

1. Open site → see active tournaments (or enter tournament ID).
2. Enter **spēlētāju parole** (join code).
3. Tournament menu → **Galda ierīce** → choose table (persisted on device).
4. New hand: dealer → game type → outcome → **Saglabāt partiju**.
5. Optional: **Pilnā tabula** for rankings without entering scores.

### Host

1. **Izveidot turnīru** (or admin creates) — name, player list, table layout, round limits, placement points.
2. Share **join code** and **host code** (must differ, min 3 chars).
3. Monitor tables, edit seating before hands exist, advance round (re-seat by standings).
4. **Beigt turnīru un saglabāt** → public archive; or delete.

### Admin

1. Route `/admin` — env-gated password.
2. List active tournaments → **Ieiet kā rīkotājs** with full host token.

## Routes (web app)

| Path | Role |
|------|------|
| `/` | Home: join, solo play (optional parity), history |
| `/t/:tid` | Tournament hub (after join) |
| `/t/:tid/table` | Score entry at a table |
| `/t/:tid/live` | TV / full leaderboard |
| `/t/:tid/stats` | Per-player stats (Lielais / Zole / …) |
| `/t/:tid/host` | Host panel (host token required) |
| `/admin` | Global admin |
| `/history` | Archived tournaments (read-only; host restore with password) |

## Success criteria

- Score saved at table appears on other devices within **2 s** on 4G/Wi‑Fi.
- A new user completes first hand entry in **under 60 s** with on-screen help.
- Standings match legacy app for the same sequence of hands (automated scoring tests).
- Lighthouse mobile performance **90+** on production build (target).

## Non-goals (v1)

- Accounts / OAuth (device remembers join tokens in `localStorage` like legacy).
- Payments, chat, video.
- Automated card recognition.

## Design direction

**Premium club feel:** dark teal background, gold accents, card-suit motifs — evolve legacy palette, not a generic admin dashboard.

- Primary green: actions and positive scores.
- Gold: headings, placement points, rank emphasis.
- Large numerics for standings (`tabular-nums`).

See [05-ux-accessibility.md](05-ux-accessibility.md).
# Domain: Zole scoring (platform)

This documents **what the app calculates**, not full card-game rules. For play rules see [spelezoli.lv/game-rule](https://spelezoli.lv/game-rule).

## Two score layers

| Term (LV) | Meaning in app |
|-----------|----------------|
| **Mazie punkti** | Per-hand points from game outcomes (`round.d[player]`) |
| **Lielie punkti (LP)** | Table placement after a **kārta** (round), from sum of mazie punkti at that table vs other players at same table |

Default placement table per host config `lp`: `[6, 4, 2, 0]` for places 1–4 at a 4-player table; 3-player tables use first three values.

**Ties:** Players with equal mazie punkti sum at a table split placement points evenly (legacy `lpFor()`).

## Hand entry model

Each saved hand (`round`) includes:

- `t` — timestamp
- `rd` — tournament round (kārta)
- `table` — table index
- `dl` — dealer name (rotates; 4-player table has one **dalītājs** who does not play the hand)
- `g` — game type key: `Lielais`, `Zole`, `Mazā zole`, `Galdiņš`, `Custom`, `Pule`
- `o` — outcome label (Latvian string from preset list)
- `d` — `Record<playerName, number>` final deltas for that hand
- Optional: `m` (main player), `pl` (pule adjustment flag)

## Default point presets (`BASE`)

Values are for the **main player** in a **3-player** active hand. Opponents get the opposite sign via `opp` multiplier (default **0.5** per opponent in 3p; in 4p main gets `v * opp * (n-1)`, each other gets `-v * opp`).

### Lielais

| Outcome | Main player |
|---------|-------------|
| Uzvara 61–90 | +2 |
| Uzvara 91+ (jaņi) | +4 |
| Uzvara visi stiķi | +6 |
| Zaudējums 31–60 | −4 |
| Zaudējums ≤30 | −6 |
| Zaudējums, nav stiķu | −8 |

### Zole

| Outcome | Main player |
|---------|-------------|
| Uzvara 61–90 | +10 |
| Uzvara 91+ (jaņi) | +12 |
| Uzvara visi stiķi | +14 |
| Zaudējums 31–60 | −12 |
| Zaudējums ≤30 | −14 |
| Zaudējums, nav stiķu | −16 |

### Mazā zole

| Uzvara | +12 |
| Zaudējums | −14 |

### Galdiņš

| Zaudētājs | −4 |

*(Classic Zole table play uses ±1/2/3 etc.; this app’s tournament preset doubles for 3-active-player accounting — keep legacy numbers unless product explicitly changes.)*

## Rule variants (`PRE`)

| Mode | Games included | Notes |
|------|----------------|-------|
| **MG** | Lielais, Zole, Mazā zole, Galdiņš | Default |
| **G** | Lielais, Zole, Galdiņš | No Mazā zole |
| **P** | Lielais, Zole, Mazā zole, Galdiņš + **Pule** | Pule mode: extra pool tracking on Lielais wins |

Hosts may customize numeric cells per tournament (`rules.games`); store and send full rules in `cfg`.

## `deltas()` algorithm (must match legacy)

```
inputs: players[], dealerIndex, game g, outcome index o, rules R, optional custom map c, prior hands rs (for Pule pool)

if 4 players: dealer does not play; active set P = players except dealer
if g === Custom: use numeric c[p] for each player
if g === Pule: each player −1; set pl flag for pool
else:
  v = rules.games[g][o].points
  main = selected main player
  for each player p:
    if p === main: d[p] = v * opp * (n-1)
    else: d[p] = -v * opp
  if mode P and g === Lielais and pool(rs) > 0:
    adjust main and pool per legacy (add v>0 ? n : -n to main)
```

`opp` = `rules.opp` (default 0.5).

UI shows preview: `main gets (+X total) / each other (−Y)` using `fmt()`.

## Standings (`stand()`)

For rounds `1..currentRound`:

- For each table in that round’s seating snapshot (`tables` or `hist[]`):
  - Sum mazie punkti per player for hands at that table → `sm[player]`, per-round `psm[round][player]`
  - If at least one hand: compute `lpFor(scores)` → add to `lp[player]`, store `per[round][player]`

Global sort for seating next round: **higher LP first**, then **higher mazie bilance**.

## Round completion

Per table, optional limit `limit.h` hands per round (`prog`: `hands/table >= limit` → done). Time limit `limit.t` minutes is host-controlled timer (SSE cfg updates), not auto-scoring.

## Statistics

Per player count hands and wins for Lielais / Zole / Mazā zole, Galdiņš losses, total mazie punkti — see legacy `calcStats()`.

## Implementation checklist

- [ ] Unit tests: every `BASE` outcome for 3p and 4p
- [ ] Unit tests: `lpFor` ties (2-way, 3-way)
- [ ] Unit tests: `stand()` across multi-table multi-round fixture
- [ ] Property: sum of all `d` in a hand balances to ~0 (except Pule / Custom)

Port reference: legacy `index.html` constants `BASE`, `PRE`, functions `deltas`, `stand`, `lpFor`, `pool`.
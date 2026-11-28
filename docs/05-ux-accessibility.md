# UX & accessibility — all ages

Primary audience: tournament players in Latvia, including users who rarely install new apps. The UI must feel **obvious on first open** without a manual.

## Principles

1. **One main action per screen** — e.g. only one large green primary button.
2. **Show the numbers** — outcome buttons include point preview (legacy: `Uzvara 61–90 (+4 / -2)`).
3. **Forgiving flows** — confirm destructive actions; host can fix hands; undo last hand at table.
4. **No hidden gestures** — drag-to-reorder is secondary; provide explicit “Mainīt secību” mode (legacy pattern).
5. **Readable in dim halls** — dark theme, high contrast text (`#eaf1ee` on `#0a191e`), gold for rank not for body text.

## Touch & layout

| Guideline | Target |
|-----------|--------|
| Minimum tap target | **48×48 px** (legacy buttons ~46px — increase slightly) |
| Base font size | **18px** body on mobile (legacy 16px — bump for 50+) |
| Standings numbers | **28–36px**, `font-variant-numeric: tabular-nums` |
| Max content width | 720px player flows; TV mode full bleed |
| Safe areas | `env(safe-area-inset-*)` on fixed footers/FABs |

## Hand entry wizard (recommended)

Replace single long card with steps:

| Step | Title (LV) | Content |
|------|--------------|---------|
| 1 | Kas dalīja? | Dealer chips (4p: who sits out) |
| 2 | Kāda spēle? | Lielais / Zole / … large tiles |
| 3 | Kāds rezultāts? | Outcome buttons with +/- totals |
| 4 | Pārbaudīt | Summary line per player → Saglabāt |

Back arrow always visible. After save: scroll to top + highlight new row in history (legacy `jumpTop`).

## Language

- **Latvian** for all labels, errors, help.
- Short sentences; avoid jargon unless standard at Zole tables (Lielais, jaņi, stiķis).
- Error messages actionable: “Nepareiza parole” not “403”.
- Optional **? Palīdzība** drawer (legacy `info-fab`) explaining mazie vs lielie punkti in 3 bullets.

## Help copy (starter)

**Mazie punkti** — mainīās pēc katras partijas pie galda.

**Lielie punkti** — tiek piešķirti beigās kārtai pēc vietām pie galda.

**Pilnā tabula** — visu spēlētāju kopvērtējums; atjauninās automātiski.

## Accessibility (a11y)

- WCAG 2.2 AA contrast for text and buttons.
- Focus rings on inputs (`outline` like legacy green focus).
- `aria-live="polite"` on standings when SSE updates.
- Do not rely on red/green alone — add `+` / `−` prefix (legacy `fmt()`).
- Respect `prefers-reduced-motion` (disable dealer spin animation).
- Settings toggle: **Lielāks teksts** → scale root `--font-scale: 1.15`.

## TV / zāles režīms

- Route `/t/:id/live` — minimal chrome, auto-refresh via SSE only (no polling).
- Fullscreen button; rank 1–3 with left border colors (legacy `r1/r2/r3`).
- Timer chip visible when host started countdown.

## Onboarding

First visit (localStorage flag):

1. Modal: “Ievadi turnīra paroli, ko deva rīkotājs.”
2. Link “Spēlēju mājās bez turnīra” → solo mode (if shipped).

## What to avoid

- Hamburger-only navigation for primary flows.
- Tiny table grids on phone for score entry.
- English mixed into player UI.
- Auto-advancing steps without user tap.

## Design tokens (from legacy — refine in Figma optional)

```css
--bg: #0a191e;
--fg: #eaf1ee;
--card: #12292f;
--accent: #4a9878;
--gold: #d8b65c;
--muted: #8ea8a6;
--danger: #cb4a3d;
--negative: #ff8a7e;
```

Gradients on cards/buttons may be simplified for performance; keep recognizable club aesthetic.
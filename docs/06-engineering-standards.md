# Engineering standards — quality, security, design, responsiveness

This product is a **separate greenfield codebase**. The legacy `zole-punkti` zip informs domain and workflows only — not file layout, crypto, API paths, or UI implementation.

## Quality bar (non-negotiable)

| Area | Standard |
|------|----------|
| TypeScript | `strict: true`, no `any` without comment, shared types from `packages/shared` |
| Lint / format | ESLint (typescript-eslint, react-hooks, jsx-a11y) + Prettier; CI fails on violation |
| Tests | Vitest: scoring 100% branch coverage on presets; API integration tests for auth + hand writes; Playwright smoke on join → save hand → see live board |
| Reviews | No feature without Zod-validated API boundary; server **recomputes** hand points — client preview is UX only |
| Dependencies | Pin versions; monthly audit (`pnpm audit`); avoid duplicate date/state libs |
| Logging | Structured JSON logs (pino); no passwords or tokens in logs |
| Errors | User: safe Latvian message. Server: error id for support, no stack to client |

## Security

### Authentication model

- **Tournament join code** — high-entropy (e.g. 8+ chars or 6-digit + rate limit); stored as **Argon2id** hash, never plain text.
- **Host code** — separate credential, stronger minimum length; unlocks host-only operations.
- **Session** — short-lived **signed httpOnly cookies** (or JWT in httpOnly cookie), not long-lived secrets in `localStorage` for host/admin.
- **Admin** — dedicated route; credentials from env; optional TOTP later; constant-time compare; lockout after failed attempts.

### Authorization

- Role enum: `viewer` (joined), `host`, `admin`.
- Every mutating route checks role + tournament scope; host cannot touch other tournaments.
- Hand create: any joined player at table; hand **edit/delete**: host only (configurable later).

### Transport & headers

- HTTPS only in production; HSTS.
- Helmet-style headers: CSP (strict script-src), `X-Frame-Options`, `Referrer-Policy`.
- CORS allowlist for web origin only; credentials mode explicit.

### Input & abuse

- Zod on all bodies; max body size; sanitize player names (length, unicode normalize, no HTML).
- Rate limits: join attempts, login, hand POST per table (prevent spam).
- Idempotency key on hand create to prevent double-tap duplicates.

### Real-time

- SSE requires valid session cookie + tournament membership; rotate connection tokens on reconnect.
- No tournament data in URL query except public slug; never put join codes in logs or analytics.

### Data

- Postgres with least-privilege DB user; encrypted at rest (hosting provider).
- Backups for archives; soft-delete tournaments with retention policy.

## Design excellence

### Design system

- **Tokens** in CSS (`apps/web/src/styles/tokens.css`): color, spacing, radius, type scale, motion.
- **Components** in `components/ui/` built on **Radix** + tokens — not one-off hex in features.
- **Typography:** display font for titles (refined club aesthetic), sans for UI; fluid `clamp()` sizes.
- **Motion:** subtle; respect `prefers-reduced-motion`; no blocking animations on save.

### Premium feel

- Dark theme default; gold accent for rank and celebration; green for primary actions.
- Depth via soft shadows and gradients sparingly — avoid noisy backgrounds on entry screens.
- Empty states and loading skeletons, not spinners alone.
- Haptic-friendly: success state after save (visual + optional short vibration if PWA later).

### Responsiveness

- **Breakpoints:** design at 360, 390, 768, 1024, 1280+ (TV).
- **Layouts:** single column on mobile; `Live` view uses CSS grid with `auto-fit` and container queries.
- **Touch:** 48px minimum targets; 8px gap between destructive and primary actions.
- **Performance:** LCP target < 2.5s on 4G; route code splitting; lazy TV/Stats; compress SSE payloads.

### Accessibility

- WCAG 2.2 AA; focus visible; `aria-live` on leaderboard; large-text toggle.
- See [05-ux-accessibility.md](05-ux-accessibility.md).

## API design (new — not legacy paths)

- Version prefix: `/api/v1/...`
- REST resources: `tournaments`, `tournaments/:id/hands`, `tournaments/:id/leaderboard`, `archives`, `admin/tournaments`
- Real-time: `/api/v1/tournaments/:id/stream` (SSE)
- OpenAPI generated from Zod (hono-zod-openapi or tRPC optional — prefer REST + OpenAPI for simplicity)

## Definition of done (feature)

- [ ] Zod schema in `packages/shared`
- [ ] Server validation + authorization test
- [ ] Responsive at 360px and desktop
- [ ] a11y spot check (keyboard, contrast)
- [ ] Latvian copy reviewed for clarity
- [ ] No new `eslint-disable` without comment
# AGENTS.md

Brand Analyzer is a social-brand analytics product: an Express + Supabase API at the repository
root and a Next.js web app in `frontend/`. Subscriptions and plan entitlements come from Whop.
The two packages are independent — there is no workspace tooling, no shared `node_modules`, and no
root README, so this file is the entry point.

## Layout

| Path | Contents |
| --- | --- |
| `src/server.js` | API entry point: CORS allow-list, `express.json()`, mounts every router, listens on `PORT` (default 4000) |
| `src/app.js` | Older Express app exposing only `/health`, `/analyze`, `/debug`; not imported by `server.js` |
| `src/routes/` | `analyze`, `competitors`, `exports`, `public` (unauthenticated shareable report), `demo` (static fixture), `history`, `debugAnalytics` |
| `src/middleware/` | Plan and usage gating: `planGuard`, `usageGuard`, `featureGuard`, `requireUser`, `requirePro`, `burstGuard`, `publicRateLimit`, `validateUsername` |
| `src/services/` | Supabase client, competitor lookup, rule-based insights, in-memory caches, CSV export, report history |
| `src/webhooks/whopWebhook.js` | HMAC-verified Whop webhook; maps subscription status onto `users.plan` |
| `frontend/` | Next.js 16 App Router app: React 19, Tailwind 4, plain JavaScript (no TypeScript) |

## Commands

Backend, from the repository root (ES modules; `node_modules/` is committed, so no install step):

- `npm start` — `node src/server.js`
- `npm run dev` — same entry under nodemon
- `node --check src/routes/analyze.js` — the only available static check; there is no test suite,
  no CI workflow and no backend linter

Frontend, from `frontend/` (its `node_modules/` is git-ignored and absent, so install first):

- `npm install`
- `npm run dev`, `npm run build`, `npm run start`
- `npm run lint` — ESLint 9 flat config (`eslint-config-next/core-web-vitals`)

## Configuration

`.env` sits at the repository root and is loaded by `dotenv/config` in `src/server.js`:

- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` — a service-role client, so every query bypasses RLS
- `WHOP_WEBHOOK_SECRET` — HMAC key for `/webhooks/whop`
- `PORT` — API port, default 4000
- The frontend reads `NEXT_PUBLIC_API_URL`; it does not read the root `.env`

The committed `.env` holds live credentials. Do not print or copy its values, and do not add new
secrets to it — supply variables through your local environment instead.

## Conventions

- ES modules throughout (`"type": "module"`), double quotes, semicolons, two-space indent. Many
  files use emoji banner comments such as `/* ===== ANALYZE ACCOUNT ===== */`; keep that style in
  files that already use it.
- Express 4 handlers are `async` and wrapped in `try/catch`, answering with
  `res.status(4xx|5xx).json({ error })`; successful responses are `{ success: true, ... }`.
  Express 4 does not forward rejected promises, so an unwrapped async throw leaves the request
  hanging instead of producing a 500.
- Paid routes run through `planGuard` → `usageGuard` → `featureGuard("<feature>")`: `planGuard`
  resolves the Whop user from the `x-whop-user-id` header (inserting a `free` user when absent)
  and sets `req.user`; `usageGuard` counts this month's `usage_logs` rows against
  `plans.max_requests_per_month`; `featureGuard` checks the hard-coded `FEATURES` map in
  `src/middleware/featureGuard.js`. `burstGuard(n, ms)` is an in-process per-user throttle.
- Supabase tables in use: `users`, `accounts`, `analysis_reports`, `saved_reports`, `usage_logs`,
  `plans`, `report_history`.
- Insights are computed by local rules in `src/services/insights.service.js` and
  `src/services/brandAI.js`; nothing calls an LLM despite the naming.
- Plan limits live in two places that must stay in agreement: `src/config/plans.js` and the
  `FEATURES` map in `src/middleware/featureGuard.js`.
- Frontend code is organised as App Router pages under `frontend/src/app`, with shared code in
  `frontend/src/components` and `frontend/src/lib`; the import alias `@/*` maps to `frontend/src/*`.

## Known rough edges on `main`

Verified while writing this file — re-check before relying on any of it, since these are likely to
be fixed.

- `npm start` fails today: `src/server.js` and `src/config/plans.js` each declare the same block
  twice (`SyntaxError: Identifier 'express' / 'PLAN_LIMITS' has already been declared`). In
  `server.js` the copy at the top of the file is the incomplete one — it has no routes or
  `app.listen` — so delete that block, not the one below it.
- `src/middleware/requireUser.js` uses `supabase` without importing it, and `src/routes/auth.js`,
  `usage.js` and `share.js` are unmounted fragments referencing `router`, `supabase` and
  `requireUser` that they never import.
- In `src/routes/analyze.js`, the `/:username/anomaly` handler reads `report` before it is
  declared, so that branch throws.
- `frontend/src/app/page.js` and the auth pages import `@/lib/supabase`, which does not exist
  (`@supabase/supabase-js` is not a frontend dependency), so the frontend build fails on module
  resolution.
- Several files exist as both `.js` and `.jsx` twins (`app/auth/callback/page.*`,
  `components/CompetitorCharts.*`); read both before editing.
- The caches in `src/services/cache.js` and `src/services/publicCache.js` are per-process `Map`s
  and `setCache` ignores the TTL argument its callers pass, so entries never expire there.
- `node_modules/` is committed at the root (8k+ files) and there is no root `.gitignore`; never
  stage changes under `node_modules/`.

# Brand Analyzer

Brand Analyzer is a full-stack application for evaluating brand/account performance, comparing accounts against competitors, generating insights, and producing shareable reports.

The repository contains:

- An Express.js REST API in the repository root
- A Next.js 16 frontend in `frontend/`
- Supabase for data, usage, and report storage
- Whop webhook support for subscription-plan updates
- In-memory caching for public and protected reports

> This is a public fork of `editzjedidiah-web/Brand-Analyzer-backend`. No license is currently specified.

## Features

- Account and analysis report retrieval
- Competitor discovery and ranking
- Engagement, growth, anomaly, and brand-fit analytics
- Plan and feature-gated API routes
- Usage logging and report history
- Public, sanitized reports without authentication
- Shareable report IDs
- CSV exports
- Demo/investor response mode
- Whop subscription webhook handling
- Next.js dashboard with Recharts visualizations

## Technology stack

### Backend

- Node.js
- JavaScript ES modules
- Express.js
- Supabase (`@supabase/supabase-js`)
- CORS
- dotenv
- Whop-style HMAC SHA-256 webhook verification

### Frontend

- Next.js 16
- React 19
- Tailwind CSS 4
- Recharts
- ESLint

## Repository structure

```text
.
├── src/
│   ├── app.js                 # Minimal alternate Express app
│   ├── server.js              # Main API entry point
│   ├── config/                # Plan configuration
│   ├── lib/                   # Insight helpers
│   ├── middleware/            # Authentication, usage, plan, and feature guards
│   ├── routes/                # REST API routers
│   ├── services/              # Supabase, analytics, cache, and report services
│   └── webhooks/              # Whop webhook handler
├── frontend/
│   ├── src/                   # Next.js application code
│   ├── public/                # Static assets
│   └── package.json
├── package.json
├── package-lock.json
└── .env                       # Environment variables; do not commit real secrets
```

## Prerequisites

- Node.js 18 or newer
- npm
- A Supabase project
- A Whop account for subscription webhooks

## Backend setup

1. Clone the repository:

   ```bash
   git clone https://github.com/malikatemz/Brand-Analyzer-backend.git
   cd Brand-Analyzer-backend
   git checkout fix-auth-plans-frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create or update `.env`:

   ```dotenv
   PORT=4000
   NODE_ENV=development

   SUPABASE_URL=your_supabase_project_url
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

   WHOP_WEBHOOK_SECRET=your_whop_webhook_secret
   WHOP_PRODUCT_ID=your_whop_product_id

   FRONTEND_URL=http://localhost:3000
   VITE_API_BASE=http://localhost:4000
   ```

4. Start the API:

   ```bash
   npm start
   ```

The API listens on `PORT`, or port `4000` by default.

## Frontend setup

1. Install frontend dependencies:

   ```bash
   cd frontend
   npm install
   ```

2. Configure the frontend API URL if needed:

   ```dotenv
   NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
   ```

3. Start the frontend:

   ```bash
   npm run dev
   ```

4. Open `http://localhost:3000`.

### Frontend scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Running locally

Use two terminals:

```bash
# Terminal 1
npm start

# Terminal 2
cd frontend
npm run dev
```

The backend allows requests from `http://localhost:3000` and the configured Lovable frontend origin.

## Environment variables

| Variable | Required | Purpose |
|---|---:|---|
| `PORT` | No | API port; defaults to `4000` |
| `NODE_ENV` | No | Environment mode; enables the local development user fallback |
| `SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-side Supabase key; never expose it to browsers |
| `WHOP_WEBHOOK_SECRET` | For webhooks | HMAC signing secret for Whop events |
| `WHOP_PRODUCT_ID` | Optional | Whop product identifier |
| `FRONTEND_URL` | Optional | Public frontend URL |
| `VITE_API_BASE` | Frontend use | API origin used by frontend configuration |

> Never commit real credentials. Rotate any Supabase or Whop secrets that were previously committed.

## API overview

Base URL: `http://localhost:4000`

### Health endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Basic service status |
| `GET` | `/health` | Health status |
| `GET` | `/analyze/ping` | Analyze service availability |

```bash
curl http://localhost:4000/health
```

Response:

```json
{
  "status": "healthy"
}
```

### Public and demo endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/demo` | Static investor/demo report |
| `GET` | `/demo/public/:username` | Lightweight public demo report |
| `GET` | `/public/:username` | Sanitized public report |

```bash
curl http://localhost:4000/public/example_brand
```

### Protected analysis endpoints

Protected routes may use `x-whop-user-id` for user identification.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/analyze/:username` | Account report, competitors, insights, and history |
| `GET` | `/analyze/:username/anomaly` | Feature-gated anomaly analytics |
| `GET` | `/competitors/competitors?username=:username` | Pro-only competitor lookup |
| `GET` | `/competitors/:username/competitors` | User/plan/feature-gated competitor report |
| `GET` | `/history` | Current user's report history |

Example:

```bash
curl -H "x-whop-user-id: dev-user" \
  http://localhost:4000/analyze/example_brand
```

### Exports

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/competitors/export/competitors/:username` | Competitor comparison CSV |
| `GET` | `/exports/csv/:username` | Pro plan competitor CSV |
| `GET` | `/exports/export` | Pro-only full dataset CSV |

### Debug

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/debug/analytics/:username` | Raw account analytics for development use |

Debug routes should be disabled or protected outside development.

### Whop webhook

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/webhooks/whop` | Verify and process a Whop membership event |

The handler validates `whop-signature` using HMAC SHA-256. An active membership is mapped to the `pro` plan; other statuses map to `free`.

## Authentication and access control

The implementation includes middleware for:

- Temporary demo users
- Whop user IDs
- Plan guards
- Usage limits
- Burst limits
- Feature access
- Public rate limiting
- Pro-only routes

Authentication is partly temporary. `requireUser` uses a hard-coded `demo-user`, while `planGuard` reads `x-whop-user-id`. Complete authentication before production use.

## Supabase data expectations

The code references tables including:

- `users`
- `accounts`
- `analysis_reports`
- `usage_logs`
- `saved_reports`
- `report_history`

It also references fields such as `share_id`, `post_count`, `engagement_per_post`, `posting_velocity`, `growth_score`, `brand_fit_index`, `brand_tier`, and `anomaly_flag`.

No Supabase migration or schema dump is currently included. Create the required tables and relationships before exercising protected routes.

## Caching

The API uses process-local in-memory caches for analysis, anomaly, and public reports. Caches reset on restart and are not shared between server instances. A distributed cache is recommended for horizontal scaling.

## Known implementation notes

- `src/server.js` contains duplicate imports and application setup.
- `src/app.js` is a smaller alternate app that does not register every server route.
- `node_modules/` is committed and should normally be removed and ignored.
- `requireUser.js` currently lacks an imported `supabase` reference.
- Debug routes expose sensitive data and should not be public in production.
- The tracked `.env` file contains credentials that must be rotated and removed from Git history.
- Authentication needs completion before production deployment.

## Deployment

### Backend

Deploy `src/server.js` to a Node-compatible platform. Configure Supabase credentials, the Whop webhook secret, the frontend origin, and an appropriate `PORT`.

### Frontend

Deploy `frontend/` to Vercel or another Next.js-compatible platform. Set the API URL and add the deployed frontend origin to backend CORS configuration.

## Security

- Never expose `SUPABASE_SERVICE_ROLE_KEY` to the frontend.
- Rotate committed credentials.
- Protect or remove debug endpoints in production.
- Validate webhook signatures.
- Keep real `.env` values outside version control.

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Make focused changes.
4. Run lint/build and API checks.
5. Open a pull request with setup and test details.

## License

No license is currently specified. Consult the repository owner and upstream project before reuse.

## Repository links

- [Brand-Analyzer-backend](https://github.com/malikatemz/Brand-Analyzer-backend)
- Forked from [editzjedidiah-web/Brand-Analyzer-backend](https://github.com/editzjedidiah-web/Brand-Analyzer-backend)

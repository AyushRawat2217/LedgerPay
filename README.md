# LedgerPay

[Open the live LedgerPay demo](https://ledgerpay-gjev.onrender.com)

LedgerPay is a full-stack payment processing sandbox for merchants and developers. Create simulated INR payments, choose a successful or failed outcome, issue full or partial refunds, and inspect each record in the ledger. The simulator transfers no real money and has no fields for card numbers, CVVs, bank credentials, or UPI identifiers.

## Features

- Merchant dashboard with filtered payment volume, success rate, refund totals, status distribution, and recent transactions.
- Payment search, date and status filters, server-side pagination, and a recorded lifecycle for each payment.
- Concurrent-safe processing and refund operations with database-backed idempotency.
- Transaction and refund audit history with filterable CSV export that escapes formula-like text.
- An API Sandbox with eight live scenarios, editable JSON, response timing, and request history.
- Merchant registration, sign-in, profile updates, password changes, and session revocation.

## Stack

React, Vite, React Router, JavaScript ES modules, vanilla CSS, Fetch, Recharts, and Lucide React on the frontend. Node.js, Express, express-validator, JWT, bcrypt, dotenv, and Helmet on the backend. PostgreSQL and parameterized SQL via pg for persistence. Vitest, Supertest, and Postman for testing.

## Architecture

```mermaid
flowchart LR
  A["React and Fetch"] --> B["Express routes and validation"]
  B --> C["Controllers"]
  C --> D["Business services"]
  D --> E["SQL repositories"]
  E --> F[("PostgreSQL")]
```

Vite proxies `/api` in development. In production, Express serves the API and built React app from the same origin. `server/src/app.js` builds the app for Supertest, while `server/src/server.js` starts the HTTP listener.

```mermaid
erDiagram
  USERS ||--o{ PAYMENTS : owns
  USERS ||--o{ IDEMPOTENCY_KEYS : scopes
  PAYMENTS ||--o{ PAYMENT_EVENTS : records
  PAYMENTS ||--o{ TRANSACTIONS : records
  PAYMENTS ||--o{ REFUNDS : has
  REFUNDS o|--|| TRANSACTIONS : links
```

Each mutation uses one PostgreSQL transaction. Processing locks the owned payment, records `PROCESSING`, and records the final outcome and transaction. Refunds lock the same payment row before calculating the remaining balance. Each refund has a linked ledger transaction. Constraints enforce supported statuses, currency, and balances.

```mermaid
stateDiagram-v2
  [*] --> CREATED
  CREATED --> PROCESSING
  PROCESSING --> FAILED
  PROCESSING --> SUCCEEDED
  SUCCEEDED --> PARTIALLY_REFUNDED
  SUCCEEDED --> REFUNDED
  PARTIALLY_REFUNDED --> PARTIALLY_REFUNDED
  PARTIALLY_REFUNDED --> REFUNDED
```

A failed payment is terminal. To retry the workflow, create a new payment. Amounts are whole paise up to 100000000 per operation. The dashboard counts completed processing attempts for its success rate and returns zero when there are none. Gross volume sums successful processing transactions and net volume subtracts successful refunds in the same UTC date range. The status distribution uses payments created within that range.

### Idempotency

Payment creation, processing and refund creation accept `Idempotency-Key`. LedgerPay hashes the operation, target ID and normalized validated data. PostgreSQL reserves the key with a unique constraint on merchant, operation and key. If concurrent requests compete for the same key, the second request waits for the first transaction, then reads the committed response or claims the key if the first transaction rolled back.

The ledger changes and replay response commit together. Identical requests get the original status and body, with `Idempotency-Replayed: true`. If the normalized request changes under the same key, the API returns HTTP 409. Expected business errors can also be replayed. Unexpected failures roll back the entire transaction, so a caller can safely retry with its original key.

## Run locally

Use Node.js 22.12 or later in the 22 LTS line, or Node.js 24 or later, plus npm and PostgreSQL 16 or newer. Provision two PostgreSQL databases owned by the LedgerPay role. From a shell connected as a database administrator, run these PostgreSQL client commands.

```sh
createuser --pwprompt ledgerpay
createdb --owner=ledgerpay ledgerpay
createdb --owner=ledgerpay ledgerpay_test
```

From the workspace root, install the locked dependencies and create `server/.env` from its example if you have not already configured it.

```sh
npm ci
test -f server/.env || cp server/.env.example server/.env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Set both database URLs for your instance and paste the generated value into `JWT_SECRET`. URL-encode special characters in database connection credentials. Keep the current `server/.env` if it already contains working local settings.

```sh
npm run db:migrate
npm run dev:server
```

In another terminal, start Vite and open `http://127.0.0.1:5173`. To confirm database connectivity, open `/api/v1/health` on the same origin.

```sh
npm run dev:client
```

### Environment variables

| Variable | Where | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Server | PostgreSQL connection URL for the running app and migrations |
| `TEST_DATABASE_URL` | Server | Separate test database with a name ending in `_test` |
| `JWT_SECRET` | Server | Unique random secret of at least 32 characters |
| `APP_ORIGIN` | Server | Exact browser origin, including scheme and port, such as `http://127.0.0.1:5173` |
| `HOST`, `PORT` | Server | API listener, defaulting to `127.0.0.1:3000` |
| `NODE_ENV` | Server | Use `production` to enable secure cookies and serve the client build |
| `TRUST_PROXY_HOPS` | Server | Forwarded-header trust for a known reverse proxy chain, defaulting to 0 |
| `DEMO_PASSWORD` | Server | Optional local password for the demo merchant |
| `API_PROXY_TARGET` | Client | Optional Vite proxy override, defaulting to `http://127.0.0.1:3000` |

The migration runner applies ordered SQL files inside a transaction and tracks them in `schema_migrations`. Running it again applies only pending migrations.

For demo records, set `DEMO_PASSWORD` in the ignored `server/.env`, then run `npm run db:seed`. Sign in with `demo@ledgerpay.example` and that password. The seed uses the application services to create labeled demo records and can be run repeatedly with the same password.

## API

The API base is `/api/v1`. Sign in to receive a 30-minute HttpOnly JWT cookie. For state-changing requests, send `X-LedgerPay-Request: 1` and use the configured origin for browser requests. Logout revokes active merchant sessions. A password change revokes older sessions and issues a replacement for the current browser.

| Group | Method and path |
| --- | --- |
| Health | `GET /health` |
| Authentication | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `PATCH /auth/profile`, `PATCH /auth/password` |
| Payments | `POST /payments`, `GET /payments`, `GET /payments/:id`, `POST /payments/:id/process`, `GET /payments/:id/events`, `POST /payments/:id/refunds` |
| Refunds | `GET /refunds`, `GET /refunds/:id` |
| Transactions | `GET /transactions`, `GET /transactions/:id`, `GET /transactions/export` |
| Dashboard | `GET /dashboard/summary`, `GET /dashboard/activity` |

Open `/docs` in the running app for schemas and cURL examples. Import [the Postman collection](docs/LedgerPay.postman_collection.json) and run it in order with cookies enabled. It registers a synthetic merchant and verifies payment creation, replay, conflicting data, processing, a partial refund, reporting, and logout.

## Test and build

```sh
npm run test:unit
npm test
npm run build
```

Unit tests can run without PostgreSQL. Integration tests migrate `TEST_DATABASE_URL` and use isolated synthetic merchants. They cover authorization, idempotency, atomic rollback, concurrent refund limits and all eight developer sandbox scenarios. Supply a dedicated test database before running the full suite.

## Deployment

1. Provision PostgreSQL and a database user with access to LedgerPay's schema. Configure the database connection using your provider's TLS settings.
2. Set `NODE_ENV=production`, `DATABASE_URL`, a unique `JWT_SECRET`, and `APP_ORIGIN` to your deployed HTTPS origin. Set `HOST` and `PORT` for your process host. Set `TRUST_PROXY_HOPS` only for your known proxy topology.
3. Run `npm ci`, `npm run build` and `npm run db:migrate`, then start the service with `npm start`.
4. Serve the Express process behind an HTTPS reverse proxy. Route both the API and frontend through the same public HTTPS origin. Point the health probe at `/api/v1/health`.

## Limitations

LedgerPay simulates deterministic synchronous outcomes and supports INR only. Sessions expire after 30 minutes. Rate-limit counters are local to a single Express process, and CSV export supports up to 10,000 matching rows per download. The project is an educational sandbox for simulated data.

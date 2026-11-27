# LedgerPay development

## Implementation plan

| Phase | Work | Verification |
|---|---|---|
| 1. Initialization | npm workspaces, Vite and Express, environment, PostgreSQL migrations and health | Install, migrate twice, run health tests and build |
| 2. Authentication | Merchant accounts, cookie sessions, CSRF, profile and password management | Exercise valid and invalid credentials, protection and logout |
| 3. Payments | Create, list and inspect payments, deterministic processing, payment events and idempotency | Verify lifecycle, ownership, replay, conflict and concurrent requests |
| 4. Refunds | Full and partial refunds, row locks, audit entries and accounting | Verify state rules, balances and concurrent limits |
| 5. Backend testing | Failure injection for rollback, unit tests and dashboard statistics | Run the complete suite against a separate PostgreSQL database |
| 6. Frontend | Public pages, authentication and merchant dashboard with live API data | Run the production build and verify workflows |
| 7. Developer features | API sandbox, documentation, CSV export, demo seed and Postman | Verify API scenarios and exported data |
| 8. Final review | Responsive and security checks, integration verification, README and deployment guide | Run full tests and build, then record limits |

## Architecture

React uses a same-origin Fetch client. In development, Vite proxies `/api` to Express. Routes validate input and delegate to controllers. Services apply business rules and manage transactions through repositories. PostgreSQL owns the ledger and its constraints.

A merchant owns many payments and idempotency keys. Each payment has many transactions, refunds and lifecycle events. A refund links to its original payment and its corresponding ledger transaction. PostgreSQL verifies that the transaction and refund refer to the same payment.

```text
client/
  src/
    components/{common,layout,dashboard,payments}/
    context/ hooks/ pages/ services/ styles/ utils/
    App.jsx main.jsx
  .env.example package.json vite.config.js
server/
  src/
    config/ controllers/ middleware/ repositories/
    routes/ services/ utils/ validators/
    app.js server.js
  database/migrations/ database/seed.sql tests/{integration,unit}/
  .env.example package.json
docs/
AGENTS.md DEVELOPMENT.md PROJECT_SPEC.md README.md package.json
```

Dependencies are React, React Router, Recharts, Lucide and Vite on the client. Express, pg, dotenv, Helmet, cookie-parser, express-rate-limit, express-validator, JWT and bcrypt run on the server. Vitest and Supertest verify the application.

## Decisions

- Node.js 22 LTS and npm workspaces provide a shared lockfile and separate client and server scripts.
- PostgreSQL 16 or newer provides native UUIDs. Store whole paise, with amounts from ₹0.01 through ₹10,00,000.00 per operation. Store timestamps as `timestamptz` and send ISO UTC dates.
- The development client and API are served on loopback. Production can serve the built SPA and API from one Express process behind HTTPS.
- The initial workspace contained only the untracked spec. Node.js, npm and Git were available. PostgreSQL tools and a Git remote were absent.

## Progress

Phase 1 complete. Dependencies installed with npm 11 after npm 10 reported a workspace peer-resolution error. PostgreSQL 19 ran in a temporary user-space cluster with separate development and test databases. The migration applied once and had no pending work on its second run. All three health tests and the client build passed.

Phase 2 complete. Nine tests passed, including registration, invalid credentials, CSRF, profile changes and session revocation. Logout revokes all merchant sessions. Password changes refresh the active session and revoke older sessions.

Phase 3 complete. Fourteen tests passed and the client built. Payment operations use a unique key claim and a transaction to store the operation and its replay response together.

Phase 4 complete. Eighteen tests passed, including full and partial refunds, replay and conflicting concurrent refunds. The client built successfully.

Phase 5 complete. All 33 tests passed against PostgreSQL, including integer amounts, state transitions, rollback followed by retry, merchant isolation and dashboard reconciliation. The client built successfully.

Phase 6 complete. The Vite build and local proxy checks passed. The final React smoke test also exercised the merchant workflows through live HTTP calls.

Phase 7 complete. All eight developer scenarios and the protected CSV export passed, bringing the suite to 43 tests. Newman executed 20 requests and passed 21 Postman assertions through the Vite proxy. Running the demo seed twice left five payments in the demonstration merchant account.

Phase 8 implementation and automated verification complete. A clean install from the lockfile succeeded. All 44 Vitest tests and the final production build passed. Production-mode HTTP checks confirmed that the SPA and its assets are served, API routes return JSON, the database is reachable, and the session cookie has the expected security attributes. A simulated DOM smoke test drove registration, sign-in, payments, refunds, filtering, CSV download, sandbox replay, settings and logout through the live Vite proxy.

## Pending verification

Visual review at desktop and mobile sizes and screenshots remain pending because this session had no browser surface. PostgreSQL verification used a temporary loopback cluster. The README covers setup with a persistent PostgreSQL instance and deployment behind HTTPS.

# PROJECT: LedgerPay – Full-Stack Payment Processing Sandbox

## 1. Role and context

Act as an experienced full-stack software engineer and technical mentor. Help me build a complete, functional, portfolio-worthy full-stack project called LedgerPay.

I am a Computer Science undergraduate with knowledge of JavaScript, C++, SQL, React.js, Node.js, Express.js, PostgreSQL, MongoDB, REST APIs, middleware, asynchronous programming, Git, Postman and Vitest.

I want the project to reflect my existing technical skills while demonstrating my ability to develop reliable, maintainable and well-structured software.

I should be able to understand every important part of the code and explain its design decisions during a technical interview.

## 2. Project overview

LedgerPay is a full-stack payment processing simulator and merchant management platform inspired by modern payment gateway dashboards such as Stripe and Razorpay.

It is a developer-focused sandbox, not a real payment gateway.

The platform should allow merchants and developers to create simulated payments, process transactions, simulate successful and failed payments, issue refunds, inspect payment lifecycles, monitor financial activity and test REST APIs.

The main objective is to demonstrate backend engineering concepts, database consistency, idempotency, validation, error handling, automated testing and frontend-backend integration.

Do not integrate actual banking services or payment gateways. Do not collect real card numbers, CVVs, bank credentials or sensitive financial information.

If an existing LedgerPay codebase is provided, inspect its structure, functionality, dependencies and tests before making changes. Preserve existing working functionality and explain any necessary refactoring.

## 3. Mandatory technology stack

Frontend:
- React.js with Vite
- JavaScript using ES6+ syntax
- HTML5 and vanilla CSS3
- React Router
- React Hooks
- Context API only where shared state is necessary
- Fetch API or Axios, using one consistent API client
- Recharts for dashboard charts
- Lucide React for icons

Backend:
- Node.js
- Express.js
- JavaScript
- RESTful API architecture
- express-validator
- JWT authentication
- bcrypt for password hashing
- dotenv for environment variables
- Custom middleware and centralized error handling

Database:
- PostgreSQL
- pg package for database connectivity
- Parameterized SQL queries
- SQL migration files
- Proper relational database design
- Database transactions, constraints and indexes

Testing:
- Vitest
- Supertest for HTTP integration tests
- Postman collection for manual API testing

Development:
- Git and GitHub
- npm
- ES modules throughout the application

Use compatible, stable dependency versions and provide complete package.json files.

Do not use TypeScript, Next.js, Redux, Tailwind CSS, Prisma, GraphQL, microservices, Firebase or unnecessary third-party services.

Keep the project a modular monolithic application.

## 4. Code quality and human-readable coding requirements

Write code like a competent undergraduate developer who understands software engineering fundamentals.

The code must be clean, natural, readable, practical and maintainable rather than unnecessarily sophisticated.

Follow these rules:
- Use descriptive and meaningful variable names.
- Use camelCase for variables and functions.
- Use PascalCase for React components.
- Prefer async/await over deeply nested promise chains.
- Keep functions focused on a single responsibility.
- Avoid unnecessarily long functions.
- Use early returns where appropriate.
- Separate routes, controllers, services, database queries and middleware.
- Keep business logic out of route definitions and React components.
- Avoid unnecessary abstractions, factory patterns and class hierarchies.
- Do not create helper functions for every trivial operation.
- Do not repeat the same logic in multiple files.
- Write comments only where the reasoning or business logic is not obvious.
- Do not add excessive JSDoc, decorative comments or unnecessary console logs.
- Do not deliberately introduce mistakes or inconsistencies to make the code appear human-written.
- Do not leave TODOs, pseudo-code, fake API implementations or incomplete functionality.

Use straightforward code that I can independently understand, modify and defend during an interview.

Explain important architectural decisions outside the source code instead of filling every file with tutorial-style comments.

## 5. Project folder structure

Use the following structure as a starting point. Make small adjustments only when necessary.

    ledgerpay/
    ├── client/
    │   ├── public/
    │   ├── src/
    │   │   ├── assets/
    │   │   ├── components/
    │   │   │   ├── common/
    │   │   │   ├── layout/
    │   │   │   ├── dashboard/
    │   │   │   └── payments/
    │   │   ├── pages/
    │   │   │   ├── Landing.jsx
    │   │   │   ├── Login.jsx
    │   │   │   ├── Register.jsx
    │   │   │   ├── Dashboard.jsx
    │   │   │   ├── Payments.jsx
    │   │   │   ├── PaymentDetails.jsx
    │   │   │   ├── Transactions.jsx
    │   │   │   ├── Refunds.jsx
    │   │   │   ├── Sandbox.jsx
    │   │   │   ├── ApiDocs.jsx
    │   │   │   └── Settings.jsx
    │   │   ├── context/
    │   │   ├── hooks/
    │   │   ├── services/
    │   │   ├── utils/
    │   │   ├── styles/
    │   │   ├── App.jsx
    │   │   └── main.jsx
    │   ├── .env.example
    │   └── package.json
    ├── server/
    │   ├── src/
    │   │   ├── config/
    │   │   │   └── db.js
    │   │   ├── controllers/
    │   │   ├── services/
    │   │   ├── repositories/
    │   │   ├── routes/
    │   │   ├── middleware/
    │   │   ├── validators/
    │   │   ├── utils/
    │   │   ├── app.js
    │   │   └── server.js
    │   ├── database/
    │   │   ├── migrations/
    │   │   └── seed.sql
    │   ├── tests/
    │   │   ├── unit/
    │   │   └── integration/
    │   ├── .env.example
    │   └── package.json
    ├── docs/
    ├── .gitignore
    └── README.md

Keep app.js separate from server.js so that Supertest can import the Express application without starting a separate HTTP listener.

## 6. UI/UX design requirements

Build a professional fintech SaaS interface.

Design direction:
- Clean, minimalistic and modern.
- White or off-white main background.
- Dark navy sidebar.
- Indigo or blue primary accent color.
- Green for successful payments.
- Amber for pending or processing payments.
- Red for failed payments.
- Muted gray secondary text.
- Inter or a similar clean sans-serif font.
- Consistent spacing, subtle shadows and restrained border radii.

Avoid excessive gradients, glassmorphism, glowing effects, oversized cards, unnecessary animations and generic AI-generated landing page designs.

The interface should look like a practical dashboard designed for actual merchants and developers.

Use CSS variables for shared colors, typography, spacing and border styles.

Make every page responsive for desktop, tablet and mobile screens.

Include proper loading indicators, empty states, error messages, success notifications, accessible form labels and keyboard-friendly controls.

Always display a visible "Test Mode" or "Sandbox" indicator.

## 7. Pages and frontend functionality

### A. Landing page

Create a simple professional public landing page.

Include:
- LedgerPay logo and navigation bar.
- Hero heading: "Build, test and understand payment workflows."
- A concise description of the payment simulator.
- Get Started and Explore Sandbox buttons.
- A dashboard preview.
- Feature sections explaining payment processing, refunds, idempotency and developer-friendly APIs.
- A small architecture or workflow section.
- GitHub and documentation links, if their real URLs are available.
- Footer explaining that no real money is transferred.

Avoid fake customer testimonials, fictional company logos and unsupported marketing statistics.

### B. Registration and login

Create working registration and login forms.

Registration fields:
- Full name
- Email
- Business name
- Password
- Confirm password

Implement client-side and server-side validation, loading states, understandable error messages, logout and protected dashboard routes.

A logged-in user should only be able to access their own payments, refunds and transaction data.

### C. Dashboard overview

Build a merchant dashboard with:
- Sidebar navigation
- Top navigation bar
- Merchant profile
- Sandbox indicator
- Date range filter
- New Payment button

Summary cards:
- Total payment volume
- Successful payments
- Failed payments
- Total refunds
- Payment success rate
- Net payment volume after refunds

Visualizations:
- Payment volume over time
- Payment status distribution
- Recent transaction activity

All dashboard statistics must come from actual backend APIs and database records. Do not hardcode financial statistics in React.

Define payment success rate using completed processing attempts and handle division by zero.

### D. Payments page

Create a payment management table containing:
- Payment ID
- Customer email
- Amount
- Currency
- Payment status
- Payment method
- Creation date
- Available actions

Add:
- Search by payment ID or customer email.
- Filter by status.
- Date range filtering.
- Server-side pagination.
- Sort by creation date.
- View payment details.
- Create payment.
- Process eligible payments.
- Refund eligible payments.

The create payment form should accept amount, customer email, description and simulated payment method.

Use INR as the default and only supported currency for the first version.

Allow simulated payment methods such as card, UPI and net banking without collecting any real financial credentials.

### E. Payment details page

Display:
- Payment ID
- Amount
- Status
- Customer information
- Description
- Payment method
- Creation and update timestamps
- Refunded amount
- Remaining refundable amount
- Related transaction records
- Refund history
- Payment lifecycle timeline

Display real status events recorded by the backend, not fabricated timeline events.

Only show actions that are valid for the current payment state.

### F. Transactions page

Display an audit history of simulated financial operations.

Include transaction ID, payment ID, operation type, amount, result, timestamp and relevant failure reason.

Transaction types should include payment processing and refunds.

Add search, filters, pagination and CSV export. Clearly distinguish successful money movements from failed payment attempts.

Prevent CSV formula injection when exporting user-controlled text.

### G. Refunds page

Display:
- Refund ID
- Original payment ID
- Refund amount
- Refund reason
- Refund status
- Creation date

Allow both full and partial refunds.

Display remaining refundable amounts and prevent invalid refund requests.

### H. Developer Sandbox

This should be one of the main differentiating features of LedgerPay.

Create an interactive API testing interface within the website.

Include:
- HTTP method selector for supported operations.
- API endpoint selector.
- Editable JSON request body.
- Idempotency-Key input.
- Send Request button.
- HTTP response status.
- Formatted JSON response.
- Actual response time.
- Copy response button.
- Recent request history.

Provide predefined test scenarios for:
- Successful payment.
- Failed payment.
- Duplicate payment request with the same idempotency key.
- Same idempotency key with different request data.
- Invalid amount.
- Successful full refund.
- Successful partial refund.
- Refund exceeding the remaining refundable amount.

Requests must be executed against the actual LedgerPay backend.

Do not allow arbitrary external URLs. Restrict the sandbox to supported internal API endpoints.

Provide a clear way to demonstrate that sending the same request multiple times with the same idempotency key does not create multiple payments.

### I. API documentation page

Create a developer-friendly documentation interface explaining:
- Base URL
- Authentication
- Payment endpoints
- Refund endpoints
- Request and response schemas
- HTTP status codes
- Error codes
- Idempotency
- Example cURL requests
- Example JSON responses

Examples must match the actual implemented backend.

### J. Settings page

Include merchant profile information, business name, password change and account logout.

Avoid non-functional settings or placeholder buttons.

## 8. Backend architecture

Follow a modular architecture with clear separation of concerns.

Routes:
- Define endpoints.
- Apply authentication and validation middleware.
- Call controller functions.

Controllers:
- Receive HTTP requests.
- Extract validated input.
- Call appropriate service functions.
- Return consistent HTTP responses.

Services:
- Contain business logic.
- Validate payment status transitions.
- Handle payment processing.
- Handle refund logic.
- Enforce idempotency.
- Coordinate database transactions.

Repositories:
- Execute parameterized SQL queries.
- Read and update database records.
- Accept an existing PostgreSQL transaction client when required.

Middleware:
- Authentication middleware.
- Request validation middleware.
- Centralized error middleware.
- Rate limiting.
- Request logging and request IDs.
- Not-found middleware.

Create a simple ApiError utility and an asyncHandler wrapper if they help keep controllers clean.

Do not introduce a complicated enterprise architecture for this project.

## 9. PostgreSQL database design

Create SQL migrations for the following tables.

### users

- id: UUID, primary key
- name
- email: unique
- business_name
- password_hash
- created_at
- updated_at

### payments

- id: UUID, primary key
- user_id: foreign key
- customer_email
- amount_minor
- currency
- description
- payment_method
- status
- refunded_amount_minor
- created_at
- updated_at

### transactions

- id: UUID, primary key
- payment_id: foreign key
- refund_id: nullable foreign key
- transaction_type
- amount_minor
- status
- failure_reason
- created_at

### refunds

- id: UUID, primary key
- payment_id: foreign key
- amount_minor
- reason
- status
- created_at

### payment_events

- id: UUID, primary key
- payment_id: foreign key
- previous_status
- new_status
- event_type
- created_at

### idempotency_keys

- id: UUID, primary key
- user_id: foreign key
- operation
- idempotency_key
- request_hash
- response_status
- response_body: JSONB
- created_at

Add a composite unique constraint on user_id, operation and idempotency_key.

Use proper foreign keys, NOT NULL constraints, status checks, amount constraints and indexes for common lookup fields.

Use UTC timestamps and UUID identifiers.

Store all monetary values as integer minor units. For example, ₹499.50 must be stored as 49950 paise.

Validate monetary input carefully. Do not perform financial calculations using floating-point arithmetic. Establish a sensible maximum transaction amount and handle PostgreSQL numeric values safely in JavaScript.

## 10. Payment lifecycle and business logic

Implement the following payment status transitions:

    CREATED
       |
       v
    PROCESSING
       |
       +-----> FAILED
       |
       v
    SUCCEEDED
       |
       +-----> PARTIALLY_REFUNDED
                    |
                    v
                 REFUNDED

A successful payment may also transition directly to REFUNDED when a full refund is issued.

Rules:
- Newly created payments must have CREATED status.
- Only CREATED payments can begin processing.
- Processing can result in SUCCEEDED or FAILED.
- A succeeded payment cannot be processed again.
- Failed payments are terminal for this version; a retry creates a new payment.
- Only SUCCEEDED or PARTIALLY_REFUNDED payments can be refunded.
- REFUNDED payments cannot be refunded again.
- Multiple partial refunds are allowed until the full payment amount is refunded.
- Refunded amount must never exceed the original payment amount.
- The backend must enforce all rules regardless of the frontend.

Use deterministic simulated outcomes such as SUCCESS and FAILURE for testing. Do not rely on unpredictable random outcomes.

For the initial version, processing may complete synchronously inside a database transaction. Record PROCESSING and its final outcome as lifecycle events, without pretending that a real background payment processor exists.

## 11. Idempotency implementation

Idempotency is a core feature, not an optional addition.

Support an Idempotency-Key header on payment creation, payment processing and refund creation endpoints.

Expected behavior:
- A new key executes the requested operation.
- Repeating the same operation with the same key and same normalized request data returns the stored original response.
- Reusing the same key with different request data returns HTTP 409 Conflict.
- Different merchants must be able to use identical keys independently.
- Concurrent requests must not create duplicate payments, transactions or refunds.

Generate a stable request hash using the operation, target resource ID and normalized validated request data.

Use a database unique constraint and transactional logic to claim the idempotency key.

Store the business operation and its idempotency result in the same database transaction so that a successful operation cannot be committed without its replay record.

Handle concurrent requests correctly. Do not implement idempotency with an in-memory JavaScript Map or a simple check-then-insert query without concurrency protection.

If an unexpected failure rolls back the database transaction, allow a subsequent request to retry safely.

Add a clear explanation of how the implementation prevents duplicate processing.

## 12. Refund and concurrency handling

Use PostgreSQL transactions and row-level locks where required.

When processing a payment:
- Lock the relevant payment record.
- Confirm the payment belongs to the authenticated merchant.
- Validate the current payment status.
- Update the payment.
- Create a transaction record.
- Record lifecycle events.
- Commit atomically.

When issuing a refund:
- Lock the original payment row.
- Check its status.
- Calculate remaining refundable amount.
- Validate the requested refund amount.
- Insert the refund record.
- Update refunded amount.
- Update the payment status.
- Create the related transaction and lifecycle records.
- Commit atomically.

Use the same PostgreSQL client for all queries within each transaction.

Roll back and release the client on failure.

Prevent two simultaneous refund requests from refunding more than the original payment amount.

## 13. REST API endpoints

Use /api/v1 as the base route.

Authentication:

    POST /api/v1/auth/register
    POST /api/v1/auth/login
    POST /api/v1/auth/logout
    GET  /api/v1/auth/me
    PATCH /api/v1/auth/profile
    PATCH /api/v1/auth/password

Payments:

    POST /api/v1/payments
    GET  /api/v1/payments
    GET  /api/v1/payments/:id
    POST /api/v1/payments/:id/process
    GET  /api/v1/payments/:id/events
    POST /api/v1/payments/:id/refunds

Refunds:

    GET /api/v1/refunds
    GET /api/v1/refunds/:id

Transactions:

    GET /api/v1/transactions
    GET /api/v1/transactions/:id

Dashboard:

    GET /api/v1/dashboard/summary
    GET /api/v1/dashboard/activity

System:

    GET /api/v1/health

Support meaningful filtering, pagination, sorting and search on applicable list endpoints.

Use consistent HTTP status codes including 200, 201, 400, 401, 403, 404, 409, 429 and 500.

Successful response format:

    {
      "success": true,
      "data": {},
      "message": "Payment created successfully"
    }

Error response format:

    {
      "success": false,
      "error": {
        "code": "INVALID_PAYMENT_STATUS",
        "message": "This payment cannot be processed"
      }
    }

Do not expose raw database errors, stack traces or internal implementation details in production responses.

## 14. Authentication and security

Implement authentication using JWT and bcrypt.

Use short-lived JWTs stored in HttpOnly cookies rather than localStorage.

Use appropriate Secure and SameSite cookie settings, restrict allowed origins and implement CSRF protection for state-changing requests. Use a Vite development proxy and prefer a same-origin deployment.

Include:
- Password hashing with bcrypt.
- Proper JWT verification and expiration handling.
- Protected routes.
- Merchant-level data isolation.
- Environment variables for secrets.
- Helmet middleware.
- Rate limiting, especially on authentication routes.
- Parameterized SQL queries.
- Input validation and sanitization.
- Request body size limits.
- Safe error messages.

Never trust a user_id supplied in the request body. Derive the merchant identity from authenticated context.

Do not commit actual credentials or secrets to GitHub.

Treat the application as an educational payment sandbox, not a production-certified financial platform.

## 15. Automated testing using Vitest

Implement meaningful tests rather than writing tests only for successful scenarios.

Unit tests:
- Monetary amount validation.
- Valid and invalid payment status transitions.
- Remaining refundable amount calculations.
- Request hash consistency.
- Invalid refund amounts.
- Business logic failure cases.

API integration tests using Supertest and a separate PostgreSQL test database:
- Successful user registration and login.
- Invalid credentials.
- Unauthorized API access.
- Merchant data isolation.
- Successful payment creation.
- Payment processing success.
- Simulated payment failure.
- Duplicate payment processing prevention.
- Idempotency replay.
- Idempotency key conflict.
- Concurrent requests with the same idempotency key.
- Successful full refund.
- Successful partial refund.
- Multiple partial refunds.
- Excessive refund rejection.
- Concurrent refund attempts.
- Refund before successful payment.
- Database rollback on unexpected failure.
- Correct dashboard statistics.

For concurrency tests, make simultaneous requests using separate database connections and verify the final database state.

Make tests independent and deterministic. Never run destructive tests against the development or production database.

Provide commands for running the complete test suite.

Do not claim that tests pass unless they have actually been executed successfully.

## 16. Frontend-backend integration

Create a reusable API client.

Implement consistent handling of:
- Authenticated requests.
- API errors.
- Expired sessions.
- Loading states.
- Empty responses.
- Form submission failures.

Use reusable components for status indicators, buttons, modals, tables, pagination, input fields and notifications.

Generate unique idempotency keys for new payment operations. Retain the original key when retrying the same operation following an uncertain network failure.

Disable repeated submission while an operation is in progress, but do not rely on frontend button disabling as the only duplicate-payment protection.

After successful mutations, refresh the relevant payment records and dashboard statistics.

Do not keep fake frontend data when a real API is available.

## 17. Development roadmap

Build the application in the following phases.

Phase 1: Project initialization
- Initialize client and server.
- Configure dependencies.
- Configure environment variables.
- Establish PostgreSQL connectivity.
- Create migrations.
- Set up the Express application.
- Implement basic health endpoint.

Phase 2: Authentication
- Implement registration, login and logout.
- Implement authentication middleware.
- Add authorization and validation.
- Test authentication APIs.

Phase 3: Core payment engine
- Implement payment creation.
- Implement payment status transitions.
- Implement deterministic payment processing.
- Record transactions and events.
- Implement idempotency.

Phase 4: Refund engine
- Implement full and partial refunds.
- Add row-level locking.
- Implement refund constraints.
- Record refund transactions.

Phase 5: Backend testing
- Write unit tests.
- Write API integration tests.
- Test concurrency and idempotency.
- Validate rollback behavior.

Phase 6: Frontend
- Build landing and authentication pages.
- Create reusable dashboard layout.
- Implement payments and payment details.
- Implement transactions and refunds.
- Integrate dashboard analytics.

Phase 7: Developer features
- Build the interactive developer sandbox.
- Create API documentation.
- Add CSV export.
- Add realistic but clearly labeled demo data.

Phase 8: Final improvements
- Improve responsiveness.
- Review security.
- Remove dead code.
- Verify all frontend-backend integrations.
- Complete testing.
- Write README.
- Prepare deployment instructions.

## 18. Documentation requirements

Create a professional GitHub README containing:
- Project overview.
- Features.
- Technology stack.
- Architecture diagram.
- Database schema or ER diagram.
- Payment lifecycle.
- Explanation of idempotency.
- Local installation instructions.
- Environment variables.
- Migration and seed commands.
- API endpoints.
- Testing instructions.
- Screenshots when available.
- Deployment instructions.
- Project limitations.

Provide a .env.example file with placeholder values.

Include a Postman collection containing working example requests.

Do not invent a deployed URL, performance benchmark, test coverage percentage or production usage statistics.

## 19. Instructions for generating the code

If you have access to my project workspace, create and modify the actual files rather than only printing code in chat.

If you do not have workspace access, generate the project phase by phase.

Before implementation:
1. Inspect the existing repository if available.
2. Explain the architecture briefly.
3. Present the database relationships.
4. Show the final folder structure.
5. Identify the necessary dependencies.
6. State any assumptions.

During implementation:
- Provide complete code with the exact file path for every new file.
- Include all required imports and exports.
- Ensure frontend and backend endpoint names match.
- Keep naming consistent throughout the project.
- Provide installation and execution commands.
- Do not omit essential files.
- Do not use phrases such as "implement the remaining logic yourself."
- Explain the purpose of important files in simple language.
- Verify each phase before moving to the next phase.

If you are generating code in chat, complete one phase at a time and stop at a natural checkpoint so I can run and understand the code before continuing.

If you are operating inside a coding workspace, implement the phases sequentially, run available tests and builds, and fix errors before claiming completion.

The final outcome should be a complete, working, maintainable full-stack application that demonstrates my skills as a JavaScript full-stack developer, particularly in backend engineering, REST APIs, PostgreSQL, payment reliability, automated testing and frontend integration.

Prioritize correctness, readability and functionality over unnecessary complexity.

Begin with Phase 1.

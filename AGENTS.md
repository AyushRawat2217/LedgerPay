# LedgerPay workspace guide

- Follow PROJECT_SPEC.md for the stack, application behavior and phase order.
- Use npm workspaces and JavaScript ES modules. Use camelCase for functions and values and PascalCase for React components.
- Keep Express routes, controllers, services, repositories and validation separate. Use explicit SQL with bound values. Use one transaction client for every query in an atomic operation.
- Derive merchant ownership from the authenticated session. Keep all financial amounts in integer paise and restrict the simulator to INR.
- Keep React components focused on display and interactions. Use the shared Fetch client for server data and Context for shared session state.
- Add tests for behavioral changes. Run tests against a separate PostgreSQL database. Run the client build before recording a phase as complete.
- Keep environment secrets out of Git. Record setup changes, verification and pending work in DEVELOPMENT.md.

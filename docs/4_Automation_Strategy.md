# Automation Strategy

## Goals and selection

Automate stable, repeatable, high-value journeys that protect authentication, task lifecycle, counters, and search/filter behavior. Keep responsive visual inspection and subjective usability checks manual. The suite focuses on the core flows and representative API boundaries; it is not intended to replace exploratory or accessibility testing.

| Coverage | Automated approach |
|---|---|
| Login, registration boundary, route guard, logout | Playwright UI checks |
| Task create, edit, delete, completion, KPI updates | Playwright UI checks |
| Search, combined filters, empty state, clear | Playwright UI checks |
| Task authentication and CRUD status codes | Playwright API checks |
| BUG-001, BUG-002, BUG-003 | Expected-failure assertions using `test.fail()` |
| BUG-004 and responsive usability | Manual 375px viewport check |
| API latency and error rate | k6 smoke load profile |

## Tooling

- **Playwright Test** provides isolated browser contexts, web-first assertions, tracing, HTML reports, and Chromium/Firefox projects.
- **TypeScript** makes page objects and task/API data easier to maintain as the test surface grows.
- **Page Object Model (POM)** keeps selectors and common interactions centralized in `tests/pages/`.
- **k6** provides a small, repeatable ramp profile for the public task-list endpoint without coupling performance checks to browser rendering.

## Test data and state isolation

- UI specs authenticate using the demo-fill button and call the header's Reset Demo Data control before task/search scenarios.
- API lifecycle specs obtain a demo Bearer token through `/api/auth/login`, reset via `/api/test/reset`, and use unique task titles.
- Anonymous API checks use a fresh request context with no cookies or authorization header.
- `fullyParallel: false` and `workers: 1` serialize tests against the app's shared in-memory store.
- The local Playwright web server is one `pnpm run start` process after a production build. It avoids per-invocation memory resets during the run.
- The local Playwright server receives a test-only `AUTH_SECRET`; production deployments must configure a high-entropy secret shared by all Vercel instances.
- Signed session tokens are verifiable across Vercel instances, but registered users and task mutations remain in-memory, instance-local data. Do not treat live stateful test results as deterministic or task data as durable.

## Defect tracking

BUG-001, BUG-002, and BUG-003 are asserted as expected failures. An expected failure means the assertion expresses desired behavior and the current application violates it. If one unexpectedly passes, Playwright flags it as an unexpected pass, prompting review of the testbed defect.

BUG-004 is tracked as a manual visual regression at 375px because the overlap requires viewport inspection and no visual baseline is defined.

## Performance strategy

`performance/load-test.js` ramps from zero to five and then twenty virtual users, then ramps down. It calls `GET /api/tasks` and enforces `p(95) < 500ms` and an HTTP failure rate below 1%. It is a smoke baseline only; run against an approved environment and avoid using it as a production capacity claim.

## Reporting and maintenance

- `pnpm run test:e2e` executes all browser projects.
- `pnpm run test:api` runs API specs.
- `pnpm run test:report` opens the latest HTML report.
- CI uploads `playwright-report/` even when tests fail.
- Update POM selectors when intentional test IDs change; do not replace exact `data-testid` contracts with fragile visual text selectors without a clear reason.

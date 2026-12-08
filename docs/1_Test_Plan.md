# Juntrax Tasks QA Test Plan

## Project and scope

**Application:** Juntrax PSA task workspace

**Live environment:** <https://tasks.ayushetty.me>

**Default local environment:** <http://localhost:3000>

**Demo account:** `demo@ayushetty.me` / `Demo@1234`

### In scope

- Landing page navigation and protected dashboard routing.
- Login, registration, session, and logout flows.
- Task creation, editing, deletion, completion, counters, and reset.
- Search, status/priority filters, clear filters, and empty states.
- API response codes, validation boundaries, and task authorization.
- Desktop and narrow mobile layout checks, including known overlap behavior.
- Chromium and Firefox browser automation.
- A small k6 performance baseline for `GET /api/tasks`.

### Out of scope

- Production database durability, multi-region consistency, and transactional guarantees.
- Third-party identity providers, email delivery, and password recovery.
- Load testing beyond the modest 20-VU smoke profile.
- Security certification, penetration testing, and accessibility conformance auditing.
- Fixing the intentional testbed defects BUG-001 through BUG-004.

## Test objectives

1. Verify the high-value user journeys and API contracts before deployment.
2. Detect regressions in authentication, task lifecycle, and combined filtering.
3. Keep the four intentional defects reproducible and visible in test reports.
4. Ensure the application builds and the suite runs in a deterministic single-process CI environment.
5. Record reproducible manual coverage and evidence paths for defects.

## Methodologies

| Method | Use in this suite |
|---|---|
| Functional testing | Authentication, navigation, CRUD, completion, reset, filters, empty state |
| Equivalence partitioning (EP) | Valid/invalid credentials, task fields, statuses, priorities, and search results |
| Boundary value analysis (BVA) | Registration password lengths 7 and 8; whitespace and >255-character task titles |
| API testing | Authentication status codes and task create/update/delete lifecycle |
| Security-oriented checks | Route guard and unauthenticated mutation responses; anonymous GET defect is deliberately retained |
| Responsive testing | Manual 375px viewport check for long unbroken task titles and action buttons |
| Performance testing | k6 ramp-up with up to 20 virtual users and latency/error thresholds |

## Environments and resources

| Resource | Value |
|---|---|
| Application | `https://tasks.ayushetty.me` |
| Local app | `http://localhost:3000` |
| Runtime | Node.js 22; Next.js 16; pnpm |
| Browsers | Chromium and Firefox |
| Automation | Playwright Test with TypeScript and page objects |
| Performance tool | k6 |
| Demo user | `demo@ayushetty.me` / `Demo@1234` |
| Reset endpoint | `POST /api/test/reset` with a valid session or Bearer token |
| Test state | In-memory store; CI uses one local Next.js server process |
| Production auth | High-entropy `AUTH_SECRET` configured in each Vercel environment |
| Evidence directory | `docs/screenshots/` |

## Entry criteria

- Code is checked out and dependencies install from the lockfile.
- Demo login is available, or registration is available for a unique test email.
- Local test execution has Chromium and Firefox installed.
- The target URL is reachable when `BASE_URL` is provided.
- In-memory state can be restored using the reset endpoint.
- Production login testing has a configured `AUTH_SECRET`; Playwright's local server uses a test-only signing key.

## Exit criteria

- Production build completes successfully.
- All non-defect Playwright checks pass in Chromium and Firefox.
- BUG-001, BUG-002, and BUG-003 remain marked as expected failures in the report.
- Manual responsive review records the BUG-004 result at a 375px viewport.
- No unexplained failures remain; any environment-related failures are documented.

## Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Vercel serverless functions do not share a durable in-memory store | Signed sessions verify across invocations, but registered users and task mutations can differ or disappear | Use a single local `pnpm run start` process in CI; use a shared database before relying on live task persistence |
| Missing or inconsistent Vercel `AUTH_SECRET` values | Login cannot issue a production session, or instances reject tokens signed with another key | Configure the same high-entropy secret in every Vercel environment and redeploy |
| Parallel test mutations can make shared task state nondeterministic | False failures and cross-test contamination | Configure `fullyParallel: false` and `workers: 1`; reset demo data before UI task/filter tests |
| Expected-failure checks can be misunderstood as ordinary failures | Defects may be fixed unintentionally or reports misread | Keep defect IDs in titles and `test.fail()` reason strings; review expected/unexpected status explicitly |
| Public demo credentials are shared test data | Concurrent users can alter the same workspace | Reset before tests; prefer a dedicated staging environment for repeated stateful runs |
| External live environment may cold-start or change during CI | Flaky navigation/API results | Default CI to local build/start; set `BASE_URL` only for deliberate smoke runs |
| Evidence may differ between local and live deployments | Screenshots may not represent the deployment currently under test | Capture environment-specific evidence and label it with the reproduction environment |

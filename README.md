# Juntrax Tasks QA Assessment

A Juntrax PSA task workspace and its companion quality-engineering assessment. The repository includes browser and API automation, manual test cases, documented testbed defects, a performance smoke script, and a GitHub Actions pipeline.

| | |
|---|---|
| **Live workspace** | [tasks.ayushetty.me](https://tasks.ayushetty.me) |
| **QA showcase** | [tasks.ayushetty.me/qa-report](https://tasks.ayushetty.me/qa-report) |
| **Source repository** | [AyuShetty/juntrax-qa-assessment](https://github.com/AyuShetty/juntrax-qa-assessment) |
| **Demo account** | `demo@ayushetty.me` / `Demo@1234` |
| **Stack** | Next.js 16 · React 19 · TypeScript · Tailwind CSS |
| **Test browsers** | Chromium and Firefox |

> **Assessment note:** BUG-001 through BUG-004 are intentional testbed defects, not desired production behavior. They are documented and must remain reproducible while this assessment is in use. See [Bug Reports](docs/3_Bug_Reports.md) for reproduction steps and evidence.

## Project Summary: Approach, Challenges & Trade-Offs

### QA Approach

I designed a risk-based, layered quality assurance strategy centered on the core user journeys of the Juntrax PSA Task Workspace: Authentication & Access Control, Deliverable CRUD, Completion Workflows, and Multi-Criteria Search/Filtering. Manual testing combined Equivalence Partitioning (EP), Boundary Value Analysis (BVA), negative/security validation, and responsive viewport checks across 26 structured test cases, paired with defect triage in `docs/3_Bug_Reports.md`. On the automation side, I implemented a modular Playwright (TypeScript) Page Object Model (POM) framework covering UI E2E flows and REST API contract checks across Chromium and Firefox, complemented by a Postman v2.1 collection, a k6 baseline load script, and automated GitHub Actions execution.

### QA Challenges Faced

- **Test Data Isolation & State Determinism:** Create, edit, completion, and delete tests mutate shared deliverable records, which can introduce state pollution and false failures across sequential runs. I solved this by resetting the workspace to a clean 5-deliverable baseline (`POST /api/test/reset`) before each test suite and configuring sequential execution (`workers: 1`) so every test runs against a predictable state.
- **Asynchronous UI Updates & Selector Stability:** Rapid search queries, multi-filter combinations, and confirmation modals can cause race conditions or stale DOM reads if assertions execute before API responses settle. I avoided hardcoded `sleep` waits by anchoring locators to explicit `data-testid` contracts and relying on Playwright's auto-retrying web-first assertions and network response synchronization.
- **Tracking Open Defects in CI Without Masking Regressions:** Keeping active defects (`BUG-001` through `BUG-003`) reproducible for triage while maintaining a reliable CI signal required separating known issues from passing regression coverage. I wrote assertions for the *expected fixed behavior* inside Playwright's `test.fail()` blocks—keeping CI green while ensuring the pipeline flags an unexpected pass the moment a defect is patched.
- **Cross-Browser & Mobile Viewport Verification:** Ensuring behavioral consistency across Chromium and Firefox while catching responsive layout defects on narrow mobile screens (`375x667`), where action buttons remain present in the DOM even when long unbroken titles visually overlap them (`BUG-004`).

### QA Trade-Offs Made

- **Sequential Worker Execution vs. Raw Suite Speed:** Given the assessment scope and shared demo account state, I prioritized deterministic state isolation (`workers: 1`, `fullyParallel: false`) over parallel worker concurrency to prevent data collisions across the 32 browser test executions.
- **Targeted Manual Responsive Checks vs. Pixel-Diff Snapshots:** Within the delivery window, I prioritized deep functional, boundary, and REST API contract automation over maintaining cross-OS visual snapshot baselines, capturing responsive layout defects (`BUG-004`) through structured manual viewport inspection and screenshot evidence.
- **Baseline Smoke Load Profile vs. Extended Stress Testing:** Scoped the k6 performance suite (`performance/load-test.js`) to a 20-virtual-user smoke load profile (`p(95) < 500ms`, `< 1%` failure rate) targeting the high-traffic `GET /api/tasks` endpoint rather than multi-hour soak testing.

### QA assets

- [QA Showcase & Bug Reports](https://tasks.ayushetty.me/qa-report): overview, interactive reproduction notes, and enlarged screenshot evidence.
- [Test Plan](docs/1_Test_Plan.md): scope, methods, environments, entry/exit criteria, and risks.
- [Manual Test Cases](docs/2_Manual_Test_Cases.csv): 26 scenarios in CSV format.
- [Bug Reports](docs/3_Bug_Reports.md): severity, reproduction steps, expected/actual results, and evidence.
- [Automation Strategy](docs/4_Automation_Strategy.md): tooling, page objects, data isolation, and performance approach.
- [Postman Collection](docs/Juntrax_Tasks_API.postman_collection.json): API request collection in Postman v2.1 format.
- [Screenshot evidence](docs/screenshots/): local copies of the four defect reproductions; publicly served copies are in [`public/screenshots/`](public/screenshots/).

## Features and routes

| Route | Purpose |
|---|---|
| `/` | Juntrax PSA landing page and workspace navigation |
| `/login` | Demo and account sign-in |
| `/register` | Account registration |
| `/dashboard` | Protected task workspace and progress metrics |
| `/qa-report` | QA showcase and intentional defect reports |
| `/api/auth/login` | Sign in and issue a session token |
| `/api/auth/register` | Register an account |
| `/api/auth/logout` | Clear the browser session cookie |
| `/api/tasks` | List tasks and create a task |
| `/api/tasks/[id]` | Update or delete a task |
| `/api/test/reset` | Restore baseline demo data for testing |

The task API supports text search, status and priority filters, completion updates, and CRUD operations. For the exact behavior—including intentionally defective behavior—refer to the test plan and bug reports.

## Local development

### Requirements

- Node.js 22
- pnpm 12

### Install and run

```bash
pnpm install
pnpm exec playwright install chromium firefox
pnpm dev
```

The development server is available at [http://localhost:3000](http://localhost:3000). Use the demo account shown above to open the workspace.

### Session signing secret

Production session tokens are signed using `AUTH_SECRET`. For local development, the app has a non-production fallback; if you want to configure a local secret explicitly, create an ignored `.env.local` file and add:

```dotenv
AUTH_SECRET=your-local-random-secret
```

Generate a fresh local value with `openssl rand -hex 32`. Environment files matching `.env*` are ignored by Git. Never commit or publish a real secret.

## Playwright tests

```bash
# Build and start one local production server, then run Chromium and Firefox
pnpm run test:e2e

# Run API checks only
pnpm run test:api

# Open the latest HTML report
pnpm run test:report
```

The Playwright configuration uses one worker, disables full parallelism, captures traces on the first retry, and saves screenshots for failures. The local test server receives a test-only signing secret unless `AUTH_SECRET` is already set in the environment.

To run tests against an already-running deployment, set `BASE_URL`. The web server is not started when this variable is present:

```bash
BASE_URL=https://tasks.ayushetty.me pnpm run test:e2e
BASE_URL=https://tasks.ayushetty.me pnpm run test:api
```

Live tests can mutate shared demo data. Run them only against an environment where that is acceptable.

## Performance smoke test

Install [k6](https://k6.io/docs/get-started/installation/) separately, then run:

```bash
BASE_URL=https://tasks.ayushetty.me k6 run performance/load-test.js
```

The script ramps up to 20 virtual users against `GET /api/tasks`, with thresholds for 95th-percentile latency below 500 ms and HTTP request failures below 1%. It is a small smoke profile, not a capacity or production load certification.

## CI pipeline

[`.github/workflows/qa-pipeline.yml`](.github/workflows/qa-pipeline.yml) runs on pushes and pull requests targeting `main` or `master`. It installs Node.js 22, pnpm and the Chromium/Firefox dependencies, executes Playwright, and uploads the HTML report as a workflow artifact.

## Deployment and operational limitations

Before deploying to Vercel, configure a high-entropy `AUTH_SECRET` in the project’s Environment Variables for every environment that serves the application. Use the same value across instances in that environment, then redeploy. Production login cannot issue a token if this value is missing. Do not put the secret in source code, README content, or a committed environment file.

The demo account and its five baseline tasks are seeded on cold starts. Signed session tokens can be verified across separate Vercel invocations when instances share the same secret. However, newly registered users and task mutations are stored in process memory; they are not durable and may not be visible to another serverless instance. Logout clears the browser cookie, but a stateless token cannot be centrally revoked before its expiry. Use a shared persistent database and a revocation strategy before relying on this implementation for real multi-user production data.

## Repository map

```text
.
├── .github/workflows/qa-pipeline.yml
├── app/
│   ├── api/                 # Auth, task CRUD, and QA reset endpoints
│   ├── dashboard/
│   ├── login/
│   ├── qa-report/
│   └── register/
├── components/juntrax-app.tsx
├── docs/                    # Test plan, manual cases, reports, collection, evidence
├── lib/store.ts             # Demo seed data, in-memory store, signed sessions
├── performance/load-test.js
├── public/screenshots/      # Public QA evidence
├── tests/
│   ├── api/
│   ├── e2e/
│   └── pages/               # Playwright page objects
└── playwright.config.ts
```

## License and use

This repository is a QA assessment project. The demo credentials and reset endpoint are for the assessment environment only; do not reuse them for production accounts or sensitive data.

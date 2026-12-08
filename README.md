# Juntrax Tasks QA Assessment

QA automation and manual test assets for the Juntrax PSA task workspace.

- **Live application:** <https://tasks.ayushetty.me>
- **Demo account:** `demo@ayushetty.me` / `Demo@1234`
- **Automation:** Playwright Test, TypeScript, Chromium, and Firefox
- **Known testbed defects:** BUG-001 through BUG-004 are intentionally preserved

## Project Summary

This assessment combines UI and API automation with manual cases, defect reports, an importable Postman collection, a k6 performance smoke script, and GitHub Actions CI. Playwright page objects centralize the existing `data-testid` contract, while a single worker and reset flow limit cross-test state collisions.

The main operational challenge is the app's in-memory authentication and task store. Local CI runs a single production server process to keep state deterministic. Vercel serverless invocations may not share that memory, so live stateful tests can be nondeterministic. The three automated known defects use expected-failure assertions; the mobile overlap remains a manual responsive check.

## Repository tree

```text
.
├── .github/workflows/qa-pipeline.yml
├── app/
│   ├── api/
│   ├── dashboard/
│   ├── login/
│   └── register/
├── components/
├── docs/
│   ├── 1_Test_Plan.md
│   ├── 2_Manual_Test_Cases.csv
│   ├── 3_Bug_Reports.md
│   ├── 4_Automation_Strategy.md
│   ├── Juntrax_Tasks_API.postman_collection.json
│   └── screenshots/
├── performance/load-test.js
├── tests/
│   ├── api/tasks-api.spec.ts
│   ├── e2e/
│   └── pages/
└── playwright.config.ts
```

## Local setup

Requirements: Node.js 22 and pnpm.

```bash
pnpm install
pnpm exec playwright install chromium firefox
pnpm run build
```

## Run tests

```bash
# Builds and starts the app locally, then runs Chromium and Firefox
pnpm run test:e2e

# API-only checks
pnpm run test:api

# Open the most recent HTML report
pnpm run test:report
```

By default, Playwright starts one local production server using `pnpm run build && pnpm run start`. To target an already-running environment:

```bash
BASE_URL=https://tasks.ayushetty.me pnpm run test:e2e
BASE_URL=https://tasks.ayushetty.me pnpm run test:api
```

Set `BASE_URL` only when intentionally testing an external deployment. Stateful tests may be nondeterministic on Vercel because application data and sessions are stored in memory.

## Bonus tools

- Import [`docs/Juntrax_Tasks_API.postman_collection.json`](docs/Juntrax_Tasks_API.postman_collection.json) into Postman.
- Run the k6 profile with `BASE_URL=https://tasks.ayushetty.me k6 run performance/load-test.js`.
- Read the [test plan](docs/1_Test_Plan.md), [manual test cases](docs/2_Manual_Test_Cases.csv), [bug reports](docs/3_Bug_Reports.md), and [automation strategy](docs/4_Automation_Strategy.md).

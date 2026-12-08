# Juntrax Tasks Bug Reports

The following four behaviors are intentional QA testbed defects. Do not remove or fix them while using this assessment suite.

## BUG-001: Anonymous task-list API exposes seed data

- **Severity / priority:** High / High
- **Component:** `GET /api/tasks`
- **Environment:** `https://tasks.ayushetty.me`; reproduce locally at `http://localhost:3000`
- **Precondition:** No session cookie and no Authorization header.
- **Steps to reproduce:**
  1. Send `GET /api/tasks` without credentials.
  2. Inspect the response status and JSON body.
- **Expected:** `401 Unauthorized`.
- **Actual:** `200 OK` with the default demo user's task list.
- **Evidence:** [bug-001-anon-api.png](screenshots/bug-001-anon-api.png).

## BUG-002: Task titles accept whitespace-only and over-255-character values

- **Severity / priority:** Medium / High
- **Component:** `POST /api/tasks`, `PUT /api/tasks/[id]`, task form
- **Environment:** `https://tasks.ayushetty.me`; authenticated demo session required
- **Steps to reproduce:**
  1. Sign in as `demo@ayushetty.me`.
  2. Enter only spaces in the task title and submit; observe the task is created.
  3. Repeat with a title longer than 255 characters.
  4. For the API case, send the same title values using an authenticated Bearer token.
- **Expected:** Whitespace-only and over-255-character titles are rejected; an empty title remains blocked by the UI's native required validation.
- **Actual:** The API accepts whitespace-only and >255-character titles; the UI has no maximum-length attribute.
- **Evidence:** [bug-002-whitespace-title.png](screenshots/bug-002-whitespace-title.png).

## BUG-003: Task search is case-sensitive and does not trim query whitespace

- **Severity / priority:** Medium / Medium
- **Component:** Dashboard search
- **Environment:** `https://tasks.ayushetty.me`; demo tasks seeded
- **Steps to reproduce:**
  1. Sign in and reset demo data.
  2. Search for `Finalize`; note the discovery task appears.
  3. Search for `FINALIZE`, then for ` Finalize` with a leading space.
- **Expected:** Search should find the task regardless of letter case and ignore surrounding whitespace.
- **Actual:** `FINALIZE` and the leading-space query do not match the title.
- **Evidence:** [bug-003-case-search.png](screenshots/bug-003-case-search.png).

## BUG-004: Long task titles overlap action buttons at 375px

- **Severity / priority:** Low / Low
- **Component:** Dashboard task row responsive layout
- **Environment:** Mobile viewport, 375px wide
- **Steps to reproduce:**
  1. Sign in and add a long, unbroken task title.
  2. Set the viewport to 375px wide.
  3. Inspect the title and Edit/Delete controls on that task row.
- **Expected:** The title wraps, truncates, or otherwise leaves the action buttons readable and operable.
- **Actual:** `whitespace-nowrap` keeps the title on one line without truncation, so it overlaps the Edit/Delete controls.
- **Evidence:** [bug-004-mobile-overlap.png](screenshots/bug-004-mobile-overlap.png).

## Evidence status

All four linked PNGs are genuine local reproductions captured against the current testbed. BUG-004 was captured at a 375px viewport.

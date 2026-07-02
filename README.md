# QA Automation Challenge — Referral Intake Portal

Welcome! This is a small **Referral Intake Portal** used by case managers to register patient referrals for medical-legal evaluations. Your job is to test it.

The application contains intentional defects. Part of your job is to find and document them.

**Objective:** We do not expect exhaustive coverage. We want to see how you prioritize, how you structure an automation framework, and how clearly you communicate defects.

---

## Ground rules

- Write your tests in **TypeScript** using **[@playwright/test](https://playwright.dev/)** (for both API and UI tests). This is the stack we use daily.
- **Do not modify the application code** (`src/`, `public/`). Treat it as the system under test. You may read it, but the specification below — not the code — is the source of truth. A mismatch between the two is a bug.
- You may add any dev dependencies you need.
- You may use any tools you normally would (including AI assistants), but you must be able to explain and defend every line of your submission in the follow-up interview.
- **Your tests must never call third-party services.** The referral form's ZIP code lookup uses the public Zippopotam.us API (`https://api.zippopotam.us`). Our CI runners block outbound traffic to third parties, so any test that exercises that feature must mock the third-party API from the test — without modifying the app.
- If a test fails because it exposes a real defect, do not weaken the assertion to make it pass. Annotate it (e.g. `test.fail()`) and reference the corresponding entry in your `BUGS.md`.

## Getting started

Requires Node.js 20+.

```bash
npm install
npm start
```

The app runs at [http://localhost:3000](http://localhost:3000).

- **Login credentials:** `admin` / `Pacific123!`
- Data is stored in memory and resets to the 12 seeded referrals every time the server restarts.
- The in-memory store simulates database latency, so responses are not instantaneous.

---

## The specification (source of truth)

### Authentication

`POST /api/auth/login` — body `{ "username": string, "password": string }`. Returns `200 { "token": string }` on success, `401` on invalid credentials.

All `/api/referrals` endpoints require an `Authorization: Bearer <token>` header; requests without a valid token receive `401`.

### Referral object

```json
{
  "id": 1,
  "patientName": "Alice Johnson",
  "email": "alice.johnson@example.com",
  "dateOfInjury": "2026-01-14",
  "status": "Pending",
  "createdAt": "2026-01-15T09:12:00.000Z"
}
```

`status` is one of `Pending`, `Approved`, `Closed`.

### Endpoints

**`GET /api/referrals`**
Returns `{ data, page, limit, total }`. Referrals are ordered by `id` ascending. Query parameters:

- `status` — optional; filters by status, matched case-insensitively.
- `page` — 1-based page number, default `1`.
- `limit` — page size, default `5`, max `50`.

`total` is the number of referrals matching the filter.

**`GET /api/referrals/:id`**
Returns the referral, or `404` if it doesn't exist.

**`POST /api/referrals`**
Creates a referral with status `Pending`; returns `201` with the created object. Fields:

- `patientName` — required, non-empty string.
- `email` — required, valid email address.
- `dateOfInjury` — required, format `YYYY-MM-DD`, a real calendar date no later than today.

A validation failure returns `400` with `{ "error": string }`. A referral with the same `email` (compared case-insensitively) and the same `dateOfInjury` as an existing referral is rejected with `409`.

**`PUT /api/referrals/:id`**
Updates `patientName`, `email`, and/or `status`. `status` must be one of the three valid values (`400` otherwise). Returns the updated referral, or `404` if it doesn't exist.

**`DELETE /api/referrals/:id`**
Deletes the referral and returns `204`, or `404` if it doesn't exist.

### UI behavior ([http://localhost:3000](http://localhost:3000))

1. Signing in with valid credentials shows the portal; invalid credentials show an error message.
2. Submitting a valid referral shows a success notification and the new referral appears in the table.
3. If a submission fails, an error message is shown.
4. Entering a 5-digit ZIP code in the "Injury ZIP code" field displays the corresponding location as `City, ST` below the field (resolved via the Zippopotam.us service). If the ZIP code is not recognized by the service, the text `Unknown ZIP code` is displayed instead. The ZIP code is informational only and is not part of the referral object.
5. The status filter dropdown filters the table; the table paginates 5 per page, starting at page 1.

The UI exposes `data-testid` attributes on all interactive elements.

---

## Your tasks

### 1. Test plan

In `TESTPLAN.md`, list the scenarios you would cover for this application, ordered by priority. Mark which ones you will automate and briefly say why those.

### 2. API test suite

Using Playwright, automate the API scenarios you prioritized in your test plan.

### 3. UI test suite

Automate 2–3 UI scenarios of your choosing. At least one of them must cover the ZIP code location lookup — remember that your tests cannot reach the real third-party service.

### 4. Bug reports

For every defect you find, add an entry to `BUGS.md`: ID, title, steps to reproduce, expected vs. actual behavior, severity with justification, and evidence (response body, screenshot, or trace).

### 5. CI

Add a GitHub Actions workflow (`.github/workflows/tests.yml`) that installs dependencies, starts the app, runs your suite on push, and uploads the Playwright HTML report as an artifact.

---

## Deliverables

Your submission is a Git repository (link or zip) containing:

- `TESTPLAN.md`
- Your Playwright test suite (`tests/` or similar)
- `BUGS.md`
- `.github/workflows/tests.yml`
- A short `NOTES.md` (or README section): how to run your tests, key design decisions, and what you would do with more time

## How we evaluate

- Test planning and prioritization
- API test quality
- UI test quality
- Framework and code design
- Bug reporting
- CI setup
- Communication

Good luck — we're excited to see how you work!

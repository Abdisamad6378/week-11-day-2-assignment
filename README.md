# Week 11 Day 2: Testing in CI

![CI](https://github.com/Abdisamad6378/week-11-day-2-assignment/actions/workflows/ci.yml/badge.svg)
![PR Check](https://github.com/Abdisamad6378/week-11-day-2-assignment/actions/workflows/pr-check.yml/badge.svg)

This repo builds on my Week 11 Day 1 project. It adds a real test suite to the Express API (unit tests with Vitest, API tests with supertest), runs those tests in GitHub Actions on every push, and uses two pull requests to show CI acting as a quality gate: one PR passes, the other fails on purpose.

## Running it locally

You need Node.js 20 (20.19 or newer).

```bash
npm install
npm start               # http://localhost:3000
npm run lint            # ESLint
npm test                # run all tests once
npm run test:watch      # re-run tests when files change
npm run test:coverage   # tests + coverage report in coverage/
```

After `npm run test:coverage`, open `coverage/index.html` in a browser to see which lines were run by the tests.

## Project structure

```
.github/workflows/
  ci.yml                 Push to any branch: lint, test, upload coverage
  pr-check.yml           PRs to main: lint job, then test job
  scheduled.yml          Weekly health check (from Day 1)
tests/
  unit/helpers.test.js   4 unit tests for utils/helpers.js
  api/endpoints.test.js  4 API tests with supertest
utils/helpers.js         formatAmount, isValidEmail, generateRef
app.js                   Express app (exported, no listen)
server.js                Imports app and calls app.listen()
vitest.config.js         Vitest + v8 coverage settings
eslint.config.js         ESLint flat config
```

`app.js` and `server.js` are separate so supertest can import the app and send requests to it in memory, without opening a port. That means tests never clash over port 3000 and nothing has to be shut down afterwards.

## The API

| Route | Result |
|-------|--------|
| `GET /api/health` | `200 { status: "ok", uptime, timestamp }` |
| `POST /api/auth/register` | `201 { message, user: { id, name, email } }`, or `400 { error }` if name, email or password is missing, the email is invalid, or the password is under 8 characters |
| anything else | `404 { error: "Not found" }` |

The register route doesn't save anything. There's no database in this exercise, so the route validates the input and returns the user it would create. That keeps the tests free of external services.

## The helpers

| Function | What it does |
|----------|--------------|
| `formatAmount(amount)` | `1000` becomes `'KES 1000.00'`. Throws `TypeError` for non-numbers and `NaN`, `RangeError` for negative amounts |
| `isValidEmail(email)` | `true` for `something@something.something` with no spaces, otherwise `false` |
| `generateRef(prefix)` | Returns a reference like `REF-1A2B3C4D5E6F`, built from `crypto.randomUUID()` |

## Task 1: The 8 tests

**Unit tests** (`tests/unit/helpers.test.js`):

1. **Valid input:** `formatAmount(1000)` returns `'KES 1000.00'`.
2. **Edge case:** `formatAmount(0)` returns `'KES 0.00'`. Zero is easy to break with a check like `if (!amount)`.
3. **Invalid input:** `formatAmount('1000')`, `formatAmount(NaN)` and `formatAmount(-50)` all throw.
4. **Consistent output:** 1000 calls to `generateRef()` give 1000 different values, all in the right format.

**API tests** (`tests/api/endpoints.test.js`):

5. `GET /api/health` returns 200 with `status: 'ok'` and a `timestamp`.
6. A valid register request returns 201 with the exact response shape. The email comes back lowercased, and there's no password in the response.
7. A register request with only an email returns 400 with an `error` field.
8. An unknown route returns 404.

### Keeping the tests reliable in CI

- No test calls a real network service or database.
- No test relies on another test running first. Each one builds its own request. I checked this with `npx vitest run --sequence.shuffle` several times.
- Nothing depends on the local machine, like a `.env` file, the time zone or a running server.
- Random values like the user id are checked with a pattern (`expect.stringMatching`), not an exact value.

## Task 2: Tests in the CI workflow

`ci.yml` runs on every push to any branch. The steps are:

1. Checkout the code.
2. Set up Node 20 with npm caching.
3. `npm ci`
4. `npm run lint`
5. `npm test -- --coverage`, with `NODE_ENV: test`. The `--` passes `--coverage` through to `vitest run`, so the report ends up in `coverage/`.
6. Upload `coverage/` as an artifact called `test-results`, kept for 7 days.

If ESLint or any test fails, that command exits with a non-zero code, the step fails and the commit or PR gets a red X. Steps after a failed step are skipped, except the upload, which has `if: always()`. That way the report is still there to look at when something breaks. You can download it from the bottom of any run's summary page in the Actions tab.

`pr-check.yml` from Day 1 still runs on pull requests to `main`: a lint job, then a test job that `needs: lint`.

## Task 3: Two pull requests

| PR | Branch | Change | CI result |
|----|--------|--------|-----------|
| #1 | `feature/broken-test` | Changes `formatAmount` to drop the decimals, without updating the tests | Fails |
| #2 | `feature/add-helper` | Adds `capitalize(str)` to the helpers, with a test | Passes |

PR #1 fails because the `formatAmount` tests still expect `'KES 1000.00'`. That's the point: the tests catch the bug before it gets merged into `main`.

After CI flagged it, I pushed a fix to the same branch that restores the two decimal places, and PR #1 went green. The red run stays in the PR's history and in the Actions tab, which is the normal flow: CI catches the bug, you fix it on the branch, CI confirms the fix.

## Author

Abdisamad ([@Abdisamad6378](https://github.com/Abdisamad6378))

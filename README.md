# habit-tracker

CPE 334 group project: Habit and Activity Tracking System.

## How we work

Two students build this project with Claude Code. The team rules (Issues, branches, PRs, reviews, spec and tests first) are in [CLAUDE.md](CLAUDE.md). The product docs are in [docs/](docs/).

## Setup

Auth F-01/F-02 is implemented for Issue #32, and template create/view F-03/F-06 for Issue #36, using React/Vite, Node.js, Express, Prisma and PostgreSQL 16. The approved package A provides login and the shared role bar. A Manager's first page lists templates and can create one. A Participant can read active templates. Goal creation/listing F-07 is implemented for Issue #40. A Participant can open + New goal, choose an active template, set a daily target and dates, and see their own goals. Template edit F-04 is implemented for Issue #53: a Manager presses Edit on a template row and can change it while no goal uses it. Daily entries F-08 (Issue #42) and progress F-09 (Issue #44) are implemented: a Participant records a day's value on a goal and sees days met out of days so far. Since Lab 7 (Issue #140, release `v1.5`), a Participant can save several entries for one day: the day total may not be above the template maximum, a day is met when its total reaches the daily target, and the goals page shows each day's total. Later sprint features remain separate work.

Use Node.js 22.16+ (or a newer supported release) and npm. macOS verification used Node.js 26.8.1, npm 11.19.0 and PostgreSQL 16.15; the Windows run is described below. Use a local PostgreSQL 16 instance; the SDS specifies the starter kit's Compose service, whose Docker build, CI and Cloud Run deployment are described in [Lab 5 deployment](docs/labs/lab-05/deployment.md). An already running local PostgreSQL 16 also works for this backend verification.

The shell examples use POSIX syntax. On Windows, use Git Bash for `cp` and the inline environment assignments shown below; install Windows Node.js/npm and PostgreSQL and put their tools on PATH. Native PowerShell requires its own environment-variable syntax. For browser artifacts on Windows, set `PLAYWRIGHT_OUTPUT_DIR` to a writable absolute path such as `C:/Temp/habit-auth-playwright` instead of relying on `/tmp`. The seed tests use the current Node executable and an absolute seed-file path, avoiding an npm `.cmd` subprocess. Checks ran on macOS 27.2 (phittayanan) and on Windows 11 with Git Bash, Node.js 24.14.0 and PostgreSQL 16 in Docker (projectnewy). The Goal keyboard test TC-47 / TC-48 in `client/test/goals.spec.js` used to fail on Windows and Linux at the template select step, at both widths: there, Enter opens a native select's picker and the next Tab only closes it. Issue #62 changed the test to choose the template by typing its first letter; the fixed test passed on macOS and Linux, and a Windows rerun is pending.

First, from `client/`:

```sh
npm ci
npm run build
```

Then, from `server/`:

```sh
npm ci
cp .env.example .env
```

Edit `.env`: set `DATABASE_URL` and `TEST_DATABASE_URL` with an explicit PostgreSQL username and two distinct databases. Create those databases using your local PostgreSQL tools and role before migrating. Replace both seed-password placeholders with private values. Never commit `.env` or share these values in logs or screenshots.

```sh
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run build
npm start
```

Open `http://localhost:3000/login` (or your configured `PORT`). The API serves the built client and supports direct visits to the contracted page addresses. `GET /api/health` checks the process; `GET /api/ready` checks PostgreSQL. The seed upserts `manager1`, `participant1`, `participant2`; it requires both seed-password variables, stores only bcrypt hashes, and updates hashes from the current environment on a second run. Set `SEED_DEMO_DATA=true` to also upsert three synthetic templates by name (`Reading`, `Walking`, and `Water`), owned by `manager1`. A second run updates those templates and does not add duplicates. Leave the variable unset to seed accounts only.

For API/unit tests, use a **separate disposable database**: API fixtures reset Entry, Goal, Template, Session and User rows and create the accounts needed by each case. Tests generate their passwords at runtime. Migrate that database before running tests (substitute its URL below):

```sh
DATABASE_URL='postgresql://YOUR_LOCAL_ROLE@localhost:5432/habit_tracker_test' npm run prisma:migrate
npm test
```

`npm test` uses `TEST_DATABASE_URL` from the environment or `.env` and refuses an absent URL or a URL identical to `DATABASE_URL`. Do not point it at an application database. Build the client before server tests: the production-serving regression test checks actual built HTML. `npm run dev` starts the source backend. Build output contains only server source and client production assets, never test fixtures.

For Playwright, from `client/`, with the same migrated disposable test database:

```sh
npx playwright install chromium
TEST_DATABASE_URL='postgresql://YOUR_LOCAL_ROLE@localhost:5432/habit_tracker_test' npm test
```

The tests use Playwright's downloaded Chromium by default; set `PLAYWRIGHT_CHANNEL=chrome` to use installed Chrome (the locally verified browser). They start their own test server on port 33132, or on `TEST_SERVER_PORT` if set, reset the test database between cases, and run at 375px and 1280px. TC-59 also restarts a second server on that port plus 8 (33140 by default). Run server and client suites sequentially because they reset the same database. To run the browser tests in two worktrees at the same time ([ADR 0098](docs/adr/0098-adr-branches-test-port-ai-use-union.md)), give each worktree its own test database, its own `TEST_SERVER_PORT` (two ports must not be the same or 8 apart) and its own `PLAYWRIGHT_OUTPUT_DIR`, for example `TEST_SERVER_PORT=33155 PLAYWRIGHT_OUTPUT_DIR=C:/Temp/pw-33155`. The second run may print `WebSocket server error: Port 24678 is already in use`: it comes from Vite's hot-reload socket, and the tests passed with it. No plaintext fixture passwords are stored. Test results go to `/tmp/habit-auth-playwright` by default, or `PLAYWRIGHT_OUTPUT_DIR`. To run the browser tests as if it were another date ([ADR 0108](docs/adr/0108-fake-now-test-clock.md)), set `FAKE_NOW` and load the test clock, for example `FAKE_NOW=2027-01-02T03:00:00Z NODE_OPTIONS=--import=./test/fake-now.mjs npx playwright test`; it moves the clock of the test runner and the test server, not the browser.

For development, keep `npm run dev` in `server/` on port 3000 and run `npm run dev` in `client/`; Vite proxies `/api` to that backend. Production uses the built client served by Express, without Vite.

Open limitations: failed-login limiting is excluded from Sprint 1 (OP-01.11); OP-01.12 now performs a cost-10 dummy bcrypt comparison for an unknown username, with the same invalid-credentials response and no session (ADR 0051); comparable bcrypt work does not guarantee identical response times. Template edit (F-04) and, from Sprint 2, template retire (F-05, [evidence](docs/template-retire-implementation-evidence.md)) are built. A wrong same-day entry cannot be fixed in Sprint 1 (entry edit and delete are Sprint 2). Docker, CI and the Cloud Run deployment are described in [Lab 5 deployment](docs/labs/lab-05/deployment.md); the latest release is `v3.1`, and its post-deployment checks are in the [v3.1 record](docs/final-delivery/v3.1-release.md) (the earlier [v3.0 record](docs/final-delivery/v3.0-release.md) is kept). Goal tests pin `en-US` and use a keyboard-only probe for native date segment order, which can follow the OS despite the browser locale. They retain a non-Bangkok browser timezone and assert the entered ISO date. See [Goal implementation evidence](docs/goal-implementation-evidence.md), [Auth implementation evidence](docs/auth-implementation-evidence.md), [Template implementation evidence](docs/template-implementation-evidence.md), [Template edit implementation evidence](docs/template-edit-implementation-evidence.md), [Entry implementation evidence](docs/entry-implementation-evidence.md) and [Progress and privacy implementation evidence](docs/progress-privacy-implementation-evidence.md) for actual checks and their limits.

# Team QA of release `v3.1`: suites, exploratory pass and live checks

Issue [#253](https://github.com/phittayanan/habit-tracker/issues/253). Run by the team with AI agents (phittayanan): Claude Code ran every command and script below under phittayanan's supervision. This is team QA, not the independent UAT (#234). Times are Asia/Bangkok (+07:00), 2026-12-12.

## 1. What ran

| Item | Value |
|---|---|
| Release under test | tag `v3.1`, merge commit `1a49afc` ([v3.1 record](v3.1-release.md)) |
| Checkout used | branch `docs/253-qa-v31` at `adc5cb8` (from `staging`) |
| App code equals `v3.1` | `git diff v3.1 HEAD -- server client` prints nothing (empty diff), so `server/` and `client/` are the code of the tag |
| Machine | macOS, Node.js 26.8.1, PostgreSQL on localhost, Chromium from Playwright 1.65.0 |
| Database | the worktree's own disposable test database `habit_253_test`, migrations applied with `prisma migrate deploy`; no other database was used |
| Port and output (ADR 0098) | `TEST_SERVER_PORT=33144`, `PLAYWRIGHT_OUTPUT_DIR=<worktree>/.playwright-out` |
| Accounts in the exploratory pass | three local test users (`qa-manager`, `qa-part1`, `qa-part2`) seeded by a script outside the repo, with a password generated for this run and never written into the repo |
| Test data names | prefix `QA-v31-` |

## 2. Suites

Installed with `npm ci` in `server/` and `client/`, `npx prisma generate`, `npx playwright install chromium`, and the client built with `npm run build` (the server suite needs `client/dist/index.html`, as in CI).

| Suite | Command | Started | Passed | Failed | Skipped | Duration |
|---|---|---|---|---|---|---|
| Server, run 1 | `cd server && npm test` | 06:01:21 | 166 | 2 | 0 | 15.4 s |
| Server, run 2 (counted) | `cd server && node --test --test-concurrency=1 test/*.test.js`, with `TEST_DATABASE_URL` set to `habit_253_test`, `DATABASE_URL` set to an unused address, and `server/.env` set aside for the run | 06:02:13 | 168 | 0 | 0 | 14.2 s |
| Browser, 375 px and 1280 px (counted) | `cd client && TEST_SERVER_PORT=33144 PLAYWRIGHT_OUTPUT_DIR=<worktree>/.playwright-out npx playwright test`, same two database variables | 06:02:34 | 148 | 0 | 12 | 1.5 min |

Totals match the CI and deploy runs of `v3.1` (server 168, browser 148 passed and 12 skipped).

**Why run 1 had two failures (test set-up, not the app).**
1. `client.test.js` (built client served from the checkout): the client was not built yet. CI builds it first; after `npm run build` it passed.
2. `auth.test.js` TC-44 / TC-45 (seed fails without passwords): the worktree's `server/.env` holds the two `SEED_*` variables, and Prisma Client loads `server/.env` for variables that are missing, so the seed run that should miss a password found it there and succeeded. CI has no `.env`. With `.env` set aside (run 2) the test passed. This only affects a machine whose `server/.env` has the seed passwords.

**The 12 skipped browser tests.** Each is skipped at one width only, by its own `test.skip` line, and runs at the other width.

| Project | Test | Reason in the `test.skip` line |
|---|---|---|
| 375px | `calendar.spec.js:73` TC-36 | TC-36 runs at 1280 px; the phone box is TC-111 |
| 375px | `calendar.spec.js:124` TC-178 (desktop) | The phone box is a pop-up; the month arrows are behind it |
| 375px | `calendar.spec.js:309` TC-116 (desktop) | desktop width |
| 375px | `calm-style.spec.js:160` TC-180 | TC-180 reads the desktop panel; the colours are the same at both widths |
| 375px | `day-colours.spec.js:249` ADR 0103 desktop panel | desktop width |
| 375px | `screen-rules.spec.js:80` TC-182 (600, 650, 700 px) | Sets its own widths; runs once (in the 1280px project) |
| 1280px | `calendar.spec.js:148` TC-111 | phone width |
| 1280px | `calendar.spec.js:282` TC-116 | phone width |
| 1280px | `calendar.spec.js:423` TC-47/TC-48 with TC-116 | phone width |
| 1280px | `calm-style.spec.js:82` TC-179 (phone) | TC-179 is the phone layout |
| 1280px | `calm-style.spec.js:147` TC-180 (phone) | the desktop part is the next test |
| 1280px | `calm-style.spec.js:215` TC-181 (phone) | TC-181 is the phone box |

## 3. Exploratory pass

**Charter.** On a local build of `v3.1` (production server `node src/index.js` serving the built client, port 33144, database `habit_253_test`), check the Participant and Manager journeys and the edge cases of #253: BR-03 range, BR-04 daily cap, A-4 target range, BR-05 duplicate active goal, BR-08 template in use, dates outside the goal, future dates, the Bangkok midnight boundary, the 401/403/404 role and ownership checks, logout and back navigation. Driven by Playwright and `fetch` scripts kept outside the repo.

**Walkthrough W01 to W16.** No `walkthrough-v3.1` document exists in `docs/` on `staging` or on any pushed branch, so those flows could not be run by their IDs. The Participant and Manager journeys were covered instead by QA-18 to QA-28.

**Clock.** QA-17 used the opt-in test clock `client/test/fake-now.mjs` (ADR 0108) on the server only; all other cases ran on the real clock (today 2026-12-12).

All cases ran on version `v3.1` (`1a49afc` app code, checkout `adc5cb8`), local build. API cases have their status and code in the Actual column; screen cases have a screenshot in `docs/final-delivery/img/`.

| ID | Case and steps | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| QA-01 | Signed out: `GET /api/auth/me`, `/api/templates`, `/api/goals`, `/api/calendar`, `/api/goals/1/entries`; `POST /api/templates`, `/api/goals`, `/api/auth/logout` | 401 `UNAUTHENTICATED` on all 8 | 401 `UNAUTHENTICATED` on all 8 | PASS | API |
| QA-02 | BR-03 on template create: valid 1 to 10; min = max; min > max; 3 decimal places; same name again | valid created; 400 `MIN_NOT_BELOW_MAX` twice; 400 for 3 dp; 409 for the name | 201; 400 `MIN_NOT_BELOW_MAX`; 400 `MIN_NOT_BELOW_MAX`; 400 `VALIDATION_ERROR`; 409 `TEMPLATE_NAME_EXISTS` | PASS | API |
| QA-03 | Wrong role: Participant creates, edits and retires a template; Manager lists and creates goals, reads the calendar, records an entry | 403 `FORBIDDEN` on all 7 | 403 `FORBIDDEN` on all 7 | PASS | API |
| QA-04 | A-4 on goal create (template 1 to 10): target 11, 1, 0, 10.001, 10 | 400 `TARGET_ABOVE_TEMPLATE_MAX`; 400 `TARGET_NOT_ABOVE_TEMPLATE_MIN`; 400; 400; created | as expected, target 10 gave 201 | PASS | API |
| QA-05 | BR-05: same Participant, second active goal on the same template; another Participant, first goal on it | 409 `ACTIVE_GOAL_EXISTS`; the other Participant's goal created | 409 `ACTIVE_GOAL_EXISTS`; 201 | PASS | API |
| QA-06 | BR-05 and BR-06: a goal that ended yesterday, then a new goal on the same template; an entry for today on the ended goal | ended goal does not block; entry refused | ended goal state `ENDED`; new goal 201; entry 400 `ENTRY_DATE_OUTSIDE_GOAL` | PASS | API |
| QA-07 | BR-03 on entries (range 1 to 10): 0.99, 1, 10.01, -1, 1.234, 10 | out of range refused, limits accepted, 3 dp refused | 400 `VALUE_OUT_OF_RANGE`; 201; 400 `VALUE_OUT_OF_RANGE`; 400 `VALUE_OUT_OF_RANGE`; 400 `VALIDATION_ERROR`; 201 | PASS | API |
| QA-08 | BR-04 today (max 10): 6, 3, 1.5, 1, 1 | 6 and 3 stored; 1.5 refused "Only 1 glasses left for today."; 1 stored (total 10, equal allowed); next 1 refused "Today is full (10 glasses)."; stored total 10 | exactly that; 409 `DAILY_TOTAL_ABOVE_MAX` for both refusals; stored total 10 | PASS | API |
| QA-09 | BR-04 on edit: day total 10, edit the 6 to 7, then to 5 | 409 `DAILY_TOTAL_ABOVE_MAX`; then 200 | 409 "Only 6 glasses left for today."; 200 | PASS | API |
| QA-10 | BR-01 goal dates: the day before the start, the start day, `2026-02-30` | 400 `ENTRY_DATE_OUTSIDE_GOAL`; created; 400 `VALIDATION_ERROR` | as expected | PASS | API |
| QA-11 | BR-01 future: tomorrow inside the goal; a date in 30 days, after the end | 400 `ENTRY_DATE_IN_FUTURE` for both (future is checked first, F-08 section 4) | 400 `ENTRY_DATE_IN_FUTURE` for both | PASS | API |
| QA-12 | BR-08: edit a used template; edit an unused one; retire the used one; retire again; edit the retired one; new goal on it; entry on the existing goal; Participant template list | 409 `TEMPLATE_IN_USE`; 200; 200; 409; 409; 409 `TEMPLATE_RETIRED`; entry stored; retired not listed | as expected | PASS | API |
| QA-13 | Ownership: `qa-part2` reads, changes and records on `qa-part1`'s goal and entry (goal, target, entries list, new entry, entry edit, entry delete, reminder, `qa-part1`'s entry under `qa-part2`'s goal); unknown id 2147483647; id `abc` | 404 on every call; `qa-part1`'s data unchanged | 404 `GOAL_NOT_FOUND` on 7, 404 `ENTRY_NOT_FOUND` on the cross-goal entry, 404 for the unknown and bad ids; entries unchanged | PASS | API |
| QA-14 | A write with `Origin: https://evil.example` | 403 `ORIGIN_NOT_ALLOWED` | 403 `ORIGIN_NOT_ALLOWED` | PASS | API |
| QA-15 | Logout: two sessions of `qa-part1`; log out one | 204; the old cookie gets 401; the other session still 200 | 204; 401; 200 | PASS | API |
| QA-16 | A-4 on target change (F-14): 11, 1, 8 | 400 `TARGET_ABOVE_TEMPLATE_MAX`; 400 `TARGET_NOT_ABOVE_TEMPLATE_MIN`; 200 | as expected | PASS | API |
| QA-17 | Bangkok midnight (BR-02), goal 2026-12-12 to 2026-12-15: server clock 23:59:00 Bangkok, then 00:00:30 Bangkok the next day; entry for 2026-12-13 and 2026-12-12 each time | 23:59: 12-13 refused as future, 12-12 stored, calendar today 12-12; 00:00:30: both stored, calendar today 12-13 | as expected | PASS | API |
| QA-18 | Manager signs in (desktop), New template with min = max, then valid Count 1 to 10, a Time template 0 to 120 and a third template | lands on `/templates`; form says "Minimum must be below maximum."; templates listed | as expected | PASS | `qa-v31-18.png` (desktop) |
| QA-19 | Participant signs in (phone), Goals, New goal with target 11, then 8; a second goal on the same template | lands on `/calendar`; "Daily target must not exceed the template maximum."; goal saved; "You already have an active goal for this template." | as expected | PASS | `qa-v31-19.png` (phone) |
| QA-20 | Calendar (phone): today, + Check in, One more three times, Done; then Other amount 8, Save; close; future days | bottom sheet; 3 saved; "Only 7 glasses left for today."; future days disabled; no sideways scroll | as expected (19 future days, all disabled) | PASS | `qa-v31-20.png` (phone) |
| QA-21 | Goals list and Details (phone): days met, change target 8 to 6, Details, browser Back, Forward | "0 of 3 days met"; target 6 saved; Details shows best streak; Back to `/goals`, Forward to Details | as expected | PASS | `qa-v31-21.png` (phone) |
| QA-22 | Participant opens `/templates`, `/templates/new`, `/templates/1/edit` | read-only list with no New, Edit or Retire; the two others say "This page is not available for your role." | as expected | PASS | `qa-v31-22.png` (phone) |
| QA-23 | Log out from `/goals`, browser Back, then type `/goals` | `/login`; Back shows no goal data; `/goals` goes to `/login` | Back stayed on `/login`, no goal data; `/goals` to `/login` | PASS | `qa-v31-23.png` (phone) |
| QA-24 | `qa-part2` (desktop) opens `/goals/<qa-part1 goal id>` | "Goal not found." and nothing of that goal | as expected | PASS | `qa-v31-24.png` (desktop) |
| QA-25 | Manager opens `/goals`, `/goals/new`, `/calendar` | "This page is not available for your role." on each | as expected | PASS | none (text check) |
| QA-26 | Manager (desktop): Edit the unused template (max 60); Edit the used one (max 12); Retire the used one | saved; "This template is used by a goal and cannot be edited."; Retire asks first, then the row shows Retired | as expected | PASS | `qa-v31-26.png` (desktop) |
| QA-27 | After the retire, Participant: New goal template list; check in 1 on the existing goal | retired template not offered; entry saved | options: the two active templates only; entry saved | PASS | none (text check) |
| QA-28 | 375 px: `/calendar`, `/goals`, `/goals/new`, goal Details; Manager `/templates`, `/templates/new` | no sideways scroll on each | none on all six | PASS | `qa-v31-28.png` (phone) |

**Count:** 28 run, 28 passed, 0 failed.

**Observations, not defects.** The A-4 message in the goal form does not say the maximum (QA-19); the template range is shown elsewhere and the message matches the contract. The local build label shows `build local-a`, because `vite.config.js` keeps 7 characters of `VITE_BUILD_SHA`; the deployed label is checked in section 4.

## 4. Live checks (read-only)

Run at 06:12 on <https://habit-tracker-rfi4eg2u4q-as.a.run.app> (the same Cloud Run service as <https://habit-tracker-643777156336.asia-southeast1.run.app>, which also answered `/api/ready` 200). projectnewy's after-deploy data check is recorded in the [v3.1 record](v3.1-release.md), section 5 (data identical before and after). No sign-in, no data created or changed, only `GET` requests.

| ID | Check | Result | Evidence |
|---|---|---|---|
| LV-01 | Build label | the login page shows `build 1a49afc`; the served bundle contains `1a49afc` | `qa-v31-29.png` (phone) |
| LV-02 | `/api/health` | 200 `{"status":"ok"}`, `Cache-Control: no-store` | curl |
| LV-03 | `/api/ready` | 200 `{"status":"ready"}` | curl |
| LV-04 | Anonymous `GET` of `/api/auth/me`, `/api/templates`, `/api/goals`, `/api/calendar?month=2026-12`, `/api/goals/1`, `/api/goals/1/entries` | 401 `UNAUTHENTICATED` on all 6 | curl |
| LV-05 | Anonymous visit to `/goals` | sent to `/login` | `qa-v31-29.png` |

The wrong-role (403) and ownership (404) calls need a signed-in session, so they were not run on the live app; they are covered by the local run (QA-03, QA-13, QA-22, QA-24, QA-25) and by J-6 and R-10 of the v3.1 post-deployment checks.

## 5. Defects

None found. No `fix/` Issue is needed from this pass. The two failures of server run 1 are set-up issues of the local machine (section 2), not defects of `v3.1`.

## 6. Run by

Run by the team with AI agents (phittayanan). Claude Code (Claude Opus 5.5) wrote and ran the scripts and this record; phittayanan read this record on 2026-12-12 and compared each of the ten screenshots with its exploratory case: each one matches its case, and no change was asked. The suites and the 28 cases were not re-run by a person.

## 7. Not checked

- The walkthrough flows by their IDs W01 to W16: no walkthrough document exists.
- Keyboard-only use and screen readers; the reminder screen (only its ownership 404 was checked, QA-13); the Time kind check-in in the screens (the Time template was created, QA-18, but no time entry was made through the bar).
- Browsers other than Chromium; a real phone (375 px was emulated).
- Concurrent requests (two saves at once on the same day total).
- On the live app: anything that needs a sign-in, including the wrong-role and ownership calls.

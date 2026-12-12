# Part D. Final QA and Product Definition of Done {#part-d}

<!-- FD §1 (20 points), §3.4, §4.1 Part D, §4.2 "Tests and history" and "Reproduction and safe access". -->

On the submitted release `v3.1` (`1a49afc`): server tests 168 of 168 and browser tests 148 passed, 12 skipped; the four independent UAT cases passed; no defect Issue and no blocker is open. Definition of Done: 6 of 8 items met and 2 met in part (D.10, page {{page:d-10}}).

## D.1 Final build and test run {#d-1}

On the `v3.1` commit `1a49afc` the build passed, the server suite ran 168 tests (168 passed, 0 failed, 0 skipped) and the browser suite ran 160 tests (148 passed, 12 skipped, 0 failed). Each of the 12 skipped is a test that belongs to the other screen width and runs there (table below); no test is disabled. Source: the job `test / test-and-docker` of the [deploy run 48866541635](https://github.com/phittayanan/habit-tracker/actions/runs/48866541635), which repeats the CI steps before it deploys.

| Step | Command | Folder | Result in the run |
|---|---|---|---|
| Deploy-script checks (offline) | `bash -n` on the three deploy scripts, the two stub tests, `python3 -m unittest discover -s deploy/tests` | repository root | success |
| Client build | `npm ci`, `npm run build` | `client/` | success |
| Server suite | `npx prisma migrate deploy` on the test database, then `npm test` | `server/` | **168 tests, 168 passed, 0 failed, 0 skipped** |
| Browser suite | `npm test` (Playwright, Chromium, 375 px and 1280 px) | `client/` | **148 passed, 12 skipped** in 2.2 min |
| Production image | `docker build -t habit-tracker:ci .` | repository root | success |

```
server   ℹ tests 168   ℹ pass 168   ℹ fail 0   ℹ skipped 0
browser  12 skipped
         148 passed (2.2m)
```

The browser suite also ran on the machine of projectnewy on the head of PR #248, `bea0ed8`, whose `client/` is the same as in `v3.1`: 148 passed, 12 skipped (as written in the review of #248). The server suite ran again on Windows in CI (D.2, page {{page:d-2}}).

**The 12 skipped tests.** Every browser test runs at two widths; 12 tests are written for one width, and each has a `test.skip(...)` for the other (12 conditions in 4 files of `client/test/`). The same test runs at its own width and passes there. No server test is skipped, and no test uses `.only`.

| Skipped at | Test | Reason in the test file | Runs at |
|---|---|---|---|
| 375 px | TC-36 calendar first after login | the phone box is TC-111 | 1280 px |
| 375 px | TC-178 (desktop) panel does not keep another month's day | the phone box is a pop-up, the arrows are behind it | 1280 px |
| 375 px | TC-116 (desktop) choosing another day with an unsaved amount | desktop width | 1280 px |
| 375 px | TC-180 goal card ring, contrast, day shades | reads the desktop panel; colours are the same at both widths | 1280 px |
| 375 px | ADR 0103 panel stays with the List | desktop width | 1280 px |
| 375 px | TC-182 (600, 650, 700 px) whole words | sets its own widths, runs once | 1280 px |
| 1280 px | TC-111 future day cannot be opened | phone width | 375 px |
| 1280 px | TC-116 closing with an unsaved amount asks first | phone width | 375 px |
| 1280 px | TC-47/TC-48 with TC-116, by keyboard | phone width | 375 px |
| 1280 px | TC-179 (phone) bottom menu and sheet | the phone layout | 375 px |
| 1280 px | TC-180 (phone) focus outlines | the desktop part is another test | 375 px |
| 1280 px | TC-181 (phone) day box slides up | the phone box | 375 px |

## D.2 CI output for the final commit {#d-2}

Three CI runs passed on the release: the two PR workflows on the release candidate `1151a6b` and the deploy run on the merge commit `1a49afc`; no job failed, and each test job counts 168 server tests passed, 0 failed, 0 skipped. Source: GitHub Actions, read on 2026-12-12. The workflow files are `.github/workflows/ci-docker.yml` (`CI & Docker Build`), `ci-windows.yml` (`Server tests (Windows)`) and `deploy.yml`.

| Workflow, trigger and run | Commit | Job | Result | Duration | Counts |
|---|---|---|---|---|---|
| `CI & Docker Build`, pull request #241, run [48863474825](https://github.com/phittayanan/habit-tracker/actions/runs/48863474825) | `1151a6b` | `test-and-docker` | success | 4 min 13 s | server 168 passed, 0 failed, 0 skipped; browser 148 passed, 12 skipped |
| `Server tests (Windows)`, pull request #241, run [48863474830](https://github.com/phittayanan/habit-tracker/actions/runs/48863474830) | `1151a6b` | `server-tests-windows` | success | 4 min 15 s | server 168 passed, 0 failed, 0 skipped |
| `Deploy`, push to `main`, run [48866541635](https://github.com/phittayanan/habit-tracker/actions/runs/48866541635) | `1a49afc` | `test / test-and-docker` | success | 4 min 15 s | server 168 passed, 0 failed, 0 skipped; browser 148 passed, 12 skipped |
| same run | | `deploy` | success | 2 min 5 s | smoke test passed (D.4 page {{page:d-4}}, D.7 page {{page:d-7}}) |

`test-and-docker` is a required check of the `main` rule and `server-tests-windows` of the `staging` rule. The release candidate has the same tree (`b71b6c4`) as the commit that was merged. An earlier run on a previous head of the same PR, `ca7ccb4`, is not listed.

## D.3 Two test excerpts {#d-3}

One domain rule and one access restriction passed on the `v3.1` commit `1a49afc`, where the server suite ran 168 tests with 168 passed, 0 failed and 0 skipped ([deploy run 48866541635](https://github.com/phittayanan/habit-tracker/actions/runs/48866541635)). Both test files are the same at `v3.0` and `v3.1`. The excerpts are word for word, with their line ranges.

**Domain rule: current and best streak (F-16, BR-13).** Source: `server/test/streak-rules.test.js` lines 10 to 24, TC-41. The test sets the zone to UTC and calls `computeStreaks` with a goal of 30 per day.

```js
const goal = { startDate: '2026-11-01', endDate: '2026-11-30', dailyTarget: 30 };
const today = '2026-11-10';
const met = ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-05', '2026-11-06', '2026-11-08', '2026-11-09'];
const entries = [...met.map(entryDate => ({ entryDate, value: 30 })), { entryDate: '2026-11-04', value: 29.99 }];

test('TC-41: current and best streak with today not met, below target and met; a miss yesterday', () => {
  // (a) nothing today: today does not end the run, so current is the run ending yesterday (11-08, 11-09).
  assert.deepEqual(computeStreaks(goal, entries, today), { current: 2, best: 3 });
  // (b) 29 today is below the target: the same as nothing today.
  assert.deepEqual(computeStreaks(goal, [...entries, { entryDate: today, value: 29 }], today), { current: 2, best: 3 });
  // (c) 30 today meets the target, so today is counted: 11-08, 11-09, 11-10.
  assert.deepEqual(computeStreaks(goal, [...entries, { entryDate: today, value: 30 }], today), { current: 3, best: 3 });
  // (d) yesterday missed: the run ending yesterday is empty. Best is still 11-01 to 11-03 (AC-16.2: not the latest run).
  assert.deepEqual(computeStreaks(goal, entries.filter(entry => entry.entryDate !== '2026-11-09'), today), { current: 0, best: 3 });
});
```

```
✔ TC-41: current and best streak with today not met, below target and met; a miss yesterday (1.146073ms)
```

**Access restriction: goals and entries belong to Participants (F-10, BR-10).** Source: `server/test/privacy.test.js` lines 53 to 65, TC-34. The setup (`beforeEach`) creates two Participants and one Manager, a goal for each Participant, and one entry of Participant A. The test calls 4 of the 10 routes of the goal and entry endpoints (6 in `goals.js`, 4 in `entries.js`); TC-08 checks the other 6 for the same 401 and 403 answers.

```js
test('TC-34: Manager 403 and anonymous 401 on every goal and entry endpoint, nothing stored', async () => {
  const before = await snapshot();
  const calls = [['get', '/api/goals', undefined], ['post', '/api/goals', { templateId: other.id, dailyTarget: 5, startDate: day(0), endDate: day(10) }],
    ['get', `/api/goals/${ga.id}/entries`, undefined], ['post', `/api/goals/${ga.id}/entries`, { entryDate: day(0), value: 5 }]];
  for (const [method, path, body] of calls) {
    const anon = await request(app)[method](path).send(body);
    assert.equal(anon.status, 401, `${method} ${path}`); assert.equal(anon.body.error.code, 'UNAUTHENTICATED');
    const mgr = await request(app)[method](path).set('Cookie', cookies.manager).send(body);
    assert.equal(mgr.status, 403, `${method} ${path}`); assert.equal(mgr.body.error.code, 'FORBIDDEN');
    assert.equal(JSON.stringify(mgr.body).includes(String(a.username)), false);
  }
  assert.equal(await snapshot(), before);
});
```

```
✔ TC-34: Manager 403 and anonymous 401 on every goal and entry endpoint, nothing stored (34.856764ms)
```

## D.4 Integration and system checks {#d-4}

The integrated `v3.1` product was checked by the checks below, all passed: the Docker image builds, the browser suite drives the real server against a real database, a fresh clone starts with Docker Compose in 40 s, and the deployed service passed the smoke test and 15 signed-in checks. Source: [deploy run 48866541635](https://github.com/phittayanan/habit-tracker/actions/runs/48866541635), the [v3.1 record](https://github.com/phittayanan/habit-tracker/blob/staging/docs/final-delivery/v3.1-release.md) sections 3, 4 and 6.

| Level | Check | What it proves | Result | Where |
|---|---|---|---|---|
| Docker build | `docker build -t habit-tracker:ci .` | the production Dockerfile still builds | success | D.1, page {{page:d-1}} |
| Browser tests on a running app | Playwright starts `node test/serve.js` (the real server and a test database, port 33132) and drives it in Chromium at 375 and 1280 px | the screens, routes, API and database work together | 148 passed, 12 skipped | D.1, page {{page:d-1}} |
| Clean clone (TC-50, NFR-07) | `git clone --branch v3.1`, then `docker compose up` with generated seed passwords | a new machine reaches a working sign-in; `migrate` exits 0 | **40 s** to sign-in; health and ready 200; three accounts sign in | v3.1 record section 6 |
| Smoke test after deploy | `python3 deploy/smoke_test.py SERVICE_URL COMMIT_SHA`, no sign-in, each check retried up to 5 times | `/api/health` is ok, `/api/ready` proves the database answers, `/` carries the build label of the commit | `PASS /api/health`, `PASS /api/ready`, `PASS /` | deploy run, step `Smoke test public URL` |
| Signed-in checks on the deployed app | 15 checks by script, projectnewy typing every password | journeys, streaks, refusals, privacy, phone width, sign-out | 15 passed | D.7, page {{page:d-7}} |
| Team regression and exploratory pass on a local `v3.1` build (team with AI agents) | server and browser suites from the code of the tag, then 28 scripted cases on the production server with its own test database | the release passes its tests away from CI, and business rules, role and ownership checks hold end to end | server 168 passed; browser 148 passed, 12 skipped; 28 of 28 cases passed | [team QA record](https://github.com/phittayanan/habit-tracker/blob/staging/docs/final-delivery/qa-v3.1.md), sections 2 and 3 |

**Every required test stays enabled.** No test is skipped on the server (0 of 168) and none uses `.only`. The 12 skipped browser tests are width conditions, each run at the other width; they are listed one by one in D.1, page {{page:d-1}}.

## D.5 Independent UAT and re-tests {#d-5}

The four Lab 6 UAT cases were run again on the deployed `v3.1` (build label `1a49afc` on the login page) on 2026-12-12, about 13:20 to 13:38 Asia/Bangkok, by a tester from another group who does not develop this product: **Asamaporn Chayanuntasakul** (group EN-012_P8, project "Habit & Activity Tracking"), on macOS. The test data carries the prefix `UAT-v31-tn`. All four passed and no defect was reported. 20 screenshots and a copy of the text of the result file (not the original file) are attached to [Issue #234](https://github.com/phittayanan/habit-tracker/issues/234).

| Case | What it checks | What the tester saw (short) | Result |
|---|---|---|---|
| UAT-01 | Normal journey | goal of 8 glasses; entries 8, 6 and 10 give 1, 1 and 2 of 3 days met and streaks 0, 0 and 1 day; the same after a reload; Back after Log out stays on the login page | PASS |
| UAT-02 | Business rules and limits | refusals show the expected messages, for example "Only 4 glasses left for today." (BR-04); an ended goal has no target change and no streak | PASS |
| UAT-03 | Forbidden role and ownership | another Participant's goal answers 404 like an unknown one; an extra `participantId` is ignored; wrong role gets 403 or the role page; signed out gets 401 | PASS |
| UAT-04 | State, history and persistence | an unused template is edited; a used one refuses a change; an ended goal shows 2 of 5; a goal on its end day is Active; the same after reload and a new login | PASS |

**How it was run, and its limits.** As the tester declares: an AI agent (Claude Code) drove the browser, ran the steps and the console checks and drafted the result file; the tester typed every password and judged PASS or FAIL. One browser tab was used instead of a private window, steps were grouped by account, and from UAT-02 on the form fields were filled by a page script. One entry was first saved on the wrong date by the agent's date input; the agent deleted its own entry and redid the step. The name, team and signature fields of the result file were left blank; the tester gave the name, the permission to be named and the confirmation of the judgement afterwards, by message to projectnewy.

**Journeys affected by later changes** (re-tested by the automated tests and the team's checks on the deployed app, not by the independent tester):

| Change | Re-test on `v3.1` | Result |
|---|---|---|
| #225: a refused-entry message is cleared when the value changes | TC-177 in [run 48866541635](https://github.com/phittayanan/habit-tracker/actions/runs/48866541635); deployed check OBS-1 | passed |
| #226: the side panel and a day of another month | TC-178; deployed check UX-09 | passed |
| #233: the calm visual style | TC-179 to TC-181; deployed check M-375 | passed |
| #247: template list words, one-line Retire, button roles | TC-182 to TC-184 | passed |

The team also ran 28 cases (QA-01 to QA-28) on a local `v3.1` build, all passed; this is team QA with AI agents, not independent acceptance ([team QA record](https://github.com/phittayanan/habit-tracker/blob/staging/docs/final-delivery/qa-v3.1.md)).

## D.6 Defect register {#d-6}

Twelve defects found in the product or its tests are fixed and released; no defect Issue is open. Three older items of the Deliverable 2 register (CR-16, CR-17 and CR-18) have no Issue and are listed below the table with their state. Read on 2026-12-12 from GitHub Issues and the Lab 6 records. The UAT re-run of D.5 reported no defect, so it adds no row. Severity is shown only where it was recorded at triage; "test" in the first column marks a defect in a test, not in the product.

| ID | Severity | Affected behaviour | Status | Fix (PR) | Fix version | Re-test (version, result) |
|---|---|---|---|---|---|---|
| [#62](https://github.com/phittayanan/habit-tracker/issues/62) (test) | not recorded | TC-47 and TC-48 (goals keyboard test) failed on Windows (NFR-05, NFR-06) | Fixed | [PR #72](https://github.com/phittayanan/habit-tracker/pull/72) | `v1.1` | TC-47 and TC-48 in the `v3.1` browser run, passed |
| [#74](https://github.com/phittayanan/habit-tracker/issues/74) | not recorded | Goal daily target could be below the template minimum (F-07) | Fixed | [PR #95](https://github.com/phittayanan/habit-tracker/pull/95) | `v1.3` | TC-78 in the `v3.1` server run, passed |
| [#79](https://github.com/phittayanan/habit-tracker/issues/79) | not recorded | Each deploy overwrote edited demo templates (seed) | Fixed | [PR #92](https://github.com/phittayanan/habit-tracker/pull/92) | `v1.3` | TC-76 in the `v3.1` server run, passed |
| [#126](https://github.com/phittayanan/habit-tracker/issues/126) | minor | NUL character in the login username returned 500 (F-01) | Fixed in [#128](https://github.com/phittayanan/habit-tracker/issues/128) | [PR #129](https://github.com/phittayanan/habit-tracker/pull/129) | `v1.4` | partner tester on `v1.4`, PASS (2026-11-26) |
| [#127](https://github.com/phittayanan/habit-tracker/issues/127) | minor | NUL character in a template name or unit returned 500 (F-03, F-04) | Fixed in [#131](https://github.com/phittayanan/habit-tracker/issues/131) | [PR #132](https://github.com/phittayanan/habit-tracker/pull/132) | `v1.4` | partner tester on `v1.4`, PASS (2026-11-26) |
| [#192](https://github.com/phittayanan/habit-tracker/issues/192) (test) | not recorded | TC-07 could log in before the logout finished | Fixed | [PR #193](https://github.com/phittayanan/habit-tracker/pull/193) | `v2.1` | TC-07 in the `v3.1` browser run, passed |
| [#211](https://github.com/phittayanan/habit-tracker/issues/211) (test) | not recorded | TC-36 failed on days 2 to 5 of a month | Fixed | [PR #212](https://github.com/phittayanan/habit-tracker/pull/212) | `v3.0` | TC-36 in the `v3.1` browser run, passed |
| [#213](https://github.com/phittayanan/habit-tracker/issues/213) (test) | not recorded | TC-150 failed on the 2nd of a month | Fixed | [PR #214](https://github.com/phittayanan/habit-tracker/pull/214) | `v3.0` | TC-150 in the `v3.1` browser run, passed |
| [#225](https://github.com/phittayanan/habit-tracker/issues/225) (OBS-1, UX-04) | not recorded | A refused-entry message stayed after the value was fixed (F-11, F-13) | Fixed | [PR #227](https://github.com/phittayanan/habit-tracker/pull/227) | `v3.0` | TC-177 in the `v3.1` browser run, passed; deployed check J-4 on `v3.0` passed |
| [#226](https://github.com/phittayanan/habit-tracker/issues/226) (UX-09) | not recorded | The side panel kept a day of another month (F-11) | Fixed | [PR #228](https://github.com/phittayanan/habit-tracker/pull/228) | `v3.0` | TC-178 in the `v3.1` browser run, passed; deployed check UX-09 on `v3.0` passed |
| [#242](https://github.com/phittayanan/habit-tracker/issues/242) (test) | not recorded | TC-158 and TC-159 (goal change) failed when a run crossed 00:00 Asia/Bangkok, because the fixture dates were set before midnight | Fixed | [PR #243](https://github.com/phittayanan/habit-tracker/pull/243) | `v3.1` | seen once in [run 48830645866](https://github.com/phittayanan/habit-tracker/actions/runs/48830645866) (the second attempt passed); after the fix both tests pass with the clock set to 16:59:58Z and 16:59:45Z ([PR #243](https://github.com/phittayanan/habit-tracker/pull/243)) |
| [#247](https://github.com/phittayanan/habit-tracker/issues/247) | not recorded | Template table broke words on a phone, "Retire" wrapped on a desktop, and Cancel looked like the main button (F-03, F-04, UI) | Fixed | [PR #248](https://github.com/phittayanan/habit-tracker/pull/248) | `v3.1` | TC-182 to TC-184 passed in the `v3.1` run 48866541635 |

**Items without an Issue (Deliverable 2 register, `docs/deliverable-2/part-a-continuity.md`):** CR-16, a login timeout at 375 px seen once in each of two early CI runs: open, cause not known, both runs passed on the next try. CR-17, TC-44 and TC-45 fail when the seed passwords are in `server/.env`, which is where the README tells you to put them (with the passwords in the shell instead, the suite passed in Deliverable 1, and CI does it that way): no fix; reproduced on `v3.1` in the team QA ([team QA record](https://github.com/phittayanan/habit-tracker/blob/staging/docs/final-delivery/qa-v3.1.md), section 2), where all 168 server tests passed with `.env` set aside. CR-18, TC-47 and TC-48 failed in 3 of 10 runs on macOS: not investigated; whether the fix of #62 covers it is not known. The `v3.1` CI run passed every server and browser test, but CI does not set up the three conditions, so it does not close them.

No blocker is open. Usability points that are not requirement failures are listed with the known limitations in D.11. Findings that this team reported about the partner's product are not defects of this product and are not listed. The deployed check for OBS-1 passed on `v3.1` (D.7, page {{page:d-7}}); at `v3.0` the script had stopped on a wrong expectation of its own ([v3.0 record](https://github.com/phittayanan/habit-tracker/blob/staging/docs/final-delivery/v3.0-release.md), section 4).

## D.7 Deployment through the pipeline {#d-7}

`deploy.yml` deployed `v3.1` by itself after the release PR #241 was merged into `main`: tests, image, migration job, new revision and smoke test all succeeded in 6 min 30 s, with no rollback, and the 15 checks on the deployed app passed. Source: [deploy run 48866541635](https://github.com/phittayanan/habit-tracker/actions/runs/48866541635) and the [v3.1 record](https://github.com/phittayanan/habit-tracker/blob/staging/docs/final-delivery/v3.1-release.md) sections 3 and 4. Times are Asia/Bangkok, 2026-12-12.

| Item | Value |
|---|---|
| Trigger | merge of [PR #241](https://github.com/phittayanan/habit-tracker/pull/241) into `main` by projectnewy at 03:13:34 (release owner phittayanan) |
| Commit and tag | `1a49afc9808e94eac36d91a4d0fd54db2bde09fa`; annotated tag `v3.1` pushed after the checks |
| Jobs | `test / test-and-docker` success (D.1), then `deploy` success (03:18 to 03:20) |
| Rollback flag | `false` |
| Migration job | execution `habit-tracker-migrate-g6mbl` completed successfully (no new migration in this release) |
| Image | `sha256:d6e967efb654142215ac75174bf2c4af7972f848bfc4e35919f565a05ec29586` |
| Revision | `habit-tracker-00012-94q`, 100% (before: `habit-tracker-00011-7wz`, `v3.0`) |
| Smoke test | passed: health, readiness, build label `1a49afc` |
| Database backup before | on-demand `before-v3.1-release`, 00:46:16, taken by projectnewy |

**Post-deployment checks** on <https://habit-tracker-643777156336.asia-southeast1.run.app> (`build 1a49afc`), about 03:39, synthetic data. projectnewy typed every password; the script drove the browser. All 15 passed.

| Group | Checks | Result |
|---|---|---|
| Main journey | J-1 template created, J-2 goal created, J-3 entry recorded with the day total, J-4 out-of-range, future and over-maximum entries refused, J-5 data still there after a new sign-in | Pass |
| Roles and privacy | R-10 Manager refused on goals (403), J-6 `participant2` cannot read the other goal, J-7 signed out: pages and API need a new sign-in | Pass |
| Streaks (F-16) | F16-1 streak 0 before the day is met, F16-2 streak 1 after, F16-3 details read-only and kept after a reload, F16-4 calendar shows the streak | Pass |
| Fixes of this release | OBS-1 refusal message goes on a change, UX-09 panel says "Choose a day." in another month | Pass |
| Phone | M-375 calendar and goals, no horizontal scroll at 375 px | Pass |

At `v3.0` three of these (J-3, F16-2, OBS-1) stopped on wrong expectations in the script, not in the app ([v3.0 record](https://github.com/phittayanan/habit-tracker/blob/staging/docs/final-delivery/v3.0-release.md) section 4); the script was corrected and all 15 ran again on `v3.1`. Not checked on the deployed app: keyboard-only use, the reminder (checked on `v2.1`), and the Manager's template list of Issue #247 (checked in CI and in a screen review).

## D.8 Durable data after restart or redeploy {#d-8}

All saved data was still there after the `v3.1` deployment: the templates, goals and entries of the three accounts were read before and after the deploy and the two saved files are identical. Source: the [v3.1 record](https://github.com/phittayanan/habit-tracker/blob/staging/docs/final-delivery/v3.1-release.md) section 5; PNG captures and the two JSON files are kept outside Git by projectnewy.

| Account | Before: 00:58, `build 08c283f` (`v3.0`) | After: 03:38, `build 1a49afc` (`v3.1`) | Compared |
|---|---|---|---|
| `manager1` | 13 templates | 13 templates | identical |
| `participant1` | 12 templates, 8 goals, 20 entries | 12 templates, 8 goals, 20 entries | identical |
| `participant2` | 12 templates, 4 goals, 6 entries | 12 templates, 4 goals, 6 entries | identical |

**What the deploy did in between:** the deploy run built a new image, ran the migration job (no new migration) and started revision `habit-tracker-00012-94q` in place of `habit-tracker-00011-7wz` (D.7, page {{page:d-7}}). The data is stored in the database `habit_tracker` of the Cloud SQL instance `habit-tracker-pg`, not in the container, and an on-demand backup (`before-v3.1-release`) was taken at 00:46:16.

**Method.** The same script signed in as each account (projectnewy typed the passwords) and read the templates, the goals and each goal's entries through the API, and took a screenshot of the page. It reads every goal of the account and the entries the API returns for each goal. Test data created later by the post-deployment checks (D.7, page {{page:d-7}}) is not in these files.

**Not covered:** a restart of the database itself, and a restore from the backup. The server suite has a test that restarts the real server process (TC-20, `server/test/goal.test.js`).

## D.9 Reproducible setup summary {#d-9}

A fresh clone of `v3.1` ran with Docker Compose and accepted a sign-in after 40 seconds on Windows 11 with Docker 29.8.1, with generated seed passwords (TC-50, 2026-12-12; script-run, base images possibly already present; the same run on `v3.0` took 48 seconds). All data is synthetic, and no real password or secret is in this PDF or in Git.

| Item | Value |
|---|---|
| Stack | React and Vite client; Node.js, Express and Prisma server; PostgreSQL 16 |
| Prerequisite, Docker way | Docker running; ports 3000 and 5173 free |
| Prerequisite, native way | Node.js 22.16 or newer (the images use Node.js 24), npm, a local PostgreSQL 16 with two databases |
| Safe test accounts | `manager1`, `participant1`, `participant2`, created by the seed with passwords that you choose locally |

| Variable (`server/.env`) | Example value | Use |
|---|---|---|
| `DATABASE_URL` | `postgresql://YOUR_LOCAL_ROLE@localhost:5432/habit_tracker` | application database |
| `TEST_DATABASE_URL` | `postgresql://YOUR_LOCAL_ROLE@localhost:5432/habit_tracker_test` | tests only; a separate disposable database |
| `PORT` | `3000` | server port |
| `NODE_ENV` | `development` | `production` makes the session cookie Secure |
| `SEED_MANAGER_PASSWORD` | `<set-a-private-manager-password>` | password of `manager1` |
| `SEED_PARTICIPANT_PASSWORD` | `<set-a-private-participant-password>` | password of both Participants |
| `SEED_DEMO_DATA` | `true` (optional) | adds three synthetic templates |

**Docker Compose** (from the repository root; database migration and seed run in the `migrate` service):

```sh
cp server/.env.example server/.env      # then set the two SEED_* passwords
docker compose up --build -d
docker compose ps -a                    # migrate must show Exited (0)
curl --fail http://localhost:3000/api/health
curl --fail http://localhost:3000/api/ready
```

Open `http://localhost:5173` (nginx) or `http://localhost:3000`. `docker compose down` stops the stack and keeps the data.

The `v3.1` release (tag on `1a49afc`) changed no setup file since `v3.0`: nothing in `server/prisma`, `deploy/`, the workflows, the Dockerfiles, `docker-compose.yml`, `.env.example` or a `package.json` differs, and the README differs in one line (the release number). TC-50 was run on `v3.1` itself (40 s) and, before, on `v3.0` (48 s); the `v3.1` run is in the [v3.1 record](https://github.com/phittayanan/habit-tracker/blob/staging/docs/final-delivery/v3.1-release.md), section 6.

**Native build, run and test**:

| Step | Command | Folder |
|---|---|---|
| Install | `npm ci` | `client/`, then `server/` |
| Build | `npm run build` | `client/`, then `server/` |
| Generate, migrate, seed | `npm run prisma:generate`, `npm run prisma:migrate`, `npm run prisma:seed` | `server/` |
| Run | `npm start` | `server/` |
| Migrate the test database | `DATABASE_URL=<URL of the test database> npm run prisma:migrate` | `server/` |
| Server tests | `npm test` (needs `TEST_DATABASE_URL`, a migrated test database and the built client) | `server/` |
| Browser tests | `npx playwright install chromium`, then `TEST_DATABASE_URL=<URL of the test database> npm test` (the client does not read `.env`) | `client/`, after the server tests |

**One known trap (CR-17, D.6).** The README puts the seed passwords in `server/.env`. With them there, TC-44 and TC-45 of the server suite failed in Deliverable 1 and again on `v3.1` in the team QA, because Prisma Client loads `server/.env` for missing variables; CI passes because it exports the passwords in the shell for the seed step and has no `.env` file. If those two tests fail on your machine, this is the cause: move the two `SEED_*` lines out of `server/.env` for the test run.

**Deployment**: a release PR from `staging` into `main`, approved by the other student, starts `.github/workflows/deploy.yml` when it is merged: it runs the CI job again, builds and pushes the image, runs the migration job, updates the Cloud Run service and runs a smoke test. The commit is tagged only after the run and the running revision are checked. Rollback is the same workflow run by hand with an earlier image tag; it does not undo a migration. Source: `README.md`, `server/.env.example`, `docker-compose.yml`, `docs/labs/lab-05/deployment.md` sections 3, 6 and 7, [v3.0 record](https://github.com/phittayanan/habit-tracker/blob/staging/docs/final-delivery/v3.0-release.md) section 5.

## D.10 Product Definition of Done review {#d-10}

Six of the eight Definition of Done items are met on `v3.1`; two are met in part (item 2: the coverage check TC-51; item 8: the human-check cells of the AI-use files). The items restate the Product Definition of Done of Sprint 1 (`docs/sprints/sprint-1/README.md`, "Product Definition of Done") and add independent acceptance and deployment, as FD §3.4 asks. Each row names the page of its evidence.

| # | DoD item | Verdict | Evidence |
|---|---|---|---|
| 1 | The required behaviour is implemented on `main` | **Met** | `v3.1` is `main` at `1a49afc`; the features F-01 to F-17 are in the completion table, A.1, page {{page:a-1}}; approved changes and work not complete, C.3, page {{page:c-3}}; 15 checks on the deployed app, D.7, page {{page:d-7}} |
| 2 | The planned verification was executed | **Met in part**: the automated tests are met; TC-51 (NFR-08 coverage) was last run on `v2.1` and `docs/traceability.md` still marks it Open, its run on `v3.1` is to be recorded by PR #246 (not merged when this was written); the independent UAT is item 5 and passed | server 168 of 168 and browser 148 passed, 12 skipped, on the final commit, D.1, page {{page:d-1}}; CI runs, D.2, page {{page:d-2}}; results matrix, C.1, page {{page:c-1}} |
| 3 | The tests are meaningful and pass | **Met** | no failed test and no required test disabled; the 12 skipped are width conditions that run at the other width, D.1; two test excerpts, D.3, page {{page:d-3}}; red before green, B.4, page {{page:b-4}} |
| 4 | Review and integration are complete | **Met** | each change has its Issue, branch and a PR reviewed by the other student; the release PR #241 was approved by projectnewy on `ca7ccb4` and again on the final head `1151a6b`, and `main` is tagged `v3.1`; release and history table, B.1, page {{page:b-1}}; Issue and PR chains, B.2 and B.5, pages {{page:b-2}} and {{page:b-5}} |
| 5 | Independent acceptance | **Met** | UAT-01 to UAT-04 passed on `v3.1`, run by a tester of another group with an AI agent driving the browser; D.5, page {{page:d-5}}, with its limits |
| 6 | Deployment through the pipeline and durable data | **Met** | `deploy.yml` run, revision and 15 checks, D.7, page {{page:d-7}}; data identical before and after the deploy, D.8, page {{page:d-8}} |
| 7 | Setup, configuration and documents are current | **Met** | clean clone in 40 s, D.9, page {{page:d-9}} and D.4, page {{page:d-4}}; no secret in Git; final documents, C.4, page {{page:c-4}} |
| 8 | Incomplete work and AI use are declared | **Met in part**: the lists are declared; the human-check cells of the last AI-use files are still open | limitations, debt, open defects and blockers, D.11, page {{page:d-11}}; AI-use declaration, B.7, page {{page:b-7}} |

Two things behind the verdicts: item 8 is met in full once the "Human check" column of the per-Issue AI-use files (`docs/ai-use/`) for the last days of work is filled in by the students; and the independent run behind item 5 was driven by an AI agent (D.5, page {{page:d-5}}).

## D.11 Known defects, limitations, technical debt and blockers {#d-11}

No defect Issue and no blocker is open on `v3.1`. This is the one list of limitations, technical debt, open defects and blockers of this PDF; other parts refer here. Sources: D.6, the usability check in [#27](https://github.com/phittayanan/habit-tracker/issues/27), `docs/deliverable-2/readiness-and-plan.md` (open items), the [v3.1 record](https://github.com/phittayanan/habit-tracker/blob/staging/docs/final-delivery/v3.1-release.md) section 8.

**Known limitations** (the product works; these are what it does not do or does less well)

| Limitation | Impact | Next action |
|---|---|---|
| Errors on the goal and template forms do not name the field (UX-01, UX-03); a negative range shows as `-5––1` (UX-02) | a person may need a second look to find the wrong field | fix after the final delivery |
| First use and the streak rules are not explained (UX-05, UX-12); goal details, the check-in panel, date formats, template columns, success messages and the month arrows can be clearer (UX-06, UX-07, UX-10, UX-11, UX-13, UX-14) | slower for a new user; no task is blocked ("None blocks a task" in the check of #27) | fix after the final delivery |
| Today shows red until the goal is met (UX-08; ADR 0070) | by design, can look like a failure | decide after the final delivery |
| No dark mode ([ADR 0112](https://github.com/phittayanan/habit-tracker/blob/staging/docs/adr/0112-calm-visual-style.md)) | none for the requirements | not planned |
| The behaviour changes of the UI proposal are not built: a today summary card, quick check-in buttons, a goals page of cards | none for the requirements | separate Issue after the final delivery, if wanted |
| On a phone the Manager's template list is a card per template without Kind, Unit and Range labels; its table roles were checked in Chromium only ([ADR 0113](https://github.com/phittayanan/habit-tracker/blob/staging/docs/adr/0113-button-roles-and-whole-words.md)) | a screen reader in another browser may read it differently | check with another browser and a screen reader |
| The independent UAT was one tester, on one machine, with an AI agent driving the browser; no private window was used | it shows that the four journeys work, not how easy a person finds them | a run by hand by a second tester, if there is time |
| The daily-target message of the goal form does not say the template maximum (team QA, QA-19) | the person looks up the range elsewhere | show the maximum in the message after the final delivery |
| A template or a goal cannot be deleted in the app | the test templates and goals made by the checks stay in the demo accounts (for example `PD-v30 Count`, `PD-v31 Count`) | say so in the demo; remove them only by a tested SQL run by a human (ADR 0059) |
| NFR-08 asks for a coverage report from CI and CI produces none; TC-51 is a local run, last on `v2.1` (Open in `docs/traceability.md`) | an unmet requirement: the 80% line-coverage target of the rule code has no CI number | add the CI report and re-run TC-51 on `v3.1` (PR #246 records the re-run); not done before the final delivery |
| Failed-login limiting is excluded (OP-01.11) | repeated password guesses are not slowed down | not planned for this course project |

**Not checked on the deployed app:** keyboard-only use; the reminder on `v3.1` (checked on `v2.1`); concurrent requests; a restart of the service or of the database; a restore from the backup; some cross-account API requests; the Manager's template list of Issue #247 (checked in CI and in a screen review, not by the deployed script).

**Technical debt** (a design or test compromise, not an unfinished feature)

| Debt | Impact | Next action |
|---|---|---|
| A rollback does not undo a migration | going back to an older tag keeps newer tables | fix forward; take a backup before each release (done for `v3.1`: `before-v3.1-release`) |
| `server-tests-windows` is a required check on `staging` only; on `main` only `test-and-docker` is required | a Windows failure alone would not block a release PR | read its result on each release PR (`success` on #241) |
| Some date tests depend on the clock; TC-158 and TC-159 failed once across midnight (#242, fixed in #243) | a flaky run near 00:00 Asia/Bangkok | the opt-in test clock of ADR 0108 is the way to pin a date |

**Open defects:** none as a GitHub Issue (D.6, page {{page:d-6}}). The Deliverable 2 register names three items without an Issue: CR-16, CR-17 and CR-18, with their state, in D.6.

**Blockers:** none. Work not yet done when this PDF was written, and not a blocker of the product: the demonstration video (Part E) and the entries behind "N entries ›" of Issue #236 (undecided).

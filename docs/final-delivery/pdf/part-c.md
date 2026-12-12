# Part C. Final requirements and verification traceability {#part-c}

<!-- FD §1 (20 points), §3.3, §4.1 Part C, §4.2 (NFR measurements). The full documents are in the appendices (phittayanan's choice, 2026-11-30); this part holds the results and refers to their pages. -->

On `v3.1` (commit `1a49afc`) all 23 FR, all 15 BR and all 9 NFR pass: every planned automated test passed in the release CI, and the four planned checks that are not automated tests (two reviews, the timed clean-clone run and the coverage report) have a recorded result; none of them fails. UAT-01 to UAT-04 passed on `v3.1` on 2026-12-12, run by a tester of another group with an AI agent driving the browser; no defect was reported (D.5, page {{page:d-5}}, with its limits). The four cases do not cover every AC, and the NFR-08 coverage report is a local run, not from CI; both are listed in C.3.

## C.1 Requirement-to-verification results matrix {#c-1}

Every FR row below passed on `v3.1`: each planned test ID in the row appears in the title of a test that passed. No requirement was removed since the baseline: the SRS still has FR-01 to FR-23, BR-01 to BR-15 and NFR-01 to NFR-09 (Appendix A, page {{page:app-a}}). The NFR rows are in C.2.

- **Version tested.** Tag `v3.1`, merge commit `1a49afc` (release PR #241, author phittayanan, approved and merged by projectnewy), tree `b71b6c4`, the same tree as the release candidate `1151a6b` on `staging`.
- **Runs.** CI on PR #241: run 48863474825, job `test-and-docker` (Linux): server 168 tests, 168 passed, 0 failed, 0 skipped; browser 148 passed, 0 failed, 12 skipped; Docker build. Run 48863474830, `server-tests-windows`: server 168 of 168. The deploy run 48866541635 on `1a49afc` ran the same suites with the same counts. Output: D.1 and D.2, pages {{page:d-1}} and {{page:d-2}}.
- **Skipped.** The 12 skipped are tests marked for one width (`calendar.spec.js` 6, `calm-style.spec.js` 4, `day-colours.spec.js` 1, `screen-rules.spec.js` 1), skipped at the other width by `test.skip`; each passed at its own width in the same run.
- **Check.** The planned test IDs of every row were matched against the passed test titles in the logs of runs 48863474825 and 48866541635 (script run by Claude Code for Issue #238, 2026-12-12). Each one was found, except the two reviews named in the rows.
- **Accepted in.** The first tag on `main` whose release PR the other student approved.

| FR | BR | Feature | Sprint | AC | Planned tests | Test files | Result at `v3.1` | Accepted in |
|---|---|---|---|---|---|---|---|---|
| FR-01 | none | F-01 | 1 | AC-01.1 to AC-01.3, AC-01.9, AC-01.10 | TC-01, TC-02, TC-46, TC-62, TC-64, TC-65, TC-81 | `auth.test.js`, `session.test.js`, `auth.spec.js` | PASS | `v1.0`; TC-81 `v1.4` |
| FR-02 | none | F-01 | 1 | AC-01.4 | TC-03 | `auth.test.js` | PASS | `v1.0` |
| FR-03 | none | F-01 | 1 | AC-01.5, AC-01.6 | TC-04, TC-05 | `auth.test.js` | PASS | `v1.0` |
| FR-04 | none | F-01 | 1 | AC-01.7 | TC-06, TC-63 | `auth.test.js`, `session.test.js` | PASS | `v1.0` |
| FR-05 | BR-03 | F-03 | 1; kind 2; button roles 3 | AC-03.1 to AC-03.5, AC-03.7; AC-03.8, AC-03.9; AC-03.11 | TC-09, TC-10, TC-68, TC-69, TC-70; TC-118, TC-119; TC-184 | `template.test.js`, `templates.spec.js`, `template-kind.test.js`, `template-kind.spec.js`, `screen-rules.spec.js` | PASS | `v1.0`; kind `v2.0`; TC-184 `v3.1` |
| FR-06 | BR-08 | F-03 | 1; whole words 3 | AC-03.6; AC-03.10 | TC-11; TC-182 | `templates.spec.js`, `screen-rules.spec.js` | PASS | `v1.0`; TC-182 `v3.1` |
| FR-07 | BR-08 | F-04 | 1; kind 2; button roles 3 | AC-04.1 to AC-04.6; AC-04.8; AC-04.9 | TC-12, TC-13, TC-71, TC-72, TC-73; TC-129; TC-184 | `template-edit.test.js`, `templates.spec.js`, `template-kind.test.js`, `screen-rules.spec.js` | PASS | `v1.0`; kind `v2.0`; TC-184 `v3.1` |
| FR-08 | BR-08 | F-05 | 2; one-line Retire 3 | AC-05.1 to AC-05.8; AC-05.9 | TC-14, TC-15, TC-19, TC-140 to TC-143; TC-183 | `template-retire.test.js`, `template-retire.spec.js`, `screen-rules.spec.js` | PASS | `v2.0`; TC-183 `v3.1` |
| FR-09 | BR-09 | F-06 | 1 | AC-06.1, AC-06.2 | TC-16 | `template.test.js`, `templates.spec.js` | PASS | `v1.0` |
| FR-10 | BR-05, BR-06 | F-07 | 1; Time target 2; button roles 3 | AC-07.1 to AC-07.11; AC-07.12, AC-07.13; AC-07.14 | TC-20, TC-21, TC-22, TC-53, TC-54, TC-55, TC-60, TC-74, TC-78; TC-128, TC-131; TC-184 | `goal.test.js`, `goal-rules.test.js`, `goals.spec.js`, `template-kind.test.js`, `template-kind.spec.js`, `screen-rules.spec.js` | PASS | `v1.0`; TC-78 `v1.3`; Time `v2.0`; TC-184 `v3.1` |
| FR-11 | BR-01, BR-02, BR-03, BR-04, BR-06 | F-08 | 1; Time value 2 | AC-08.1 to AC-08.19; AC-08.20, AC-08.21 | TC-23 to TC-30, TC-56, TC-58, TC-61, TC-82 to TC-86, TC-89, TC-90; TC-127, TC-131 | `entry.test.js`, `entry-rules.test.js`, `entry-migration.test.js`, `entries.spec.js`, `template-kind.test.js`, `template-kind.spec.js` | PASS | `v1.0`; day total `v1.5`; Time `v2.0` |
| FR-12 | BR-07 | F-09 | 1 | AC-09.1 to AC-09.10 | TC-31, TC-32, TC-59, TC-87, TC-88 | `progress-rules.test.js`, `progress.test.js`, `progress.spec.js` | PASS | `v1.0`; day total `v1.5` |
| FR-13 | BR-10 | F-10 | 1 | AC-10.1, AC-10.2, AC-10.4 to AC-10.7 | TC-33, TC-34, TC-35, TC-57 | `privacy.test.js`, `progress.spec.js` | PASS | `v1.0` |
| FR-14 | BR-10 | F-10 | 1 | AC-10.3 | TC-34 | `privacy.test.js` | PASS | `v1.0` |
| FR-15 | none | F-11 | 2; calm style 3 | AC-11.1 to AC-11.13; AC-11.14 to AC-11.16 | TC-36, TC-110 to TC-117, TC-120, TC-121, TC-130, TC-178, TC-47, TC-48; TC-179 to TC-181 | `calendar.spec.js`, `day-colours.spec.js`, `calendar.test.js`, `calm-style.spec.js` | PASS | `v2.0`; TC-178 `v3.0`; TC-179 to TC-181 `v3.1` |
| FR-16 | BR-15 | F-12 | 2 | AC-12.1 to AC-12.6 | TC-37, TC-49, TC-117, TC-122, TC-123, TC-124 | `day-state-rules.test.js`, `calendar.test.js`, `day-colours.spec.js`; TC-49 also a markup review | PASS; TC-49 markup review on `8cf2ee2` (`v2.0`), repeated on `1a49afc` (`v3.1`) in [#246](https://github.com/phittayanan/habit-tracker/pull/246#issuecomment-7645628363) | `v2.0` |
| FR-17 | BR-11 | F-13 | 2 | AC-13.1 to AC-13.10 | TC-38, TC-144 to TC-151, TC-177 | `entry-edit.test.js`, `entry-edit.spec.js` | PASS | `v2.0`; TC-177 `v3.0` |
| FR-18 | BR-12 | F-14 | 2 | AC-14.1 to AC-14.9 | TC-39, TC-152 to TC-159 | `progress-rules.test.js`, `goal-change.test.js`, `goal-target-migration.test.js`, `goal-change.spec.js` | PASS | `v2.0` |
| FR-19 | none | F-15 | 2 | AC-15.1 to AC-15.6 | TC-40, TC-121, TC-125, TC-126, TC-47, TC-48 | `day-colours.spec.js`, `calendar.test.js`, `time-format.test.js` | PASS | `v2.0` |
| FR-20 | BR-13 | F-16 | 3 | AC-16.1 to AC-16.9 | TC-41, TC-42, TC-160 to TC-166, TC-176 | `streak-rules.test.js`, `streak.test.js`, `client.test.js`, `streaks.spec.js` | PASS | `v3.0` |
| FR-21 | BR-14 | F-17 | 3 | AC-17.1 to AC-17.9 | TC-43, TC-167 to TC-175 | `reminder.test.js`, `reminder-rules.test.js`, `reminder.spec.js` | PASS; TC-167 review by projectnewy on `b35e654` (`v2.1`), repeated on `1a49afc` (`v3.1`) in [#246](https://github.com/phittayanan/habit-tracker/pull/246#issuecomment-7645628363) | `v2.1` |
| FR-22 | none | F-02 | 1 | AC-02.1 to AC-02.5 | TC-07, TC-08, TC-66, TC-67 | `auth.spec.js`, `auth.test.js` (TC-08 also in every route test file) | PASS | `v1.0` |
| FR-23 | BR-09 | F-06, F-04, F-05 | 1; retire 2 | AC-06.3, AC-04.7; the retire refusal in F-05 | TC-17, TC-18, TC-19 | `template.test.js`, `template-edit.test.js`, `template-retire.test.js` | PASS | `v1.0`; retire `v2.0` |

Each BR is verified through the FR rows that carry it; BR-01 to BR-07 also have unit tests (NFR-08 in C.2).

| BR | Rule (SRS, short) | Verified in | Result at `v3.1` |
|---|---|---|---|
| BR-01 | Entry date today or earlier, inside the goal period | FR-11 | PASS |
| BR-02 | A day is an Asia/Bangkok date | FR-11 | PASS |
| BR-03 | Entry value within the template range; minimum below maximum | FR-05, FR-11 | PASS |
| BR-04 | Several entries per day; the day total not above the template maximum | FR-11 | PASS |
| BR-05 | At most one active goal per template | FR-10 | PASS |
| BR-06 | A goal is Active until its end date, then Ended | FR-10, FR-11 | PASS |
| BR-07 | Progress is days met out of days so far | FR-12 | PASS |
| BR-08 | Edit only while no goal uses a template; then only retire | FR-06, FR-07, FR-08 | PASS |
| BR-09 | A Participant cannot create, edit or retire a template | FR-09, FR-23 | PASS |
| BR-10 | Goals and entries are private | FR-13, FR-14 | PASS |
| BR-11 | Entry edit or delete inside the goal period; recomputed | FR-17 | PASS |
| BR-12 | A goal change applies from today; earlier days keep the old target | FR-18 | PASS |
| BR-13 | Streak of consecutive days met; today does not break it | FR-20 | PASS |
| BR-14 | Reminder stored and shown; nothing sent | FR-21 | PASS |
| BR-15 | Day colours green, yellow, red, grey | FR-16 | PASS |

## C.2 NFR results against their targets {#c-2}

Every NFR target in the SRS is met on `v3.1`. Seven are measured by automated tests in the release CI; NFR-07 by a timed run and NFR-08 by a local coverage run, both on `v3.1`. No performance target exists in the SRS, so none is measured.

| NFR | Target (SRS) | Feature or responsibility | Sprint | Verification | Tests | Result on `v3.1` |
|---|---|---|---|---|---|---|
| NFR-01 | Stored passwords are bcrypt hashes; no plaintext password in code, Git, logs or screens | F-01 | set up 1; verified 1 | User table read; repository search for seed values | TC-44, TC-45 (`auth.test.js`) | PASS (CI) |
| NFR-02 | Every protected endpoint gives 401 without a session and 403 for the wrong role; 100% covered by a test | F-02, every feature with an endpoint | set up 1; verified 1; each later endpoint | Route audit: TC-08 finds every `/api` route in the running router and fails if one is unprotected or unlisted | TC-08, TC-66, TC-34 | PASS (CI). 20 API routes at `v3.1`, the same as at `v3.0` (`server/` unchanged since `v3.0`): 3 public (login, health, ready), 17 protected; new since `v2.1`: `GET /api/goals/:id` (F-16). On the deployed `v3.1`, 11 requests without a session to the routes of F-05 and F-11 to F-17 got 401 (A.6) |
| NFR-03 | 0 reads or writes of another account's goals or entries succeed (two Participants, one Manager) | F-10, every goal and entry endpoint | set up 1; verified 1; again in 2 and 3 | API tests on every goal and entry endpoint | TC-33, TC-34, TC-57, TC-121, TC-147, TC-155, TC-172 | PASS (CI) |
| NFR-04 | HTTP-only cookie; a session older than 8 hours refused; logout ends it at once | F-01 | set up 1; verified 1 | API and unit tests | TC-03, TC-06, TC-46, TC-63 | PASS (CI) |
| NFR-05 | No horizontal scroll and every control works at 375 px and 1280 px | Screens of F-03 to F-17 | set up 1; verified 1; later screens in 2 and 3 | Playwright at both widths on every screen | TC-47 (a step in every browser file) | PASS (CI): 148 browser tests passed, 12 skipped at the other width; F-16 screens in TC-166; the Manager's template list keeps whole words at 375 px, 600 to 700 px and 1280 px (TC-182) |
| NFR-06 | Every action by keyboard alone; colour never the only signal of a day state | Same screens; calendar markup of F-12 | set up 1; verified 1; later screens in 2 and 3 | Playwright keyboard run; markup review | TC-48, TC-49 | PASS (CI). TC-49 markup review by phittayanan on `8cf2ee2` (`v2.0`), repeated on `1a49afc` in [#246](https://github.com/phittayanan/habit-tracker/pull/246#issuecomment-7645628363); its automated part passed on `v3.1` |
| NFR-07 | From a clean clone, build, migrate, seed and start in 15 minutes or less | System: setup commands and docs | set up 1; verified 1; timed in Lab 5 | Timed clean-clone run with Docker Compose | TC-50 (manual) | PASS: 40 s on `v3.1`, 2026-12-12, Windows 11, Docker 29.8.1, by script for projectnewy (`v3.1` release record, section 6). Earlier: 48 s on `v3.0` (record in D.9, page {{page:d-9}}); 27 s on `ad3300a` (Lab 5) |
| NFR-08 | One unit test per rule BR-01 to BR-07; at least 80% line coverage of the rule code | F-07, F-08, F-09 (rule code) | set up 1; verified 1; hardening in 3 | Coverage report | TC-51 | PASS, local run, not CI (C.3). Rule files alone, unit tests only (37 of 37 passed): 90.69% of lines; `entry-rules.js` 81.94%, `goal-rules.js` 86.67%, the other four 100%. Whole server suite (168 of 168): every rule file and `template.js` 100%. Commands and tables below |
| NFR-09 | Tests run in CI on every PR, against a real test database, at unit, API and browser level | System: CI | set up 1 (local); verified CI from Lab 5 | CI run on a PR | TC-52 | PASS: runs 48863474825 and 48863474830 on PR #241 (C.1); the ruleset `require-ci` requires `test-and-docker` on `staging` and `main`, and `staging-requires-issue-link` also requires `server-tests-windows` on `staging` |

**NFR-08 coverage on `v3.1`** (commit `1a49afc`, run locally by Claude Code for Issue #238 on 12 Dec, macOS, Node 26; CI has no coverage step, C.3). `server/` is unchanged since `v3.0`, and every figure is the same as on `v3.0`. Each run's full output is in `docs/final-delivery/evidence/`.

| Run (in `server/`) | Tests | Rule files: line % | Total line % and what it holds |
|---|---|---|---|
| Unit, rule files only: `node --experimental-test-coverage '--test-coverage-include=src/services/*-rules.js' --test --test-concurrency=1 test/*-rules.test.js` | 37 of 37 | day-state 100, entry 81.94, goal 86.67, progress 100, reminder 100, streak 100 | **90.69%**: the six rule files only (`tc-51-coverage-v3.1-rules-only.txt`) |
| Unit, no filter: the same command without `--test-coverage-include` | 37 of 37 | as above | **79.12%**: the six rule files plus `calendar.js` at 53.76%: the month calendar assembly, which `day-state-rules.test.js` loads; it calls the rule files but holds none of BR-01 to BR-07 itself (`tc-51-coverage-v3.1-unit.txt`) |
| Whole server suite: `node --experimental-test-coverage --test --test-concurrency=1 test/*.test.js` | 168 of 168 | all six 100; `template.js` (BR-03) 100 | **99.25%** over the files it loads (`tc-51-coverage-v3.1.txt`) |

The 80% target holds for the rule files in both the unit-only run (90.69%) and the whole suite (100%). With unit tests alone, two rule files are below 100%, `entry-rules.js` (81.94%) and `goal-rules.js` (86.67%), and both are still above 80%.

## C.3 Approved changes and work not complete {#c-3}

Seventeen approved changes before Deliverable 2 and four after it changed contracts or scope; each has its decision and approving review. Nothing failed or was skipped on `v3.1`; the open items below are checks that differ from the plan, each with its reason.

**Approved changes since Deliverable 2** (the full table of all twenty-one, with links: Appendix E, page {{page:app-e}}; their reasons: B.3, page {{page:b-3}}):

| Date | Change | Affected IDs | Approved by |
|---|---|---|---|
| 2026-12-11 | A refused-entry message goes away when the value changes (UX-04, OBS-1; ADR 0110) | FR-17, F-13, TC-177 | projectnewy proposed, phittayanan agreed in #talk; phittayanan approved PR #227 (review of `437f534`) |
| 2026-12-11 | The desktop panel does not keep a day of another month (UX-09; ADR 0111) | FR-15, F-11, TC-178 | projectnewy proposed, phittayanan agreed in #talk; phittayanan approved PR #228 (review of `4ac2223`) |
| 2026-12-11 | A calm visual style for all screens: phone menu at the bottom, the day box as a bottom sheet, a progress ring (ADR 0112; look only) | FR-15, F-11, AC-11.14 to AC-11.16, TC-179 to TC-181 | phittayanan chose; projectnewy agreed in #talk and approved PR #237 (review of `7d1acf9`) |
| 2026-12-12 | Whole words in the Manager's template list, one-line Retire, Save as the main button and Cancel as a secondary one (ADR 0113; CSS only) | FR-05 to FR-08, FR-10, NFR-05; F-03, F-04, F-05, F-07; TC-182 to TC-184 | chosen by both in #talk; projectnewy approved PR #248 (review of `bea0ed8`) |

**Open items at `v3.1`:**

| Item | Affected IDs | State | Reason and where it is handled |
|---|---|---|---|
| NFR-08 asks for a coverage report from CI; CI produces none | NFR-08, TC-51 | Met by a local run on `v3.1` | CI has no coverage step; it was planned under hardening (Issue #27) and not built. D.11, page {{page:d-11}} |
| The outside user test covers four cases, not every AC | all Sprint 2 and Sprint 3 AC | UAT-01 to UAT-04 passed on `v3.1` (2026-12-12) | Run by a tester of another group with an AI agent driving the browser (Issue #234); the other AC are shown by the automated suites (C.1); D.5, page {{page:d-5}} |
| Checks not run on the deployed app: keyboard-only use, data after a restart, cross-account writes, concurrency | NFR-03, NFR-06 | Automated suites only | Covered by the CI suites on `v3.1`; D.7 and D.8 |
| TC-50 was run by a script on a machine with Docker installed | NFR-07, TC-50 | Passed | The 40 s holds no reading or typing time; the 15-minute target leaves the margin (`v3.1` release record, section 6) |
| TC-49 and TC-167 are reviews made on earlier commits | NFR-06, FR-16, FR-21 | Passed on `v2.0` and `v2.1` | Both reviews were repeated on `1a49afc` (`v3.1`) in [#246](https://github.com/phittayanan/habit-tracker/pull/246#issuecomment-7645628363), AI-assisted: Pass; their automated parts passed on `v3.1` |
| TC-75 to TC-77 have no requirement ID. 29 numbers in the TC range are not used: TC-79, TC-80, TC-91 to TC-109 and TC-132 to TC-139 | none | Known, kept | TC-75 to TC-77 are Lab 5 technical checks; TC-80 was renamed TC-75; TC-132 to TC-139 are the unused end of the block TC-110 to TC-139 reserved in ADR 0072. No test, contract or requirement uses any of the 29 (`git grep -w`, 12 Dec) |

**Closed since Deliverable 2:** F-16 streaks built and released (FR-20, BR-13); OBS-1 fixed (#225); the two blockers of the screen review of the `v3.1` candidate fixed (#247); TC-50 repeated on the final release.

## C.4 Final documents {#c-4}

The final documents describe the released `v3.1`. The status lines of the SRS, the feature inventory and the SDS were moved to `v3.1` in Issue #238; the contracts hold no version line. The full documents are in the appendix.

| Document | File | Status at `v3.1` | Page |
|---|---|---|---|
| SRS (FR, BR, NFR with targets) | `docs/srs.md` | All requirements built; no requirement changed since Deliverable 2 | {{page:app-a}} |
| Feature inventory | `docs/features.md` | F-01 to F-17 accepted; F-16 in `v3.0`; the calm style and #247 in `v3.1` | {{page:app-b}} |
| System-Level SDS (data, access, deployment) | `docs/system-sds.md` | Everything built; 20 API routes; 8 additive migrations, unchanged since `v2.1` | {{page:app-c}} |
| Feature contracts with AC and STS | `docs/sprints/` | F-01 to F-17; ADR 0110 to ADR 0113 changes in F-03, F-04, F-05, F-07, F-11 and F-13 | {{page:app-d}} |
| Traceability details | `docs/traceability.md` | BR → FR → AC → test maps, planned tests, coverage gaps, approved changes (the four since Deliverable 2 added in Issue #238). Its results section stays at `v2.1` (Deliverable 2); the results at `v3.1` are C.1 and C.2 | {{page:app-e}} |

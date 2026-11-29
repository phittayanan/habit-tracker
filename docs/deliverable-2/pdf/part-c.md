# Part C. Sprint 3 contracts and working progress {#part-c}

<!-- source: docs/sprints/sprint-3/*.md, docs/deliverable-2/status.md, v2.1-release.md -->

## C.1 Status of each Sprint 3 item {#c-1}

<!-- include: docs/deliverable-2/status.md#Sprint_3_status -->

## C.2 Implemented Sprint 3 workflow: F-17 stored reminder {#c-2}

| Item | Value |
|---|---|
| Contract | `b8eef14`, 27 Nov 20:35 (PR #174, author projectnewy, approved and merged by phittayanan) |
| Failing tests | `e4a43e6`, 27 Nov 21:49: server 23 tests, 13 passed, 10 failed (TC-43, TC-168 to TC-172, the ADR 0099 test, the `reminder-rules.test.js` module missing, TC-20 and TC-152 without the `reminder` field); browser 6 failed (TC-173, TC-175 no controls; TC-174) |
| Code | `58b496e`, 27 Nov 21:52: table `GoalReminder` (additive migration `20261127000400_goal_reminder`), `PUT` and `DELETE /api/goals/:id/reminder`, the goals page controls |
| Review and merge | PR #183, author phittayanan; approved by projectnewy (TC-167 checked in the [review of b35e654](https://github.com/phittayanan/habit-tracker/pull/183#pullrequestreview-6090978739); final approval on `3714141`); merged into `staging` as `54ad196` |
| Release | `v2.1`, `9b09bfe` (release PR #198, author projectnewy, approved and merged by phittayanan) |
| Tests on `9b09bfe` | TC-43, TC-168 to TC-175 pass in CI run 46124923270 (`reminder.test.js`, `reminder-rules.test.js`, `reminder.spec.js` at 375 px and 1280 px) |
| Deployed checks on `v2.1` | R-01 to R-11, 11 of 11 passed (Part E, `v2.1` record section 5) |

Screenshots of the deployed candidate `v2.1` (page label `build 9b09bfe`), captured by projectnewy, synthetic account `participant1`, goal `PD-v21 Count`.

![Figure C-1. R-04, F-17 set a reminder (AC-17.1, AC-17.8). Steps: Set reminder, time 07:30, Fri then Mon, save. Expected: stored and shown in weekday order without a reload. Actual: "Reminder: 07:30 on Mon, Fri" with Change reminder and Remove reminder. The message "Only 7 reps left for today." and the value 8 under it are left over from the earlier entry test J-4 on the same page; they are not a reminder error.](../img/R-04-saved.png)

![Figure C-2. R-06, F-17 change the reminder (AC-17.2, AC-17.8). Steps: Change reminder (the form is prefilled), time 18:45, Sun then Wed, save. Expected: the one reminder is replaced. Actual: "Reminder: 18:45 on Wed, Sun".](../img/R-06-changed.png)

![Figure C-3. R-08, F-17 remove the reminder (AC-17.3, AC-17.8). Steps: Remove reminder. Expected: removed without a confirmation (204). Actual: "No reminder" with Set reminder; the goal, entry and day total are unchanged.](../img/R-08-removed.png)

## C.3 Remaining-work table {#c-3}

One table for all remaining work. "Status at `v2.1`" is measured on `9b09bfe` unless it names another version. Owners, reviewers and the order are the students' plan ([`readiness-and-plan.md`](https://github.com/phittayanan/habit-tracker/blob/staging/docs/deliverable-2/readiness-and-plan.md) section 3). The dates are the team's own targets, not course dates. Done since that plan was written: #159 (PR #186), #161 (PR #202) and #194 (PR #201).

| Item and IDs | Status at `v2.1` | Remaining action | Depends on | Owner (reviewer) | Target date |
|---|---|---|---|---|---|
| F-16 streaks, code Issue (FR-20, BR-13) | planned: contract only (#157) | Open the code Issue | contract (#157) | phittayanan (projectnewy) | 30 Nov |
| F-16 streaks, build (AC-16.1 to AC-16.9; TC-41, TC-42, TC-160 to TC-166) | not built; no test written | Failing tests first, then code, review, release | F-08, F-09, F-11, F-13, F-14 (built) | phittayanan (projectnewy) | 8 Dec |
| OBS-1, a rejected-entry message that stays on a calendar card (F-11) | seen on `v2.0` (`f510619`); not rechecked on `v2.1`; no Issue | Open its Issue, compare with the F-11 contract, fix before the final release | none | projectnewy (phittayanan) | 30 Nov (Issue) |
| UI and usability for people outside the team (no requirement ID yet; part of #27) | not started | Write what "ready for people outside the team" must include, as Issues; ask before any UI design decision | the split of #27 | shared; projectnewy splits #27 (the other student) | 10 Dec |
| Hardening and NFR rechecks (#27; NFR-02, NFR-03, NFR-05, NFR-06, NFR-08, TC-51) | NFR checks run through each feature's tests; rule coverage from local runs only: unit files 81.94% to 100% per rule file with `template.js` not loaded, whole suite 100% | Split #27 into small Issues: failure handling, authorization, regression tests, defect fixes, the rechecks; decide whether CI produces the NFR-08 coverage report | F-16 for the last rechecks | shared; projectnewy splits #27 (the other student) | 10 Dec |
| Timed clean-clone run (NFR-07, TC-50) | last run in Lab 5 on `ad3300a` | Run TC-50 on the final release | final release | projectnewy (not named) | 11 Dec |
| Independent UAT re-test (FD §3.4; Lab 6 cases UAT-01 to UAT-04) | not run since `v1.3` and `v1.4` | Re-run on the final release, with the partner team as tester if possible; record tester and release ID | final release; partner team availability | projectnewy (not named) | 11 Dec |
| Final release to `main` (FD; Lab 5 process) | not started | Release PR, deploy, backup if there is a migration, post-deployment and regression checks, tag | the rows above | projectnewy (phittayanan) | 11 Dec |
| README and setup summary (FD) | README still names the Lab 7 release as the latest | Update against the released tag | final release | projectnewy (phittayanan) | 13 Dec |
| Final report (FD PDF) | not started | Assemble against the released tag | final release | phittayanan assembles (projectnewy) | 13 Dec |
| Demo video (FD; both present) | not started | Record on the released version | final release | both (none) | 13 Dec |
| Habit-helper agent (optional, last; not required scope) | nothing decided | Its own Issue, contract and ADR first | the ready-for-users release | to be agreed | not set |

The dates for TC-50 and the UAT re-test also depend on the final release being ready; phittayanan chose them and projectnewy agreed ([comment of 2026-11-28](https://github.com/phittayanan/habit-tracker/pull/202#issuecomment-7239366579)). Other open items of the change register (section A.2, page {{page:a-2}}), for example CR-13 and CR-14, keep the status given there; the plan names no separate owner or date for them.

## C.4 Sprint 3 contracts {#c-4}

### F-16 Streaks

<!-- include: docs/sprints/sprint-3/F-16-streaks.md -->

### F-17 Stored reminder

<!-- include: docs/sprints/sprint-3/F-17-stored-reminder.md -->

# Part A. Final working product {#part-a}

<!-- FD §1 (35 points), §3.1, §4.1 Part A, §4.2 "Program demonstrations". -->

All 17 features F-01 to F-17 are complete on the submitted release `v3.1`, and every automated test of each passes in the release CI (C.1, page {{page:c-1}}); none is partial or left out. On the deployed `v3.1` the post-deployment run of 12 Dec passed 15 of 15 checks: a Manager's template, a Participant's goal on it, entries with progress and streak, refused entries, data after a new sign-in, and refusals across roles and accounts (A.2 to A.6).

The brief (Theme 8, GWS §6.8) asks for users to define activity goals, record progress and review history, with valid daily entries, progress calculations, goal changes and reminders, and private Participant histories. The team chose a general programme with no named organisation (ADR 0003, Appendix F, page {{page:app-f}}): a Program Manager defines activity templates, and each Participant sets daily goals on them, records entries and sees progress, day colours, streaks and reminders, with their data private to them.

Each check row gives: feature and AC IDs, role, starting conditions, brief steps, expected result, actual result and tested version (FD §4.2). A UI screenshot alone does not prove persistence or backend protection, so A.3 and A.6 also name the API request and its answer.

**Source of A.2 to A.6.** The post-deployment run on the deployed `v3.1` (`build 1a49afc`, revision `habit-tracker-00012-94q`), 12 Dec 2026 at about 03:39, recorded in the `v3.1` release record, section 4 (`docs/final-delivery/v3.1-release.md`, Issue #250). Synthetic accounts and data only: projectnewy typed every password; Claude Code clicked by script (Playwright) in a separate Chrome window. Check IDs are the record's. The PNG captures and `results.json` of that run are kept outside Git by projectnewy (release record section 4). A.6 adds requests made without a session by Claude Code on the same deployment.

## A.1 Product completion table {#a-1}

Every feature is built, released and verified on `v3.1`: "verified" means every automated test of the feature passed in the release CI (runs 48863474825 and 48863474830 on `1151a6b`, the tree of `v3.1`); the requirements of each feature and their results are in C.1, page {{page:c-1}}. No feature is partial or not done. Source: `docs/features.md`, status at `v3.1` (Appendix B, page {{page:app-b}}), read 2026-12-12.

| Feature | Sprint | Contract (Issue) | Build Issue and PR | Released in | On `v3.1` |
|---|---|---|---|---|---|
| F-01 Login, logout and session | 1 | App. D, p. {{page:d-f01}} (#30) | #32, PR #34 | `v1.0`; NUL-username fix `v1.4` | complete, verified |
| F-02 Role layout and endpoint protection | 1 | App. D, p. {{page:d-f02}} (#30) | #32, PR #34 | `v1.0` | complete, verified |
| F-03 Template creation and Manager list | 1; kind 2 | App. D, p. {{page:d-f03}} (#30; kind #151) | #36, PR #37; kind #168, PR #173; whole words and button roles #247, PR #248 | `v1.0`; kind `v2.0`; #247 `v3.1` | complete, verified |
| F-04 Template edit | 1; kind 2 | App. D, p. {{page:d-f04}} (#30; kind #151) | #53, PR #54; kind #168, PR #173; button roles #247, PR #248 | `v1.0`; kind `v2.0`; #247 `v3.1` | complete, verified |
| F-05 Template retire | 2 | App. D, p. {{page:d-f05}} (#150) | #152, PR #179; one-line Retire #247, PR #248 | `v2.0`; #247 `v3.1` | complete, verified |
| F-06 Participant template view and write refusal | 1 | App. D, p. {{page:d-f06}} (#30) | #36, PR #37 | `v1.0` | complete, verified |
| F-07 Goal creation | 1; Time target 2 | App. D, p. {{page:d-f07}} (#28; kind #151) | #40, PR #41; kind #168, PR #173; button roles #247, PR #248 | `v1.0`; TC-78 rule `v1.3`; Time target `v2.0`; #247 `v3.1` | complete, verified |
| F-08 Daily entry recording | 1; Time value 2 | App. D, p. {{page:d-f08}} (#28; kind #151) | #42, PR #43; several per day #140, PR #146; kind #168, PR #173 | `v1.0`; several per day `v1.5`; Time value `v2.0` | complete, verified |
| F-09 Progress (days met) | 1 | App. D, p. {{page:d-f09}} (#28) | #44, PR #51 | `v1.0` | complete, verified |
| F-10 Participant data privacy | 1 | App. D, p. {{page:d-f10}} (#28) | #44, PR #51 | `v1.0` | complete, verified |
| F-11 Month calendar and side panel | 2 | App. D, p. {{page:d-f11}} (#151) | #155, PR #180; panel month #226, PR #228; calm style #233, PR #237 | `v2.0`; panel month `v3.0`; calm style `v3.1` | complete, verified |
| F-12 Calendar day colours | 2 | App. D, p. {{page:d-f12}} (#151) | #156, PR #185 | `v2.0` | complete, verified |
| F-13 Entry edit and delete | 2 | App. D, p. {{page:d-f13}} (#150) | #154, PR #184; message cleared #225, PR #227 | `v2.0`; message cleared `v3.0` | complete, verified |
| F-14 Goal change | 2 | App. D, p. {{page:d-f14}} (#150) | #153, PR #176 | `v2.0` | complete, verified |
| F-15 Calendar and List history | 2 | App. D, p. {{page:d-f15}} (#151) | #156, PR #185 | `v2.0` | complete, verified |
| F-16 Streaks | 3 | App. D, p. {{page:d-f16}} (#157; OP-16.4 in #205) | #205, PR #206 | `v3.0` | complete, verified |
| F-17 Stored reminder | 3 | App. D, p. {{page:d-f17}} (#157) | #158, PR #183 | `v2.1` | complete, verified |

Every screen of F-01 to F-17 also has the calm visual style of #233 (PR #237, ADR 0112), released in `v3.1`: a look-only change, with three phone and contrast checks (TC-179 to TC-181) on F-11.

## A.2 Major journeys across the three sprints {#a-2}

One journey on the deployed `v3.1` crosses all three sprints: a Manager's template (Sprint 1), a Participant's goal and entries with progress (Sprint 1), the calendar and its refusal message (Sprint 2) and the streak (Sprint 3). Each step started from the data the step before left. Role: Manager `manager1` for J-1, Participant `participant1` for the rest. Tested version: `v3.1`, `build 1a49afc`. In the tables of A.2 to A.6, "(part)" marks an AC that the check shows only in part; its other conditions are checked by the automated suites (C.1, page {{page:c-1}}).

| Check | Feature and AC | Steps | Expected | Actual |
|---|---|---|---|---|
| J-1 | F-03: AC-03.1 (part), AC-03.6 (part) | Manager creates template `PD-v31 Count` with a unit and a range | Saved, then listed | Pass |
| J-2 | F-07: AC-07.1 (part) | Participant selects it and creates a running goal | Goal saved and listed | Pass |
| F16-1 | F-16: AC-16.7 | Goals page before any entry today | Current streak 0 days | Pass |
| J-3 | F-08: AC-08.1, AC-08.17; F-09: AC-09.1 | Records an entry | Entry listed; progress counts from the day total | Pass |
| F16-2 | F-16: AC-16.4, AC-16.7 | The day total reaches the target | Streak 1 day on the goals page | Pass |
| F16-3 | F-16: AC-16.7 | Opens the goal's details, then reloads | Current and best streak shown, read-only, the same after the reload | Pass |
| F16-4 | F-16: AC-16.8 | Opens the calendar | Today's card shows the current streak | Pass |
| UX-09 | F-11: AC-11.5 (ADR 0111) | Desktop: another month, then back | `Choose a day.` in the other month; the day again on return | Pass |
| M-375 | F-11: AC-11.12 (part); NFR-05 | Calendar and goals at 375 px | No horizontal scroll | Pass |

![Figure A-1. J-1, release `v3.1` (page label `build 1a49afc`). Role Manager (`manager1`). Steps: create the template `PD-v31 Count` (Count, reps, 0 to 12) and save. Expected: saved, then listed. Actual: `PD-v31 Count`, Count, reps, 0–12, Active, is in the template list.](img/a2-templates-j1.png)

![Figure A-2. F16-2, release `v3.1`. Role Participant (`participant1`). Start: the goal on `PD-v31 Count` from J-2, daily target 8 reps, 12 to 13 December. Steps: record 8 reps for today. Expected: the target is met and the streak is 1 day on the goals page. Actual: "1 of 1 days met", "Current streak: 1 day", entry "2026-12-12: 8 reps", "Day total: 8 reps". Cropped to this goal's card.](img/a2-goals-f16-2.png)

![Figure A-3. F16-4, release `v3.1`. Role Participant (`participant1`). Steps: open the calendar on today, Saturday 12 December. Expected: today's card shows the current streak. Actual: `PD-v31 Count` "8 / 8 reps", "met", "Current streak: 1 day"; the day shows ½ (some goals met) because the other two goals of the day have no entries yet.](img/a2-calendar-f16-4.png)

The three captures were taken by projectnewy on the deployed `v3.1` on 12 December 2026 and shared on PR #246. Each capture shows the result; the account names (`manager1`, `participant1`), the start and the steps in the captions are from the `v3.1` release record, section 4.

## A.3 Persistence: saved data retrieved {#a-3}

| Check | Feature and AC | Steps | Expected | Actual |
|---|---|---|---|---|
| J-5 | F-07: AC-07.1 (part); F-08: AC-08.1 | `participant1` signs in again | The goal and its entries made in A.2 are still there | Pass |
| F16-3 | F-16: AC-16.7 | Reload of the goal's details page | The same streaks after the reload | Pass |

The deploy itself kept the data: the templates, goals and entries of all three accounts, read through the API and the screens before the deploy (`build 08c283f`, 00:58) and after it (`build 1a49afc`, 03:38), are identical (`manager1` 13 templates; `participant1` 8 goals, 20 entries; `participant2` 4 goals, 6 entries; release record section 5). Restart and redeploy durability: D.8, page {{page:d-8}}.

## A.4 Business rule rejection and boundary cases {#a-4}

| Check | Rule, feature and AC | Steps | Expected | Actual |
|---|---|---|---|---|
| J-4 | BR-03, F-08: AC-08.6 | Entry value outside the template range | Refused, message shown | Pass |
| J-4 | BR-01, F-08: AC-08.2 | Entry dated tomorrow (Asia/Bangkok) | Refused, message shown | Pass |
| J-4 | BR-04, F-08: AC-08.13 | Entry that takes the day total above the template maximum | Refused, message shown | Pass |
| R-10 | F-10: AC-10.3 | The Manager requests goals | Refused with 403 | Pass |

Boundary and invalid-transition cases (a total equal to the maximum accepted, an entry after a goal ended, a target change on an ended goal, a streak across a target change) are in the automated suites, not this run: AC-08.13, AC-08.11, AC-14.1 to AC-14.9 and AC-16.3, all passing in the release CI (C.1, page {{page:c-1}}).

## A.5 Validation, error feedback and recovery {#a-5}

| Check | Feature and AC | Steps | Expected | Actual |
|---|---|---|---|---|
| J-4 | UX-04 | A refused entry on the goals page | The API message is shown and goes when the value changes | Pass |
| OBS-1 | F-13 section 6 (ADR 0110, TC-177) | A refused amount on a calendar card, then the value is changed | The message goes when the value changes | Pass |
| J-7 | F-01: AC-01.4 (part), AC-01.10 (part); F-02: AC-02.5 | Log out, then open a protected page and send a protected request | The login screen; the request needs a new sign-in | Pass |

## A.6 Access restrictions on the backend {#a-6}

**Without a session (401).** Requests with no cookie to the endpoints added after Sprint 1, on the deployed `v3.1` (page `build 1a49afc`), sent by Claude Code with `curl` on 12 Dec 2026 04:46 (+07:00). Ids that do not exist were used, so no stored data could be read or changed. Every answer was `401` with the body `{"error":{"code":"UNAUTHENTICATED","message":"Please log in."}}`:

| Feature | Request | Answer |
|---|---|---|
| F-05 | `POST /api/templates/999999999/retire` | 401 |
| F-11, F-12, F-15 | `GET /api/calendar?month=2026-12` | 401 |
| F-13 | `PATCH` and `DELETE /api/goals/999999999/entries/999999999` | 401, 401 |
| F-14 | `PATCH /api/goals/999999999` | 401 |
| F-16 | `GET /api/goals/999999999` | 401 |
| F-17 | `PUT` and `DELETE /api/goals/999999999/reminder` | 401, 401 |
| Sprint 1, for comparison | `GET /api/goals`, `GET /api/templates`, `GET /api/goals/999999999/entries` | 401, 401, 401 |

**Wrong role (403) and another user's record (404),** from the signed-in run (release record section 4):

| Check | Feature and AC | Steps | Expected | Actual |
|---|---|---|---|---|
| R-10 | F-10: AC-10.3; F-02: AC-02.2 | The Manager requests goals | 403 | Pass |
| J-6 | F-10: AC-10.5 (part); F-16: AC-16.6; F-02: AC-02.1 (part) | `participant2` opens `participant1`'s goal | 404; no Manager actions shown | Pass |

Every protected route, with each role, is also checked by the automated route audit TC-08 and the access tests (C.2 NFR-02, NFR-03; D.3, page {{page:d-3}}).

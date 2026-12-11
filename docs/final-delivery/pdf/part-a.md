# Part A. Final working product {#part-a}

<!-- FD §1 (35 points), §3.1, §4.1 Part A, §4.2 "Program demonstrations". -->

<!-- v3.1: if v3.1 is submitted, the version in these lines, A.1 and the figures changes; F-11 then also has the calm style (#233, ADR 0112). -->
All 17 features F-01 to F-17 are complete on the submitted release `v3.0`, and every automated test of each passes in the release CI (C.1, page {{page:c-1}}); none is partial or left out. To fill: the major journeys the figures show. Source: A.2. Fill: after the v3.0 or v3.1 decision (12 Dec, 13:00).

The brief (Theme 8, GWS §6.8) asks for users to define activity goals, record progress and review history, with valid daily entries, progress calculations, goal changes and reminders, and private Participant histories. The team chose a general programme with no named organisation (ADR 0003, Appendix F, page {{page:app-f}}): a Program Manager defines activity templates, and each Participant sets daily goals on them, records entries and sees progress, day colours, streaks and reminders, with their data private to them.

Every figure caption gives: feature and AC IDs, role, starting conditions, brief steps, expected result, actual result and tested version (FD §4.2). A UI screenshot alone does not prove persistence or backend protection, so A.3 and A.6 also show the API request and response.

## A.1 Product completion table {#a-1}

Every feature is built, released and verified on `v3.0`: "verified" means every automated test of the feature passed in the release CI (runs 48744931098 and 48744931166 on the tree of `v3.0`); the requirements of each feature and their results are in C.1, page {{page:c-1}}. No feature is partial or not done. Source: `docs/features.md`, status at `v3.0` (Appendix B, page {{page:app-b}}), read 2026-12-12.

| Feature | Sprint | Contract (Issue) | Build Issue and PR | Released in | On `v3.0` |
|---|---|---|---|---|---|
| F-01 Login, logout and session | 1 | `docs/sprints/sprint-1/` (#30) | #32, PR #34 | `v1.0`; NUL-username fix `v1.4` | complete, verified |
| F-02 Role layout and endpoint protection | 1 | `docs/sprints/sprint-1/` (#30) | #32, PR #34 | `v1.0` | complete, verified |
| F-03 Template creation and Manager list | 1; kind 2 | `docs/sprints/sprint-1/` (#30); kind #151 | #36, PR #37; kind #168, PR #173 | `v1.0`; kind `v2.0` | complete, verified |
| F-04 Template edit | 1; kind 2 | `docs/sprints/sprint-1/` (#30); kind #151 | #53, PR #54; kind #168, PR #173 | `v1.0`; kind `v2.0` | complete, verified |
| F-05 Template retire | 2 | `docs/sprints/sprint-2/F-05-template-retire.md` (#150) | #152, PR #179 | `v2.0` | complete, verified |
| F-06 Participant template view and write refusal | 1 | `docs/sprints/sprint-1/` (#30) | #36, PR #37 | `v1.0` | complete, verified |
| F-07 Goal creation | 1; Time target 2 | `docs/sprints/sprint-1/` (#28); kind #151 | #40, PR #41; kind #168, PR #173 | `v1.0`; TC-78 rule `v1.3`; Time target `v2.0` | complete, verified |
| F-08 Daily entry recording | 1; Time value 2 | `docs/sprints/sprint-1/` (#28); kind #151 | #42, PR #43; several per day #140, PR #146; kind #168, PR #173 | `v1.0`; several per day `v1.5`; Time value `v2.0` | complete, verified |
| F-09 Progress (days met) | 1 | `docs/sprints/sprint-1/` (#28) | #44, PR #51 | `v1.0` | complete, verified |
| F-10 Participant data privacy | 1 | `docs/sprints/sprint-1/` (#28) | #44, PR #51 | `v1.0` | complete, verified |
| F-11 Month calendar and side panel | 2 | `docs/sprints/sprint-2/F-11-month-calendar.md` (#151) | #155, PR #180; panel month #226, PR #228 | `v2.0`; panel month `v3.0` | complete, verified |
| F-12 Calendar day colours | 2 | `docs/sprints/sprint-2/F-12-day-colours.md` (#151) | #156, PR #185 | `v2.0` | complete, verified |
| F-13 Entry edit and delete | 2 | `docs/sprints/sprint-2/F-13-entry-edit-delete.md` (#150) | #154, PR #184; message cleared #225, PR #227 | `v2.0`; message cleared `v3.0` | complete, verified |
| F-14 Goal change | 2 | `docs/sprints/sprint-2/F-14-goal-change.md` (#150) | #153, PR #176 | `v2.0` | complete, verified |
| F-15 Calendar and List history | 2 | `docs/sprints/sprint-2/F-15-calendar-list.md` (#151) | #156, PR #185 | `v2.0` | complete, verified |
| F-16 Streaks | 3 | `docs/sprints/sprint-3/F-16-streaks.md` (#157, OP-16.4 in #205) | #205, PR #206 | `v3.0` | complete, verified |
| F-17 Stored reminder | 3 | `docs/sprints/sprint-3/F-17-stored-reminder.md` (#157) | #158, PR #183 | `v2.1` | complete, verified |

<!-- v3.1: if v3.1 is submitted, add the calm style (#233, PR #237) to F-11 and the other screens, and change the version in the column heads. -->

## A.2 Major journeys across the three sprints {#a-2}

> To fill: captioned screenshots of major journeys that span Sprint 1 to Sprint 3 scope (for example template → goal → entries → calendar colours and List → goal change → streaks), showing the state changes, calculations (progress, day colour, streak) and effects on related records. Source: a scripted or manual run on the deployed `v3.0`, recorded in the `v3.0` release record. Fill: after the final release, `from v3.0` (streak steps after F-16).

## A.3 Persistence: saved data retrieved {#a-3}

> To fill: saved goal, entries, reminder and progress retrieved after a new sign-in, with the API response (`GET /api/goals` and the month endpoint) as well as the screen. Restart and redeploy durability is in D.8, page {{page:d-8}}. Source: run on the deployed `v3.0`. Fill: after the final release, `from v3.0`.

## A.4 Business rule rejection and boundary cases {#a-4}

> To fill: at least one meaningful rule rejection (for example BR-04 day total, BR-12 goal change, BR-13 streak edge case) with the message shown and the backend response, plus the important negative, boundary and invalid-transition cases. Source: run on the deployed `v3.0`; rule IDs from `docs/srs.md`. Fill: after the final release, `from v3.0`.

## A.5 Validation, error feedback and recovery {#a-5}

> To fill: useful validation and error messages on bad input, and recovery from expected failures (for example a refused save keeps the input, a lost session sends the user to log in). Source: run on the deployed `v3.0`. Fill: after the final release, `from v3.0`.

## A.6 Access restrictions on the backend {#a-6}

> To fill: API evidence for an unauthenticated request (401), a forbidden role (403) and another user's record (404), covering endpoints added after Sprint 1 (F-05, F-11 to F-17). A hidden UI control is not evidence. Source: requests on the deployed `v3.0` with the synthetic accounts; the automated access test excerpt is in D.3, page {{page:d-3}}. Fill: after the final release, `from v3.0`.

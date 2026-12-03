# Part A. Final working product {#part-a}

<!-- FD §1 (35 points), §3.1, §4.1 Part A, §4.2 "Program demonstrations". -->

To fill: one or two summary lines: how many features are complete on `v3.0`, and which major journeys the figures show. Source: A.1 and A.2. Fill: after the final release, `from v3.0`.

To fill: one line on how the product meets the stakeholder brief (FD §3.1), with a link to the stakeholder and problem decision (ADR 0003). Source: `docs/adr/0003-general-programme.md`, GWS §6.8. Fill: now.

Every figure caption gives: feature and AC IDs, role, starting conditions, brief steps, expected result, actual result and tested version (FD §4.2). A UI screenshot alone does not prove persistence or backend protection, so A.3 and A.6 also show the API request and response.

## A.1 Product completion table {#a-1}

> To fill: one row per feature F-01 to F-17: sprint, contract, Issue and PR, status (complete / partial / not done, with reason), release first shipped, and verified on `v3.0` (yes / no). Requirement statuses are in the results matrix, C.1, page {{page:c-1}}. Source: `docs/features.md` status section, updated to `v3.0`. Fill: after the final release, `from v3.0` (F-16 row after F-16).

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

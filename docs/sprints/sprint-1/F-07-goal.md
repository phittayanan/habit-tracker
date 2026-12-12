# F-07 Goal creation

Sprint 1 contract (Part E, Issue #28). Written before any code. Built only from the merged `docs/srs.md`, `docs/system-sds.md`, `docs/features.md`, `docs/traceability.md` and the ADRs. Where those documents do not settle a point it is listed in section 12; each open point has a proposal and each decided point says where it was decided.

## 1. Identity

| Item | Value |
|---|---|
| Feature | F-07 Goal creation |
| Sprint | 1 |
| Requirements | FR-10; BR-05, BR-06 |
| Related | NFR-02, NFR-03 (checked across features), SRS A-4 (decided on PR #23) |
| Depends on | F-03 (templates exist), F-06 (a Participant can see templates), F-01, F-02 (login and role checks) |
| Needed by | F-08, F-09, F-10 |
| Author / reviewer | projectnewy / phittayanan |
| Status | Draft, review round 1 applied; revised for the template row lock and the decimal rules (Issue #38) |

## 2. Behaviour and workflow

1. A logged-in Participant opens the goals page and presses "+ New goal" (ADR 0049).
2. The form asks for a template (dropdown of active templates), a daily target, a start date and an end date.
3. On Save the API checks the request (section 4). If it passes, one Goal row is stored for the session user and the page shows the new goal.
4. A goal is a daily target on one template, with a start date and an end date (ADR 0010). It has no stored state: Active or Ended is computed from the dates (section 3).

## 3. Business rules

| Rule | Statement | Source |
|---|---|---|
| BR-05 | A Participant has at most one active goal per template. "Active" means not Ended, so a goal that starts in the future counts as active | SRS BR-05; ADR 0010; OP-07.5 |
| BR-06 | A goal is Active until its end date passes, then Ended. The state is computed from dates | SRS BR-06; ADR 0012 |
| Target | `daily_target` is above 0, has at most 2 decimal places, lies within `Decimal(10, 2)` (up to 99,999,999.99), and is not above the template's `max_value`. A number with more than 2 decimal places is refused, never rounded | SRS A-4 (decided on PR #23); SDS 3.2; F-03 OP-03.3, OP-03.4 |
| Dates | `end_date` is on or after `start_date`. A day is a date in Asia/Bangkok | SDS 3.2; ADR 0006 |
| Owner | The goal belongs to the session user. The owner is never read from the request | SDS 2.2, 3.3; GWS §5.2 |
| Template lock | Goal creation locks the template row (`SELECT ... FOR UPDATE`) inside its transaction, before it reads the template's `max_value` and before the BR-05 check. So a template edit (F-04) and a new goal on that template cannot interleave: either the goal is saved and the edit is refused as in use, or the edit is saved first and the goal is checked against the edited range | F-04 OP-04.4 (decided on PR #31); SDS S-6 |

State by date (today is the Asia/Bangkok date): Active when `today <= end_date` (this includes a goal that starts in the future and the end date itself); Ended when `today > end_date`.

## 4. Validation and failure cases

Checks run in this order (SDS 2.2): session (401), role (403), validation (400), rules (409). The status codes for rule rejections follow the SDS proposal S-16, which is still open: `409 ACTIVE_GOAL_EXISTS` follows that proposal, and `400 TARGET_ABOVE_TEMPLATE_MAX` is the code for the decided A-4 rule, which S-16 does not cover (OP-07.6). `400 TARGET_NOT_ABOVE_TEMPLATE_MIN` is the code for the lower limit added by Issue #74 (ADR 0054).

| Case | Result | Error code |
|---|---|---|
| No valid session | 401 | `UNAUTHENTICATED` |
| Caller is a Manager | 403 | `FORBIDDEN` |
| `templateId` missing, not an integer, or no such template | 400 | `VALIDATION_ERROR` (decided, OP-07.1) |
| `dailyTarget` missing, not a number, 0 or negative, with more than 2 decimal places, or above 99,999,999.99 (outside `Decimal(10, 2)`) | 400 | `VALIDATION_ERROR` (decided, F-03 OP-03.3 and OP-03.4) |
| `startDate` or `endDate` missing or not `YYYY-MM-DD` | 400 | `VALIDATION_ERROR` |
| `endDate` before `startDate` | 400 | `VALIDATION_ERROR` |
| `dailyTarget` above the template's `max_value` | 400 | `TARGET_ABOVE_TEMPLATE_MAX` |
| `dailyTarget` not above the template's `min_value` (equal to it or below it) | 400 | `TARGET_NOT_ABOVE_TEMPLATE_MIN` (Issue #74, ADR 0054); message "Daily target must be above the template minimum." |
| The caller already has a goal on this template that is not Ended | 409 | `ACTIVE_GOAL_EXISTS` |

When a request breaks more than one row, the first one in this table is returned: all validation rows (schema, dates) come before the rule rows (`TARGET_ABOVE_TEMPLATE_MAX`, `TARGET_NOT_ABOVE_TEMPLATE_MIN`, `ACTIVE_GOAL_EXISTS`), whatever their order of listing in the request. Example: a target of 30.555 for a template with maximum 24 gets `400 VALIDATION_ERROR` (more than 2 decimal places), not `TARGET_ABOVE_TEMPLATE_MAX`. Example: target 25 for a template with maximum 24 and a missing `startDate` gets `400 VALIDATION_ERROR`, not `TARGET_ABOVE_TEMPLATE_MAX`.

Sprint 2 (Issue #151, ADR 0065): on a `TIME` template a `dailyTarget` with a fraction gets `400 VALIDATION_ERROR` ("Target must be whole minutes."), a validation row, so it comes before the rule rows. On the "+ New goal" form a Time template's target is typed in minutes with the hours-and-minutes form beside the box ("= 7 h"), and the goals page shows a Time target in hours and minutes (ADR 0065 points 3 and 4).

Unknown body fields (for example `participantId` or `userId`) are stripped by the validation schema and do not cause an error (decided, OP-07.7).

Boundaries: a target equal to `max_value` is accepted; a target equal to `min_value` is rejected, and a template whose minimum equals its maximum can take no goal (ADR 0054); `startDate` equal to `endDate` is accepted (a one-day goal); an end date in the past is accepted (the goal is Ended at once; decided, OP-07.2).

Sprint 2: a goal on a retired template gets `409 TEMPLATE_RETIRED`, after all validation rows and before the other rule rows (F-05). Creating a goal also inserts its first `GoalTarget` row in the same transaction (F-14, ADR 0075).

## 5. Permissions

| Caller | Create a goal | List goals |
|---|---|---|
| Anonymous | 401 | 401 |
| Participant | allowed, for self only | own goals only |
| Manager | 403 | 403 |

The request carries no owner. A user or participant ID in the body is stripped, so a Participant cannot create a goal for someone else (checked by TC-20, TC-55 and, across features, TC-33).

## 6. UI behaviour

- **Goals page** (plain page in Sprint 1; SRS A-3): lists the caller's goals and has a "+ New goal" button. Empty state: "No goals yet" with the button visible.
- **New goal form** (ADR 0049): template dropdown (active templates only), daily target (number), start date, end date, Save. The unit of the chosen template is shown next to the target. The default start date is today in Asia/Bangkok, not the browser's local date (BR-02).
- The form may repeat the rules for a faster message, but the API decides.
- A rejected request shows the API's `message` next to the form and keeps what the user typed. While the request runs the Save button is disabled.
- At 375 px and 1280 px wide there is no horizontal scroll, and the form works with the keyboard alone (NFR-05, NFR-06; TC-47, TC-48 run on this screen).

## 7. API

Errors use the body `{ "error": { "code": "...", "message": "..." } }` (ADR 0025). Field names are camelCase in the API (OP-07.3). Decimal values travel as JSON numbers (OP-07.8).

**`POST /api/goals`** (Participant)

Request:
```json
{ "templateId": 3, "dailyTarget": 30, "startDate": "2026-11-10", "endDate": "2026-12-10" }
```
Response 201:
```json
{ "goal": { "id": 12, "templateId": 3, "dailyTarget": 30, "startDate": "2026-11-10",
            "endDate": "2026-12-10", "state": "ACTIVE",
            "template": { "id": 3, "name": "Sleep", "unit": "hours", "minValue": 0, "maxValue": 24 } } }
```
Errors: 400, 401, 403, 409 as in section 4.

**`GET /api/goals`** (Participant): returns `{ "goals": [ ... ] }`, the caller's own goals in the shape above, newest `created_at` first (OP-07.4). F-09 adds a `progress` object to each goal.

## 8. Data

| Layer change | Detail |
|---|---|
| Table `Goal` | `id` integer primary key; `participant_id` not null, reference to User; `template_id` not null, reference to Template; `daily_target` decimal not null; `start_date` date not null; `end_date` date not null; `created_at` timestamp not null (SDS 3.2) |
| Constraints | check `daily_target > 0`; check `end_date >= start_date`. The rule "not above `max_value`" compares two tables, so the service enforces it |
| BR-05 and the template lock | The service locks the template row (`SELECT ... FOR UPDATE`), reads its `max_value`, checks BR-05 and inserts the goal inside one transaction (SDS S-6; F-04 OP-04.4) |
| Decimal columns | All four decimal columns (`min_value`, `max_value`, `daily_target`, `value`) are `Decimal(10, 2)`: 2 decimal places, up to 99,999,999.99 (decided, OP-07.8; F-03 OP-03.4). A number with more than 2 decimal places, or outside that range, is refused with `400 VALIDATION_ERROR` and never rounded (F-03 OP-03.3). Prisma returns `Decimal` as a string by default, so the service converts it to a JSON number |
| Migration | One additive Prisma migration that creates `Goal`. It changes no existing table (the scale for the Template columns is part of F-03's migration) |
| State | Not stored; computed from the dates |

## 9. Acceptance criteria

| AC | Observable outcome |
|---|---|
| AC-07.1 | A Participant who sends a valid request gets 201 and a goal whose `state` is `ACTIVE`; the goal then appears in `GET /api/goals` and is still there after the app restarts |
| AC-07.2 | The stored goal's owner is the session user. Unknown fields such as a user or participant ID in the body are stripped, and the request is accepted |
| AC-07.3 | A second request for the same template while the first goal is not Ended gets 409 `ACTIVE_GOAL_EXISTS`, and no second row is stored |
| AC-07.4 | A new goal is accepted when the earlier goal on the same template is Ended, when the template differs, and when another Participant has an active goal on the same template |
| AC-07.5 | The state is `ACTIVE` on the start day, on the end day, and before the start day; it is `ENDED` the day after the end day |
| AC-07.6 | A missing or invalid `templateId` (missing, not an integer, unknown), a missing or non-numeric `dailyTarget`, a target of 0 or less, a target with more than 2 decimal places or above 99,999,999.99, a missing or badly formatted date, or `endDate` before `startDate` gets 400 `VALIDATION_ERROR` and nothing is stored |
| AC-07.7 | A target above the template's `max_value` gets 400 `TARGET_ABOVE_TEMPLATE_MAX`; a target equal to it is accepted |
| AC-07.8 | A Manager gets 403 `FORBIDDEN` and an anonymous caller gets 401 `UNAUTHENTICATED`; nothing is stored |
| AC-07.9 | The "+ New goal" form creates the goal through the API, shows the rejection message for a rule failure and keeps the typed values |
| AC-07.10 | Goal creation locks the template row: while another transaction holds a `FOR UPDATE` lock on that template, `POST /api/goals` waits and completes only after the lock is released, and then reads the template's values as they are at that moment |
| AC-07.11 | A target equal to the template's `min_value`, or below it, gets 400 `TARGET_NOT_ABOVE_TEMPLATE_MIN` and nothing is stored; a target 0.01 above the minimum is accepted. On a template whose minimum is 0 the rule changes nothing (Issue #74, ADR 0054) |
| AC-07.12 | (Sprint 2) On a `TIME` template a target with a fraction gets `400 VALIDATION_ERROR` and nothing is stored; a whole-minute target inside the rules is accepted |
| AC-07.13 | (Sprint 2) For a Time template the "+ New goal" form shows the typed minutes as hours and minutes beside the target box, and the goals page shows the target in hours and minutes |
| AC-07.14 | (Sprint 3, ADR 0113) On "+ New goal", Save is the main button (filled green) and Cancel the secondary one (white with a border, never green). Test: TC-184 in the F-03 contract |
| AC-07.15 | (v3.2, ADR 0114 OQ-4) Every goal on the goals page, the goal page, the day box or panel and the List shows an icon the app chooses from its template name with the OQ-4 table: any case, a keyword matching at the start of a word, the first matching row wins ("Drink water" gives glass-water, "Morning run" activity, "Bedtime" moon). A name with no match, a Thai name included, shows its first letter in capitals. The icon is hidden from screen readers. Nothing is stored and no API changes. Tests: TC-186, TC-201 |

## 10. Test specification

Dates in tests (decided on PR #29, OP-07.9): `D` is today in Asia/Bangkok. Tests that go through the running server use dates relative to `D` (for example `D+1`), so the server needs no clock hook. Unit tests of the rule code pass `today` as an argument.

| Test | AC | Level | Precondition / input | Action | Expected result |
|---|---|---|---|---|---|
| TC-20 | AC-07.1, AC-07.2 | API | Participant A logged in; template T (min 0, max 24); the body also carries `"participantId": 99` | `POST /api/goals` with valid data (start `D`, end `D+30`); restart the app; `GET /api/goals` | 201; goal returned with `state` ACTIVE; listed after the restart; stored owner is A, not 99 |
| TC-21 | AC-07.3 | API | A has an active goal on T | `POST /api/goals` for T again | 409 `ACTIVE_GOAL_EXISTS`; A's goal count on T is still 1 |
| TC-22 | AC-07.5 | Unit | `today` passed as an argument; goal start 2026-11-10, end 2026-11-12 | Compute the state for today = 11-09, 11-10, 11-12, 11-13 | ACTIVE, ACTIVE, ACTIVE, ENDED |
| TC-53 | AC-07.6, AC-07.8 | API | A logged in; template T | Send each bad body: no `templateId`, `templateId` "abc", `templateId` 99999, no `dailyTarget`, `dailyTarget` "abc", `dailyTarget` 0, `dailyTarget` -1, `dailyTarget` 10.555, `dailyTarget` 100000000, bad date format, missing dates, end before start. Then send a valid body as Manager and with no session | Every bad body gets `400 VALIDATION_ERROR`; Manager gets `403 FORBIDDEN`; anonymous gets `401 UNAUTHENTICATED`; no row is stored in any case |
| TC-54 | AC-07.6, AC-07.7 | API and unit | Template max 24 | Send target 24, then 24.5, then 30.555, then target 25 with no `startDate` | 24 accepted (201); 24.5 gets `400 TARGET_ABOVE_TEMPLATE_MAX`; 30.555 gets `400 VALIDATION_ERROR` (more than 2 decimal places; validation wins over the rule); the combined case (25, no `startDate`) gets `400 VALIDATION_ERROR`; nothing is stored for the last three |
| TC-55 | AC-07.2, AC-07.4 | API | A has an Ended goal G1 on T1 (end `D-1`); B has an **active** goal on T1 | A creates a goal on T1; A creates a goal on T2; the body of one request carries B's ID | Both of A's requests accepted (201); stored owner is A, never B |
| TC-60 | AC-07.9 | Browser | A logged in; T exists | Open the form, submit a valid goal, then submit a second goal on T | The first goal appears; the second shows the API message and keeps the typed values |
| TC-74 | AC-07.10 | API and database | A logged in; template T (min 0, max 24) | In the test, open a database transaction that runs `SELECT id FROM "Template" WHERE id = T FOR UPDATE` and keep it open. Start `POST /api/goals` for T (target 20, start `D`, end `D+30`) without waiting. After 500 ms check whether the request has finished. Update T's `max_value` to 10 inside the open transaction, then commit it | While the lock is held the request has not finished. After the commit it finishes with `400 TARGET_ABOVE_TEMPLATE_MAX` for a target of 20, because it read the template after the commit; no goal is stored |
| TC-78 | AC-07.11 | API and unit | A logged in; template T (min 10, max 100); template S (min 0, max 24) | `POST /api/goals` for T with target 10, then 5, then 0.01, then 10.01; unit: the rule function with the same values; `POST /api/goals` for S with target 0, then 0.01 | T: 10, 5 and 0.01 each get `400 TARGET_NOT_ABOVE_TEMPLATE_MIN` and nothing is stored; 10.01 is accepted (201). S: 0 gets `400 VALIDATION_ERROR` (target must be above 0), 0.01 is accepted (201) |
| TC-128 | AC-07.12 | API | A logged in; `TIME` template "Sleep" (0 to 720) | `POST /api/goals` with target 420.5, then 420 | 420.5 gets `400 VALIDATION_ERROR` with nothing stored; 420 gets 201 |
| TC-131 | AC-07.13, AC-08.21 | Browser | A logged in; `TIME` template "Sleep" (0 to 720) | "+ New goal" on "Sleep", type target 420, read the hint, Save; on the goals page type 430 in the record box, read the hint, Save; read the entry and the day total | Hint "= 7 h"; target shown "7 h"; record hint "= 7 h 10 min"; the entry and "Day total: 7 h 10 min" in hours and minutes |
| TC-186 | AC-07.15 | Browser | A has goals on templates "Water" and "Yoga", each with an entry today | Read the day card (panel at 1280 px, pop-up at 375 px), the List, the goals page and each goal page | "Water" shows the glass-water icon and "Yoga" shows "Y"; each icon is hidden from screen readers |
| TC-201 | AC-07.15 | Unit | The icon function | Each keyword of the OQ-4 table in lower, upper and mixed case; "Unread"; "Read while walking"; "Bedtime"; "Yoga"; a Thai name; an empty name | Each keyword gives its row's icon; "Unread" gives "U" (a keyword inside a word does not match); two matches give the first row (book-open); "Bedtime" gives moon; "Yoga" gives "Y"; a Thai name gives its first letter; an empty name gives no letter |

## 11. Definition of done

- Every AC above has at least one test in section 10, written first and seen failing, then passing; the command, counts and tested commit are recorded.
- The migration is additive and applies on a clean database; the seed still runs twice without error.
- The rules (BR-05, BR-06, target and date checks) are unit tested; coverage of the rule code meets NFR-08.
- The template lock is in the same transaction as the BR-05 check, and TC-74 proves that goal creation waits for a lock on the template row.
- Contract, `docs/traceability.md` rows (AC, Test ID, Issue and PR) and the README setup are current; open points are disclosed.
- The PR is reviewed by the teammate with a specific check, and merged into `staging`.

## 12. Open points and decisions

| ID | Point | Status and answer |
|---|---|---|
| OP-07.1 | Code for an unknown `templateId` | Decided on PR #29 (review question Q7): 400 `VALIDATION_ERROR` |
| OP-07.2 | A goal with an end date already in the past | Decided on PR #29 (Q6): allowed; the goal is Ended at once |
| OP-07.3 | API field names in camelCase against the snake_case columns | Decided: camelCase in JSON, mapped by Prisma. Accepted by projectnewy on PR #41 (https://github.com/phittayanan/habit-tracker/pull/41#issuecomment-6724823769) |
| OP-07.4 | Order of `GET /api/goals` | Decided: newest `created_at` first (ADR 0014 covers the entry list, not this list). Accepted by projectnewy on PR #41 (https://github.com/phittayanan/habit-tracker/pull/41#issuecomment-6724823769) |
| OP-07.5 | Does a goal that starts in the future count as active for BR-05 | Decided on PR #29 (Q4): yes, not Ended counts as active |
| OP-07.6 | Code for a target above the template maximum (A-4); SDS S-16 does not cover it | Decided: 400 `TARGET_ABOVE_TEMPLATE_MAX`. Accepted by projectnewy on PR #41 (https://github.com/phittayanan/habit-tracker/pull/41#issuecomment-6724823769) |
| OP-07.7 | Unknown body fields (for example `participantId`): ignore or refuse. SDS 4.3 leaves it to the first contract | Decided on PR #29 (Q3): stripped, the request is accepted. Applies to every Sprint 1 contract |
| OP-07.8 | Decimal scale and precision for `min_value`, `max_value`, `daily_target` and `value` (SDS S-2); what happens to a number with more than 2 decimal places | Decided on PR #29 (Q8): 2 decimal places for all four; JSON numbers. Precision `Decimal(10, 2)` and the refusal of extra places with `400 VALIDATION_ERROR`, never rounding: decided in F-03 (OP-03.3, OP-03.4, PR #31 review) and applied here by Issue #38 |
| OP-07.9 | How tests fix "today" | Decided on PR #29 (Q2): dates relative to the real Bangkok today for tests through the server; unit tests pass `today` as an argument |
| OP-07.10 | Goal creation and a template edit racing on the same template (F-04 OP-04.4) | Decided in F-04 (PR #31 review) and applied here by Issue #38: goal creation locks the template row inside its transaction (AC-07.10, TC-74) |
| OP-07.11 | The end-to-end race, a `PATCH /api/templates/:id` and a `POST /api/goals` at the same time, can only be run once F-04 exists, which is built after F-07 | Open (proposal): TC-74 proves the lock now. The F-04 contract gets the two-request test when F-04 is built, with either order valid: goal first, then the edit is refused as in use; edit first, then the goal is validated against the edited range and saved or refused (`TARGET_ABOVE_TEMPLATE_MAX`) according to that range. What the lock rules out is validating against a stale range |

## 13. Revision history

| Date | Change | Approved by |
|---|---|---|
| 2026-11-07 | First draft (Issue #28) | pending |
| 2026-11-07 | Review round 1 (PR #29): codes in TC-53, active B goal in TC-55, test dates relative to the Bangkok today, S-16 note and OP-07.6, unknown fields stripped (OP-07.7), decimal scale (OP-07.8), order of the goals list, decisions Q4, Q6, Q7 recorded | pending (partner re-check) |
| 2026-11-08 | Revision for Issue #38 (before the code is built): template row lock in goal creation (AC-07.10, TC-74, OP-07.10, OP-07.11); `dailyTarget` with more than 2 decimal places or outside `Decimal(10, 2)` is `400 VALIDATION_ERROR` (sections 3, 4, 8, AC-07.6, TC-53, TC-54, OP-07.8); validation wins over `TARGET_ABOVE_TEMPLATE_MAX` ; review round 1: validation rows before rule rows with a combined case in TC-54, OP-07.11 allows both serial orders | pending (partner review of the Issue #38 PR) |

| 2026-11-08 | Issue #40 implementation evidence: owner-confirmed existing API behaviors, Goal tests-first history, local validation and remaining human review recorded in section 14; requirements unchanged | phittayanan (owner-only implementation authorization); teammate implementation review pending |
| 2026-11-10 | Issue #56: recorded projectnewy's acceptance of OP-07.3, OP-07.4, OP-07.6 and the ownership change (section 12, section 14); behaviour and requirements unchanged | projectnewy accepted on PR #41 (https://github.com/phittayanan/habit-tracker/pull/41#issuecomment-6724823769) |
| 2026-11-14 | Issue #74: a target must also be above the template's `min_value` (section 4 error table and boundaries, AC-07.11, TC-78); SRS A-4 revised; decided in ADR 0054 | projectnewy decided on 2026-11-14; phittayanan agreed in his review of PR #95 (https://github.com/phittayanan/habit-tracker/pull/95) |
| 2026-11-27 | Issue #151, ADR 0064 and ADR 0065: template kind (Count or Time) and whole minutes for Time; section 4 note; AC-07.12; TC-128 | pending (reviewer projectnewy) |
| 2026-11-27 | Review of PR #167 ([review of d4c72cb](https://github.com/phittayanan/habit-tracker/pull/167#pullrequestreview-6087108343)): Time target typed in minutes with an hours-and-minutes hint and shown in hours and minutes (AC-07.13, TC-131; ADR 0065 points 3 and 4) | pending (reviewer projectnewy) |
| 2026-11-27 | Issue #150: retired-template refusal and first target version (section 4) | pending (reviewer phittayanan) |
| 2026-12-12 | Issue #247, ADR 0113 (screen review of the v3.1 candidate; CSS only): AC-07.14; TC-184 (test row in the F-03 contract) | pending (reviewer projectnewy) |
| 2026-12-12 | Issue #260 (B3), ADR 0114 OQ-4: AC-07.15 (goal icon from the template name); TC-186, TC-201 | pending (reviewer projectnewy) |

## 14. Implementation evidence — Issue #40

Implementation follows the merged contract and this session's owner-approved Issue #40. [Goal implementation evidence](../../goal-implementation-evidence.md) records the contract → failing tests → implementation history, AC/test mapping, exact commands/counts, tested revisions, concurrency proof, screenshot comparison and limitations. The owner confirmed the specified OP-07.3/4/6 behaviors for this implementation. On 2026-11-08 projectnewy accepted OP-07.3, OP-07.4 and OP-07.6 and the ownership change (phittayanan built F-07, projectnewy reviews and merges) in a re-review comment on PR #41 (https://github.com/phittayanan/habit-tracker/pull/41#issuecomment-6724823769); that comment replaces the earlier "unverified" status. The same comment accepts the template row lock for Sprint 1. This does not alter the earlier review history or resolve OP-07.11's future F-04 race test. Human implementation review and merge remain pending.

Implementation PR: https://github.com/phittayanan/habit-tracker/pull/41. A substantive teammate review has been requested; approval and merge are pending.

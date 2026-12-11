# Features

Part B of Deliverable 1 (Issue #5). Each feature groups SRS requirements (`docs/srs.md`); its sprint comes from the SRS. Nothing here adds a requirement or moves scope. Requirement-to-test mapping is in `docs/traceability.md`. Where the SRS and ADRs do not settle a point, it is listed under "Open points" for the students.

## Feature List

| ID | Feature | Description | Requirements | Depends on | Sprint |
|---|---|---|---|---|---|
| F-01 | Login, logout and session | A seeded user logs in and out. The session is a database row with an HTTP-only cookie, ends after 8 hours, and the user can retrieve who they are. | FR-01, FR-02, FR-03, FR-04, NFR-01, NFR-04 | none | 1 |
| F-02 | Role layout and endpoint protection | One layout for everyone; menu items follow the role. Every protected endpoint is checked on the backend: 401 without a session, 403 for the wrong role. | FR-22, NFR-02 | F-01 | 1 |
| F-03 | Template creation and Manager list | A Manager creates a template (name, unit, minimum, maximum) and sees the template table with New and Edit actions (no Retire control in Sprint 1). | FR-05, FR-06, BR-03 (minimum below maximum) | F-01, F-02 | 1 |
| F-04 | Template edit | A Manager edits a template only while no goal uses it. | FR-07, BR-08 (edit part) | F-03, F-07 | 1 |
| F-05 | Template retire | A Manager retires a template; the Retire control appears in the table with this feature. It leaves the new-goal list; existing goals continue. | FR-08, BR-08 (retire part) | F-03, F-07 | 2 |
| F-06 | Participant template view and write refusal | A Participant sees active templates read-only. A Participant's create, edit or retire request is refused with 403. | FR-09, FR-23, BR-09 | F-01, F-02, F-03 | 1 |
| F-07 | Goal creation | A Participant creates a goal on a template with a daily target and start and end dates. One active goal per template; the state (Active or Ended) is derived from dates. | FR-10, BR-05, BR-06 | F-03, F-06 | 1 |
| F-08 | Daily entry recording | A Participant records a day's value. A day may hold several entries. Date, value-range and day-total rules are enforced on the backend with clear messages (ADR 0061). | FR-11, BR-01, BR-02, BR-03, BR-04, BR-06 | F-07 | 1 |
| F-09 | Progress (days met) | A Participant sees days met out of days so far for a goal. | FR-12, BR-07 | F-08 | 1 |
| F-10 | Participant data privacy | A Participant sees only their own goals, entries and progress. Another Participant and any Manager are refused. | FR-13, FR-14, BR-10, NFR-03 | F-01, F-07, F-08 | 1 |
| F-11 | Month calendar and side panel | After login a Participant sees this month's calendar, and a side panel (desktop) or centre box (phone) for the chosen day with each goal's input by template kind and a typed number (no streak until Sprint 3, F-16; decided on PR #23). Needs the template kind, Count or Time (ADR 0064; F-03 revision). | FR-15 | F-08, F-09 | 2 |
| F-12 | Calendar day colours | Each calendar day is green, yellow, red or grey. | FR-16, BR-15 | F-11 | 2 |
| F-13 | Entry edit and delete | A Participant edits or deletes an entry on any day inside the goal period; progress is recomputed. | FR-17, BR-11 | F-08, F-09 | 2 |
| F-14 | Goal change | A Participant changes a goal's target from today on; earlier days keep the old target. | FR-18, BR-12 | F-07, F-09 | 2 |
| F-15 | Calendar and List history | A Participant switches between Calendar and List; the list shows the month's records newest first. | FR-19 | F-11 | 2 |
| F-16 | Streaks | The current streak shows next to each goal; the best streak shows on the goal's detail page. | FR-20, BR-13 | F-08, F-13 | 3 |
| F-17 | Stored reminder | A Participant stores a reminder time and weekdays per goal. The app shows them and sends nothing. | FR-21, BR-14 | F-07 | 3 |

Every FR-01 to FR-23 appears in exactly one feature. Every BR-01 to BR-15 appears in at least one; BR-03, BR-06 and BR-08 are shared by the rows shown.

## Status at `v2.1`

Issue #161, read 2026-11-28. States: **planned** (contract only), **in progress** (code Issue started, not merged), **implemented** (merged into `staging`), **tested** (its planned tests pass on the version named), **accepted** (in a tag on `main` whose release PR the other student approved). Test results per requirement: `docs/traceability.md`, "Results at `v2.1`". Sprint 2 and Sprint 3 detail: `docs/deliverable-2/status.md`.

| Feature | Sprint | Contract | Build Issue and PR | State at `v2.1` | Accepted in |
|---|---|---|---|---|---|
| F-01 Login, logout and session | 1 | `sprints/sprint-1/` (#30) | #32, PR #34 | accepted | `v1.0`; NUL-username fix `v1.4` |
| F-02 Role layout and endpoint protection | 1 | `sprints/sprint-1/` (#30) | #32, PR #34 | accepted | `v1.0` |
| F-03 Template creation and Manager list | 1; kind 2 | `sprints/sprint-1/` (#30); kind #151 | #36, PR #37; kind #168, PR #173 | accepted | `v1.0`; kind `v2.0` |
| F-04 Template edit | 1; kind 2 | `sprints/sprint-1/` (#30); kind #151 | #53, PR #54; kind #168, PR #173 | accepted | `v1.0`; kind `v2.0` |
| F-05 Template retire | 2 | `sprints/sprint-2/F-05-template-retire.md` (#150) | #152, PR #179 | accepted | `v2.0` |
| F-06 Participant template view and write refusal | 1 | `sprints/sprint-1/` (#30) | #36, PR #37 | accepted | `v1.0` |
| F-07 Goal creation | 1; Time target 2 | `sprints/sprint-1/` (#28); kind #151 | #40, PR #41; kind #168, PR #173 | accepted | `v1.0`; TC-78 rule `v1.3`; Time target `v2.0` |
| F-08 Daily entry recording | 1; Time value 2 | `sprints/sprint-1/` (#28); kind #151 | #42, PR #43; several per day #140, PR #146; kind #168, PR #173 | accepted | `v1.0`; several per day `v1.5`; Time value `v2.0` |
| F-09 Progress (days met) | 1 | `sprints/sprint-1/` (#28) | #44, PR #51 | accepted | `v1.0` |
| F-10 Participant data privacy | 1 | `sprints/sprint-1/` (#28) | #44, PR #51 | accepted | `v1.0` |
| F-11 Month calendar and side panel | 2 | `sprints/sprint-2/F-11-month-calendar.md` (#151) | #155, PR #180 | accepted | `v2.0` |
| F-12 Calendar day colours | 2 | `sprints/sprint-2/F-12-day-colours.md` (#151) | #156, PR #185 | accepted | `v2.0` |
| F-13 Entry edit and delete | 2 | `sprints/sprint-2/F-13-entry-edit-delete.md` (#150) | #154, PR #184 | accepted | `v2.0` |
| F-14 Goal change | 2 | `sprints/sprint-2/F-14-goal-change.md` (#150) | #153, PR #176 | accepted | `v2.0` |
| F-15 Calendar and List history | 2 | `sprints/sprint-2/F-15-calendar-list.md` (#151) | #156, PR #185 | accepted | `v2.0` |
| F-16 Streaks | 3 | `sprints/sprint-3/F-16-streaks.md` (#157, OP-16.4 in #205) | #205, PR pending | **built, in review** | not released |
| F-17 Stored reminder | 3 | `sprints/sprint-3/F-17-stored-reminder.md` (#157) | #158, PR #183 | accepted | `v2.1` |

"Accepted" here is the team's release acceptance. No outside user test has run on `v2.0` or `v2.1`.

## Cross-cutting requirements

These NFRs apply to many features or to the system as a whole. Each links to the features it constrains or to a named system responsibility, with the sprint that sets it up and the sprint that verifies it.

| NFR | Linked to | Set up in | Verified in |
|---|---|---|---|
| NFR-01 Password hashing | F-01 | 1 | 1 |
| NFR-02 401 and 403 coverage | F-02 (all features with endpoints) | 1 | 1; rechecked on each later endpoint |
| NFR-03 Cross-account privacy | F-10 (all goal and entry endpoints) | 1 | 1; rechecked in 2 and 3 |
| NFR-04 Session cookie and expiry | F-01 | 1 | 1 |
| NFR-05 Phone and desktop width | Sprint 1 screens of F-03, F-04, F-06, F-07, F-08, F-09; later screens of F-11 to F-17; button roles and whole words on the F-03, F-04, F-05 and F-07 screens (ADR 0113, #247) | 1 | 1 for Sprint 1 screens; 2 and 3 for later screens; 3 for ADR 0113 (TC-182 to TC-184) |
| NFR-06 Keyboard and non-colour signal | Same screens as NFR-05; calendar markup of F-12 | 1 | 1 for Sprint 1 screens; 2 and 3 for later screens |
| NFR-07 Clean-clone setup | System responsibility: setup commands and documentation | 1 | 1 (documented); timed run in Lab 5 |
| NFR-08 Rule unit tests and coverage | F-07, F-08, F-09 (rule code for BR-01 to BR-07) | 1 | 1; hardening in 3 |
| NFR-09 Tests in CI | System responsibility: CI | 1 (local) | CI from Lab 5 |

## Acceptance Criteria

Acceptance criteria (AC) are not written here; each feature's AC are in its contract, with stable AC IDs and planned test IDs: Sprint 1 in `docs/sprints/sprint-1/`, Sprint 2 in `docs/sprints/sprint-2/`, Sprint 3 in `docs/sprints/sprint-3/`. Every feature F-01 to F-17 has a contract at `v2.1`. The AC column of `docs/traceability.md` lists them.

## Open points for the students

Nothing below is decided. Each needs an answer from the students (or the TA).

- **O-1 Feature grouping.** The SRS fixes requirements and sprints, not features. The grouping in F-01 to F-17 is a proposal to confirm or change; for example whether F-03 and F-04 are one feature, and whether F-11 and F-12 are one.
- **O-2 Feature ID scheme.** `F-nn` is used here. Confirm, or name another scheme (it would also fix the branch and Issue naming per feature).
- **O-3 Test ID scheme and AC.** Test IDs `TC-nn` in `docs/traceability.md` are provisional names only. The Part E test specification should set final IDs and the AC they cover.
- **O-4 Retire control in Sprint 1. Resolved (owner, 2026-11-07): hide.** In Sprint 1 the Manager template table shows no Retire control; it appears with FR-08 in Sprint 2. FR-06 in `docs/srs.md` was corrected to match (one wording change).
- **O-5 SRS: FR-23 and retire.** FR-23 is Sprint 1 and covers create, edit and retire, but retire does not exist until Sprint 2. In Sprint 1 only create and edit refusals can be tested; the retire refusal is tested in Sprint 2 (TC-19).
- **O-6 Feature F-04 depends on F-07.** "Refused once a goal uses it" needs a goal to exist, so the F-04 test needs F-07 built in the same sprint. Sprint 1 order is a Part D matter, not decided here.
- **O-7 Sprint 1 completion of BR-04.** A-11 (SRS) already lists the Sprint 1 limit on correcting a same-day entry. The feature F-08 inherits it; no change here.
- **O-8 Open points from the SRS** (A-1 to A-11, T-1 to T-10) still apply to the features they affect: A-1 (days so far) to F-09; A-2 to F-03, F-04, F-05; A-3 to F-11, F-12; A-4 (decided on PR #23) to F-07; A-5 to F-05, F-06; A-10 to F-16.

## v3.2 acceptance criteria (ADR 0114)

Issue #256. The `v3.2` user interface of [ADR 0114](adr/0114-v32-ui.md), built in Issues A and B ([`v32/build-issues.md`](v32/build-issues.md)). A **changed** row replaces, for `v3.2`, the contract AC of the same ID; a **new** row adds an ID that follows the contract's last one. Until each contract is updated, the row here wins. Tests: `docs/traceability.md`, "v3.2 tests". Reference screens: `docs/v32/design/pages/`. "OQ-n" points to a question of the spec draft, answered by phittayanan on 2026-12-12 (ADR 0114, "Answered questions").

| AC | Feature | Kind | v3.2 criterion | Tests |
|---|---|---|---|---|
| AC-01.11 | F-01 | new | (v3.2) The login password box has a "Show" button with `aria-pressed="false"`; pressing it shows the password as text, sets `aria-pressed="true"` and reads "Hide"; pressing again hides it. Submitting works in both states | TC-185 |
| AC-07.15 | F-07 | new | (v3.2) Every goal on the goals page, the goal page, the day box or panel and the Today list shows an icon the app chooses from its template name with the table of ADR 0114 OQ-4: any case, a keyword matching at the start of a word, the first matching row wins (for example "Drink water" → glass-water, "Morning run" → activity, "Bedtime" → moon). A name with no match, a Thai name included, shows its first letter in capitals. The icon is hidden from screen readers. Nothing is stored and no API changes | TC-186, TC-201 |
| AC-08.17 | F-08 | changed | (v3.2) The goal page (not the goals page) and `GET /api/goals/:id/entries` show every entry of a day in the order of section 7, grouped by day newest first, each past day with its full date, "✓ met" or "✕ not met" and "Day total x / y <unit>"; today's group shows only "Day total x / y <unit>", with no "met" or "not met" and no ✓ or ✕ sign (AC-12.6); five days show at first and "Show earlier days" shows more (OQ-6: the goals page has no entry list) | TC-130, TC-197 |
| AC-08.22 | F-08 | new | (v3.2) "Add for another day" on the goal page opens a form with the day (today or earlier, from the goal's start; the hint names the first day), the amount with the template range hint, Save and Cancel. The entry rules and messages of AC-08.1 to AC-08.21 hold; after Save the goal page shows the entry. This is the only form for another day (OQ-6) | TC-198 |
| AC-09.7 | F-09 | changed | (v3.2) The goal page shows "Days met N of M" for the goal, with the same numbers as the API | TC-187 |
| AC-09.11 | F-09 | new | (v3.2) The goal page shows "Met rate" as days met divided by days so far, rounded to a whole percent ("73 %"); today counts, as in the API's `daysSoFar`; 0 % only when `daysSoFar` is 0 | TC-187 |
| AC-09.12 | F-09 | new | (v3.2) The goals page shows "4 active · 0 met today" and, per goal, a card (phone) or table row (desktop) with the icon, name, period, today's total / target with a bar, a 12-day strip (today and the 11 days before; each past day met, below target or nothing, told apart by a sign or word as well as colour; today neutral, with no colour or sign, as on the calendar), "N of 12 days met", the current streak and "Best N". The whole card, or the row's open control, goes to the goal page. No entry list, record form, Change target or reminder controls remain on the goals page: it shows cards only (OQ-3, OQ-6) | TC-188 |
| AC-09.13 | F-09 | new | (v3.2) `GET /api/goals` gives, per goal, today's total, the 12-day history (today and the 11 days before, each day's total and whether it met its target) and `bestStreak`, read-only and computed from the stored entries and targets, with no schema change; `v3.1` lacks all three. Owner-only as AC-10.1; anonymous 401, Manager 403 | TC-189 |
| AC-11.6 | F-11 | changed | (v3.2) A goal card in the day box or panel, on the goal page and in the Today list has "+1 <unit>" (accessible name "Add 1 glass to Water") that saves one entry of 1 for that day at once, with no Done step. It is disabled, with "(day maximum reached)" in its name, when less than 1 still fits. Only a goal whose template is Count with a minimum of at most 1 and a maximum of at most 100 gets "+1"; any other goal, every Time goal included, shows "Add" (accessible name "Add an amount to Walking"), which opens the amount field (OQ-1). No − / + counter remains | TC-113 |
| AC-11.7 | F-11 | changed | (v3.2) A Time goal has no 15-minute bar and no "+1"; "Add" opens the hour and minute boxes of AC-11.8 (OQ-1, OQ-2) | TC-114 |
| AC-11.8 | F-11 | changed | (v3.2) "Other amount" (or "Add") opens the typed amount field of ADR 0066 with Save and Cancel and the hint "Each entry 1 – 12 glasses · up to 12 glasses in a day"; it saves an exact amount (Count: up to 2 decimals; Time: the hour and minute boxes of ADR 0066, stored as whole minutes, OQ-2); a rejected save shows the API message and keeps the amount. "Other amount" is disabled when less than 1 still fits | TC-115 |
| AC-11.9 | F-11 | changed | (v3.2) Closing the box with a typed amount not yet saved asks "Discard …?" (ADR 0067); "Keep editing" keeps it, "Discard" closes without saving. A one-tap save leaves nothing unsaved, so the box then closes at once | TC-116 |
| AC-11.10 | F-11 | changed | (v3.2) After a save, the card's total, entries, ring and next-step text update without a reload; a past day's sign and calendar colour update too, while today keeps no colour or sign and updates "x of y met" (AC-12.6) | TC-117 |
| AC-11.13 | F-11 | changed | (v3.2) After login a Participant is on `/calendar`; the menu shows "Calendar", "Goals", "Templates"; "Goals" opens the goals page of AC-09.12. The Sprint 1 checks of progress, the entry list, day totals and the record form run on the goal page (AC-08.17, AC-08.22, AC-09.7); only the steps that reach them change. A Manager on `/calendar` sees "This page is not available for your role." | TC-130 |
| AC-11.14 | F-11 | changed | (v3.2) As the F-11 contract's AC-11.14 (phone menu at the bottom, the day box as a bottom sheet, no horizontal scroll at 375 px, the 600 px rule), except that an entry row in the box shows the value and one "Edit" button only, with no "Delete" | TC-179 |
| AC-11.17 | F-11 | new | (v3.2) After a one-tap save a message "Added 1 glass to Water" with "Undo" shows in an element with `role="status"`. It stays, with no timeout, until the next action or until the Participant leaves the page; then Undo is gone and the entry stays. A second "+1" replaces the message, and Undo then removes only the latest "+1" entry. "Undo" deletes that entry and shows "Removed 1 glass from Water". The total, ring, next-step text, streak and the colour of a past day update without a reload | TC-190 |
| AC-11.18 | F-11 | new | (v3.2) Under each goal's total: below the target "3 glasses to your target · up to 10 more today" ("that day" for a past day; Time in hours and minutes); at or above it "✓ Target met · up to 2 more today"; at the day maximum "✓ Target met · day maximum reached". The day box or panel header shows "x of y met" for the day | TC-191 |
| AC-11.19 | F-11 | new | (v3.2) Below 600 px a "Today" list sits under the calendar: the heading with today's short date and "x of y met", then one row per goal active today with its icon, name, total / target and its "+1 <unit>" or "Add" button. Pressing a row opens today's sheet with that goal open. At 600 px and wider there is no Today list (the side panel shows today) | TC-192 |
| AC-11.20 | F-11 | new | (v3.2) Every date a Participant sees is in words, never `2026-12-12`: the panel heading "Saturday 12 December", List days "Sat 12 Dec 2026", entry groups "Sat 12 Dec", a goal's period "21 Nov 2026 – 31 May 2027"; accessible names that held an ISO date use the same words | TC-193 |
| AC-11.21 | F-11 | new | (v3.2) Every screen uses the tokens of `docs/v32/design/tokens.css` and the Inter font (400 and 600) served from the app's own origin; loading any page makes no request to another host. Motion is short and, with reduced motion set, nothing moves. AC-11.15's contrast and shade rules still hold | TC-194, TC-180 |
| AC-12.3 | F-12 | changed | (v3.2) Saving an entry on a past day changes that day's colour and sign when the state changes; on today it changes "x of y met" and no colour | TC-117 |
| AC-12.6 | F-12 | changed | (v3.2) Today's day box and today's List row show no colour and no sign while the day runs; the accessible name says "today" and "x of y met". The next day the date shows its state as for any past day. The API still returns today's live state; only the screen is neutral (OQ-5) | TC-195, TC-49, TC-124 |
| AC-13.8 | F-13 | changed | (v3.2) On the goal page each entry has only "Edit". "Edit" opens the "Edit entry" dialog: the goal and full date, the amount filled in, Save, Cancel and, at its foot, "Delete entry". "Delete entry" asks "Delete this entry?" ("2 glasses on Sat 12 Dec 2026 will be removed from Water. The day total, the colour and the streak are worked out again.") with "Delete entry" and "Keep entry"; Escape keeps it. AC-13.1 to AC-13.7 and ADR 0110 still hold | TC-149 |
| AC-13.9 | F-13 | changed | (v3.2) The day box and panel do the same as AC-13.8, and a past day's colour updates | TC-150, TC-179 |
| AC-14.9 | F-14 | changed | (v3.2) The goal page's "Daily target" row shows the current target and links to its own page `/goals/:id/target` (OQ-3): a target box with the unit, the range hint, "The new target applies from today on. Earlier days keep the old target, so their colours do not change.", Save and Cancel. Save applies the change as AC-14.1 to AC-14.5 and returns to the goal page; Cancel returns with nothing changed; a refused save shows the API message and keeps the typed value. A direct visit or reload shows the page; an unknown or other user's goal shows "Goal not found."; on an ended goal the row has no link, but a direct visit opens the page and Save shows the API's `GOAL_ENDED` message; `/goals/abc/target` shows "Goal not found." 375 px and 1280 px, keyboard only | TC-158, TC-159, TC-199 |
| AC-16.7 | F-16 | changed | (v3.2) The goals page shows each goal's current streak (flame, "5 days") and "Best 5" (AC-09.12); the goal page shows the streak card (AC-16.10), also on a direct visit or reload of `/goals/:id`. An ended goal shows no current streak | TC-42, TC-164 |
| AC-16.10 | F-16 | new | (v3.2) The streak card shows a flame (lit while the current streak is above 0), "Current streak 5 days", a bar of current against best (full when current ≥ best), "Best 5 days" and one line: "Meet today's target to start a streak." (current 0); "Meet today's target to set a new best of 6 days." (current = best, today not met); "New best. Keep it going tomorrow." (current = best, today met); "Meet today's target to make it 3 days." (below best, today not met); "2 more days to beat your best." (below best, today met). "1 day" in the singular | TC-196 |
| AC-16.11 | F-16 | new | (v3.2) The goal page `/goals/:id` shows, in this order: the icon, name, period and kind; today (ring, total / target, AC-11.18 text, AC-11.6 and AC-11.8 buttons, range hint); "Days met" and "Met rate"; the streak card; the "Daily target" and "Reminder" rows; the entries (AC-08.17) with "Add for another day". An ended goal shows "This goal has ended." instead of the check-in buttons and "Add for another day"; its entries can still be edited (AC-13.1). "Goals" leads back. AC-16.7's not-found and wrong-role rules hold | TC-197 |
| AC-17.8 | F-17 | changed | (v3.2) The goal page's "Reminder" row shows "08:00 · Mon to Fri" or "Off" and links to its own page `/goals/:id/reminder` (OQ-3): Reminder On / Off, the time, the weekdays Mon to Sun, "The app stores and shows the reminder. It sends nothing.", Save and Cancel. Saving On with a time and at least one day stores the reminder (AC-17.1, AC-17.2, AC-17.4, AC-17.5); saving Off removes it (AC-17.3), as "Remove reminder" did, and works also on an ended goal; On is refused on an ended goal with the API message. Save returns to the goal page; Cancel changes nothing. A direct visit or reload shows the page; an unknown or other user's goal shows "Goal not found." 375 px and 1280 px, keyboard only; the app still sends nothing | TC-173 to TC-175, TC-200 |

# F-11 Month calendar and day box

Sprint 2 contract (Deliverable 2 Part B, [Issue #151](https://github.com/phittayanan/habit-tracker/issues/151)). Written before any code. Built from the merged `docs/srs.md`, `docs/system-sds.md`, `docs/features.md`, `docs/traceability.md`, the Sprint 1 contracts and the ADRs, plus the decisions phittayanan took on 2026-11-27 (ADR 0063 to ADR 0072). Every decided point says where it was decided. Points drafted by Claude Code are marked as such in section 12, with phittayanan's acceptance.

## 1. Identity

| Item | Value |
|---|---|
| Feature | F-11 Month calendar and day box (the "side panel" of ADR 0047 on desktop) |
| Sprint | 2 |
| Requirements | FR-15 |
| Related | FR-11 and BR-01 to BR-04 (saving goes through F-08); F-12 (colours), F-15 (List); NFR-02, NFR-03, NFR-05, NFR-06 |
| Depends on | F-08, F-09; the template kind (ADR 0064, built in Issue #168, blocked by #151); F-14's goal versions for "the target that day" once #153 is merged |
| Needed by | F-12, F-15, F-13 (the day box is where entries are listed) |
| Author / reviewer | phittayanan / projectnewy |
| Status | Agreed (PR #167); built in Issue #155. The day state, colour and sign are built in Issue #156 (ADR 0097) |

## 2. Behaviour and workflow

1. After login a Participant's first screen is the calendar of the current month in Asia/Bangkok, on the page `/calendar` (ADR 0037, ADR 0073, BR-02). The week starts on Monday (ADR 0068). The Participant's menu is "Calendar", "Goals", "Templates"; "Goals" opens the Sprint 1 goals page at `/goals`, which stays unchanged except the display and input of Time values (ADR 0065): days-met progress (F-09), the entry list with day totals and the record form with a date box (F-08) (ADR 0073).
2. Arrows ‹ and › beside the month title move to earlier months and forward up to the current month, not past it (ADR 0068).
3. A future day is shown but cannot be opened. Today and past days open (ADR 0069).
4. **Desktop** (600 px wide and more, the current stylesheet breakpoint): the calendar is on the left and the panel on the right shows the chosen day, today at start. Choosing another day changes the panel; there is no pop-up (ADR 0047, ADR 0063). When the shown month does not contain the chosen day, the panel shows "Choose a day." instead; going back to that month shows the day again ([ADR 0111](../../adr/0111-panel-follows-shown-month.md)).
5. **Phone** (below 600 px): tapping a day opens a box as a sheet from the bottom of the screen, at most 85 % of the screen high, scrolling inside, with ✕ always visible at its top. The close button (✕), a tap outside the box or Escape closes it (ADR 0063, [ADR 0112](../../adr/0112-calm-visual-style.md)).
6. The panel or box shows the date ("Fri 27 November", and "Today" under it for today), the day's sign from F-12 ("½ Some goals met"), and one card per goal active that day, that is, whose start and end dates include the day (ADR 0069). With no such goal it says "No goals on this day."
7. Each goal card shows the goal's name, the day total against the target valid that day ("5 / 8 glasses", "6 h 30 min / 7 h"), "✓ met" when met, a progress ring (ADR 0112; full at the target, its value the real day total), the day's entries (newest saved first), and one "+ Check in {name}" button (ADR 0063).
8. "+ Check in" opens the goal's input, chosen by the template kind (ADR 0064):
   - **Count**: − and + buttons around the amount to add (starts at +0, steps of 1), the new total beside it, and Done, disabled at +0 (ADR 0063, ADR 0074).
   - **Time**: the light-up bar from 0 to the template's maximum, one segment per 15 minutes. Logged time is dark, the time being added is highlighted, and a mark shows the target. Cancel and Check in, disabled at +0 (ADR 0063, ADR 0064, ADR 0074).
   - Under either, a typed row: "Other amount" (number box) for Count; "Exact" with hour and minute boxes for Time; each with Save (ADR 0066).
9. Done, Check in or Save sends one entry through `POST /api/goals/:id/entries` (F-08). For Time the value sent is whole minutes (ADR 0065). On 201 the card, the day's sign and the calendar colour update without a page reload.
10. When an amount has been chosen but not saved and the user closes the box (or, on desktop, chooses another day), the app asks "Discard +3 glasses?" with "Keep editing" and "Discard". With nothing unsaved it closes at once (ADR 0067).

Prototype screenshots (sample data, not saved; ADR 0063). The prototype week starts on Sunday and its bar always runs to 12 h; the contract's Monday start and "0 to the template maximum" win. The prototype has no typed row (ADR 0066 adds it).

| Phone: day box (M) | Phone: count − / + (M) | Phone: time bar (M) | Desktop: side panel (N) |
|---|---|---|---|
| ![Phone day box](img/f11-prototype-m2-day-box.png) | ![Water counter](img/f11-prototype-m3-water-counter.png) | ![Sleep bar](img/f11-prototype-m4-sleep-bar.png) | ![Desktop panel](img/f11-prototype-n1-desktop-panel.png) |

## 3. Business rules

| Rule | Statement | Source |
|---|---|---|
| First screen | The Participant's first screen after login is this month's calendar at `/calendar` | SRS FR-15; ADR 0037, ADR 0073 |
| Goals page kept | The Sprint 1 goals page at `/goals` stays unchanged except the display and input of Time values and the Sprint 2 controls of F-13 and F-14 (ADR 0081, ADR 0084), and is reached from the menu item "Goals" | ADR 0065, ADR 0073 |
| Months | ‹ goes back without limit; › stops at the current month (Asia/Bangkok) | ADR 0068 |
| Days that open | Today and past days; never a future day | ADR 0069; SRS BR-01 |
| Goals listed | Only goals whose start and end dates include the day | ADR 0069; SRS BR-01 |
| Target that day | A goal's target for a day is the version valid on that day (F-14); until #153 is merged it is the goal's `dailyTarget` | SRS BR-12; ADR 0011 |
| Input per kind | Count: − / + by 1. Time: bar in 15-minute segments from 0 to the template's maximum. Both stop at what still fits in the day (`maxValue` minus the stored day total) | ADR 0064; SRS BR-04 |
| Time values | Whole minutes; shown as "7 h 10 min", "45 min" or "7 h" | ADR 0065 |
| Nothing at +0 | Done and Check in are disabled at +0; only the typed row can save an exact 0 | ADR 0074 |
| Saving | Every save is one F-08 entry; the API decides (BR-01 to BR-04, and whole minutes for Time) | SRS FR-11; F-08 |
| Unsaved amount | Closing with an unsaved amount asks first | ADR 0067 |

## 4. Validation and failure cases

The calendar read is `GET /api/calendar` (section 7). Checks run in this order (SDS 2.2): session (401), role (403), validation (400).

| Order | Case | Result | Error code |
|---|---|---|---|
| 1 | No valid session | 401 | `UNAUTHENTICATED` |
| 2 | Caller is a Manager | 403 | `FORBIDDEN` |
| 3 | `month` present but not `YYYY-MM` with a month 01 to 12 | 400 | `VALIDATION_ERROR` |

A month after the current month is not an error: every day has `state` `null` and no goals (the UI never asks for it, ADR 0068).

Saving uses F-08's checks and messages unchanged, plus the Time rule (F-08 revision): a fraction of a minute gets `400 VALIDATION_ERROR` "Minutes must be a whole number." A rejected save shows the API `message` in the goal's card and keeps the chosen amount. In the "Exact" row a Minutes value that is not a whole number from 0 to 59 is not sent: the card shows "Minutes must be 0 to 59." and keeps the typed values (phittayanan, Issue #155).

Boundaries: the + button and the bar cannot go past what still fits (`maxValue` minus the stored day total); when nothing fits, Check in is not offered and the card says "{Day} is full ({max} {unit})." (F-08 OP-08.14 wording). The − button cannot go below +0, and at +0 Done and Check in are disabled (ADR 0074). A day equal to a goal's start or end date lists that goal.

## 5. Permissions

| Caller | Calendar screen | `GET /api/calendar` | Save from the box |
|---|---|---|---|
| Anonymous | login page | 401 | 401 (F-08) |
| Participant | own goals only | own goals only | own goal only (F-08) |
| Manager | `/calendar` shows "This page is not available for your role." (F-02 OP-02.2); not in the Manager's menu | 403 | 403 (F-08) |

Another Participant's goals never appear (NFR-03). The acting user is always the session user.

## 6. UI behaviour

- Layout as in section 2, in the calm style of [ADR 0112](../../adr/0112-calm-visual-style.md) (replaces "keep the current look" of ADR 0063): cream background, white rounded cards, one green accent, system fonts, light mode only.
- Phone, Participant: the role menu is a bar fixed at the bottom of the screen; Log out and the build label stay in the top bar. The Manager's one-item menu stays at the top. The phone box covers the bottom bar.
- The progress ring keeps `role="progressbar"`, `aria-valuemin`, `aria-valuemax` and `aria-valuenow` as the bar had them.
- Every focused control shows an outline with at least 3:1 contrast; text on a primary button has at least 4.5:1 contrast; any two day shades differ by ΔE (CIE76) of at least 10.
- With "reduce motion" set on the device, nothing moves; otherwise the phone box slides up briefly.
- Day cells are buttons. Each has an accessible name with the date and the day state in words, for example "24 November, some goals met" (F-12). A future day is a disabled button named "28 November, future".
- Phone box: a dialog (`role="dialog"`, `aria-modal="true"`) labelled by the date. Focus moves into it when it opens and returns to the day button when it closes. Escape closes it (with the ADR 0067 question when something is unsaved).
- Count input: − and + are buttons with names such as "One glass less" and "One glass more"; the amount is announced (`aria-live="polite"`).
- Time input: the bar is a slider (`role="slider"`) that the arrow keys move by 15 minutes, with `aria-valuetext` such as "45 min".
- Typed row: number boxes with labels; Time has "Hours" and "Minutes" boxes (minutes 0 to 59).
- While a save runs, its button is disabled. Nothing shows as saved until the API answers 201; then the new entry, total, sign and calendar colour show.
- 375 px and 1280 px wide with no horizontal scroll; every control works with the keyboard alone (NFR-05, NFR-06; TC-47, TC-48 run on this screen).

## 7. API

Errors use the body `{ "error": { "code": "...", "message": "..." } }` (ADR 0025). Decimal values travel as JSON numbers (OP-07.8); Time values are whole minutes (ADR 0065).

**`GET /api/calendar?month=YYYY-MM`** (Participant; ADR 0072). Without `month`, the current month in Asia/Bangkok.

Response 200:
```json
{ "month": "2026-11", "today": "2026-11-27",
  "days": [
    { "date": "2026-11-27", "state": "SOME_MET",
      "goals": [
        { "goalId": 12, "name": "Water", "unit": "glasses", "kind": "COUNT",
          "target": 8, "total": 5, "met": false, "minValue": 1, "maxValue": 12,
          "entries": [ { "id": 41, "value": 2 }, { "id": 40, "value": 3 } ] },
        { "goalId": 13, "name": "Sleep", "unit": "minutes", "kind": "TIME",
          "target": 420, "total": 430, "met": true, "minValue": 0, "maxValue": 720,
          "entries": [ { "id": 39, "value": 430 } ] } ] },
    { "date": "2026-11-28", "state": null, "goals": [] } ] }
```

- `days` has one item per day of the month, oldest first.
- `state` is `ALL_MET`, `SOME_MET`, `NONE_MET`, `NOTHING` or `null` by the F-12 rule. Issue #155 returns `null` on every day; Issue #156 fills it (ADR 0097).
- `goals` lists the caller's goals active that day; it is empty for a future day. `name` is the template's name. `entries` are newest saved first (F-08 OP-08.10). `total` is the sum of the entries; `met` is `total >= target`.
- Errors: 400, 401, 403 as in section 4.

Saving uses `POST /api/goals/:id/entries` unchanged (F-08 section 7).

## 8. Data

| Layer change | Detail |
|---|---|
| Tables | No new table for F-11. The template kind column belongs to the new kind Issue (F-03 revision, ADR 0064) |
| Query | One read per month: the caller's goals overlapping the month, their templates, and their entries in the month; day totals are computed in the service with exact decimals (as F-08's day total) |
| Endpoint list | SDS 4.4: `GET /api/calendar` serves FR-15, FR-16 and FR-19; `GET /api/entries?month` is removed (ADR 0072). TC-08's protected-route list gains `GET /api/calendar` |

## 9. Acceptance criteria

| AC | Observable outcome |
|---|---|
| AC-11.1 | After login a Participant is on `/calendar` and sees the current month's calendar (Asia/Bangkok) with a Monday-first week, and on desktop the panel for today |
| AC-11.2 | ‹ shows the previous month and can be pressed again; › is not available on the current month; the List follows the shown month |
| AC-11.3 | A future day cannot be opened; today and a past day open the box (phone) or the panel (desktop) |
| AC-11.4 | The box or panel lists exactly the goals active that day, each with total / target, "✓ met" when met, and entries newest first; a day with no active goal says "No goals on this day." |
| AC-11.5 | Phone: the box closes with ✕, a tap outside and Escape, and focus returns to the day. Desktop: choosing a day changes the panel without a pop-up; when the shown month does not contain the chosen day it shows "Choose a day." ([ADR 0111](../../adr/0111-panel-follows-shown-month.md)) |
| AC-11.6 | (v3.2) A goal card has "+1 <unit>" (accessible name "Add 1 glass to Water") that saves one entry of 1 for that day at once, with no Done step; it is disabled, with "(day maximum reached)" in its name, when less than 1 still fits. Only a Count template with a minimum of at most 1 and a maximum of at most 100 gets "+1"; every other goal, Time included, shows "Add" ("Add an amount to Walking"), which opens the amount field (OQ-1). No − / + counter remains |
| AC-11.7 | (v3.2) A Time goal has no 15-minute bar and no "+1"; "Add" opens the hour and minute boxes of AC-11.8 (OQ-1, OQ-2) |
| AC-11.8 | (v3.2) "Other amount" (or "Add") opens the typed amount field of ADR 0066 with Save and Cancel and the hint "Each entry 1 – 12 glasses · up to 12 glasses in a day"; it saves an exact amount (Count: up to 2 decimals; Time: hour and minute boxes, whole minutes, OQ-2); a rejected save shows the API message and keeps the amount. "Other amount" is disabled when less than 1 still fits |
| AC-11.9 | (v3.2) Closing the box with a typed amount not yet saved asks "Discard …?"; "Keep editing" keeps the box and amount; "Discard" closes without saving. A one-tap save leaves nothing unsaved, so the box then closes at once |
| AC-11.10 | (v3.2) After a save, the card's total, entries, ring and next-step text update without a reload; a past day's sign and calendar colour update too, while today keeps no colour or sign and updates "x of y met" (AC-12.6) |
| AC-11.11 | `GET /api/calendar` returns the shape in section 7 with only the caller's goals; a bad `month` gets `400 VALIDATION_ERROR`; anonymous gets 401; a Manager gets 403 |
| AC-11.12 | The calendar screen has no horizontal scroll and works at 375 px and 1280 px, and every action on it works with the keyboard alone |
| AC-11.13 | After login a Participant is on `/calendar`; the menu shows "Calendar", "Goals", "Templates"; "Goals" opens the Sprint 1 goals page, where every Sprint 1 check of its progress, entry list, day totals and record form still holds; a Manager on `/calendar` sees "This page is not available for your role." |
| AC-11.14 | Phone, Participant: the role menu is fixed at the bottom of the screen with "Calendar", "Goals", "Templates"; the Manager's menu stays at the top; the phone box opens from the bottom, at most 85 % of the screen high, ✕ visible, and covers the menu; the calendar, goals and templates pages and the box (with an entry row) have no horizontal scroll at 375 px. At 600 px and wider the Participant's menu stays at the top and the day opens in the side panel, as on desktop (ADR 0112: the phone layout is below 600 px) |
| AC-11.15 | The calendar goal card shows a progress ring with `role="progressbar"` and the same values as the bar had; every focused control has an outline of at least 3:1 contrast; primary button text has at least 4.5:1 contrast; any two of the four day shades differ by a colour difference (CIE76 ΔE) of at least 10 (ADR 0112) |
| AC-11.16 | The phone box slides up when it opens; with reduced motion set it shows with no animation (ADR 0112) |
| AC-11.17 | (v3.2) After a one-tap save "Added 1 glass to Water" and "Undo" show in an element with `role="status"` and stay, with no timeout, until the next action or until the Participant leaves the page; then Undo is gone and the entry stays. A second "+1" replaces the message, and Undo removes only the latest "+1" entry and shows "Removed 1 glass from Water". The total, ring, streak and day colour update without a reload |
| AC-11.18 | (v3.2) Under each goal's total: below the target "3 glasses to your target · up to 10 more today" ("that day" for a past day; Time in hours and minutes); at or above it "✓ Target met · up to 2 more today"; at the day maximum "✓ Target met · day maximum reached". The day box or panel header shows "x of y met" for the day |
| AC-11.20 | (v3.2) Every date a Participant sees is in words, never `2026-12-12`: the panel heading "Saturday 12 December", List days "Sat 12 Dec 2026", entry groups "Sat 12 Dec", a goal's period "21 Nov 2026 – 31 May 2027"; accessible names that held an ISO date use the same words |
| AC-11.21 | (v3.2) Every screen uses the tokens of `docs/v32/design/tokens.css` and the Inter font (400 and 600) served from the app's own origin (`/fonts/`); loading any page makes no request to another host. Motion is short and, with reduced motion set, nothing moves. AC-11.15's contrast and shade rules still hold (ADR 0114 item 10) |

## 10. Test specification

`D` is today in Asia/Bangkok (F-08 section 10). Fixtures: Participant A with goal W (template "Water", Count, unit glasses, min 1, max 12, target 8) and goal S (template "Sleep", Time, unit minutes, min 0, max 720, target 420), both from `D-30` to `D+30`; Participant B with a goal of its own; one Manager. Test-only passwords.

| Test | AC | Level | Precondition / input | Action | Expected result |
|---|---|---|---|---|---|
| TC-36 | AC-11.1, AC-11.4 | Browser | A; entries 3 and 2 on W for `D`; one goal X of A ending `D-3` | Log in at 1280 px; read the address, the calendar and the panel; open `D-5`; press ‹ once, then open `D-1` (so the test also moves forward a month on any day it runs, Issue #211) | The address is `/calendar`; current month title, Monday first column; panel shows today with W "5 / 8 glasses" and entries "2 · 3" and S "0 min / 7 h"; `D-5` lists X, W and S; `D-1` lists W and S only |
| TC-110 | AC-11.2 | Browser | A logged in | Press ‹ twice, then › twice; switch to List after the first ‹ (this step runs in #156, ADR 0097) | Titles show the two earlier months, then the current one; › is not available on the current month; the List shows the previous month |
| TC-178 | AC-11.5 | Browser (desktop) | A logged in | Type an amount on today's card; press ‹; switch to List and back; choose a day, keep editing; press › | After ‹ the panel for today is gone, "Choose a day." shows (also beside the List), and no Edit or Delete is offered; choosing a day asks first; after › the panel for today is back with the amount |
| TC-111 | AC-11.3 | Browser | A logged in, phone width | Try to open `D+1` (if in this month) by pointer and keyboard; open `D` and `D-1` | `D+1` is a disabled button named "… future" and nothing opens; `D` and `D-1` open the box |
| TC-112 | AC-11.4 | Browser | A whose only goal starts `D-2` | Go to the previous month; open its first day | "No goals on this day." |
| TC-113 | AC-11.6 | Browser | A; W has 10 on `D`; a Count goal with maximum 20,000 | Open `D`; press "+1 glass" twice | Each press stores one entry of 1 at once (12 / 8 ✓ met); the button is then disabled with "(day maximum reached)" and so is "Other amount"; no − / + or Done exists; the 20,000 goal shows "Add", not "+1" |
| TC-114 | AC-11.7 | Browser | A; S with no entries on `D` | Open `D`; read S; press "Add"; type 0 h 45 min; Save | S has no bar and no "+1"; the hours box has focus; one entry of 45 is stored |
| TC-115 | AC-11.8 | Browser and API | A; W and S with no entries on `D-1` | Press "Other amount" on W; read the hint; type 2.5, Save; "Add" on S, 7 h 10 min, Save; "Other amount", 20, Save | The hint shows; 2.5 and 430 are stored; 20 shows the API's `VALUE_OUT_OF_RANGE` message and keeps 20; minutes outside 0 to 59 are not sent; Cancel closes the field |
| TC-116 | AC-11.9 | Browser | A, phone width | Type 3 in "Other amount" on W, press Escape, choose "Keep editing", tap outside, choose "Discard"; then open again, press "+1 glass" and press Escape | First "Discard 3 glasses?"; after "Keep editing" the box and 3 stay; after "Discard" the box closes and nothing is stored; after the one-tap save the box closes at once |
| TC-117 | AC-11.10, AC-12.3 | Browser (cross-feature with F-12; runs in #156, ADR 0097; changed in #260) | A; on `D-1` and on `D`, W met (8) and S empty | Open `D-1`, check in 420 on S; then do the same on `D`; watch the card and the calendar | Without a reload the S card shows "7 h / 7 h" and "✓ Target met", and `D-1` turns from "½ some goals met" to "✓ all goals met" (sign and colour). On `D` the same save changes only "x of y met" ("1 of 2 met" to "2 of 2 met"); `D` has no colour and no sign |
| TC-120 | AC-11.11 | API | A with W and S and entries on `D` and `D-1`; X ended `D-3` | `GET /api/calendar`; `?month=` previous month; `?month=2026-13`; `?month=abc` | Shape as in section 7; one item per day, oldest first; entries newest first; X only on its days; the bad months get `400 VALIDATION_ERROR` |
| TC-121 | AC-11.11 | API | A, B, Manager, as above | `GET /api/calendar` as B, as the Manager, and anonymous | B sees none of A's goals; Manager `403 FORBIDDEN`; anonymous `401 UNAUTHENTICATED`. TC-08 lists the route as protected |
| TC-130 | AC-11.13 | Browser | A with goal W and an entry on `D`; the Manager | As A: log in; read the address and the menu; choose "Goals". Run TC-07, TC-32, TC-59, TC-61, TC-65, TC-86 and the auth, goals and entries TC-47/TC-48 with only the steps of ADR 0073 point 4 changed. As the Manager: open `/calendar` | A is on `/calendar`; menu "Calendar", "Goals", "Templates"; "Goals" opens `/goals` with "x of y days met", the entry list with "Day total" and the record form; those Sprint 1 tests pass, with their goals-page checks as in Sprint 1; the Manager sees "This page is not available for your role." |
| TC-179 | AC-11.14 | Browser (phone) | A with goal W and six more goals active on `D` (so the box is taller than the screen), and one entry of W on `D`; the Manager | As A at 375 px: read where the role menu is; open `D`; read the box and W's entry row; scroll the box to its end. Open "Goals" and "Templates" and read the page width. As A at 600 px wide: open the calendar and `D`. As the Manager at 375 px: read the menu and the templates page width | A's menu "Calendar", "Goals", "Templates" sits at the bottom of the viewport; the box's bottom edge is at the bottom of the viewport, it is at most 85 % of the viewport high, ✕ is inside the viewport before and after the scroll and the box covers the menu; the Manager's menu is at the top; no page and not the box is wider than the viewport, W's entry row included; at 600 px A's menu is at the top and not fixed, and `D` opens in the side panel |
| TC-180 | AC-11.15 | Browser | A with goal W, 3 on `D` | At 1280 px read W's progress on the panel; after one Tab press, move keyboard focus to a day button, ‹, the List switch, "+ Check in water", its + button and "Other amount" box, and a menu link; at 375 px to ✕ in the box and a bottom-menu link; read the primary button colours on the login page; read the fill of an all-met, a some-met, a none-met and a nothing day | The progress element has `role="progressbar"`, `aria-valuemin` 0, `aria-valuenow` 3 and `aria-valuemax` 8 and contains an SVG ring drawn to 37.5 of 100; each focused control has an outline whose contrast with the background is at least 3:1; the primary button's text contrast is at least 4.5:1; every pair of the four day fills has ΔE of at least 10 |
| TC-181 | AC-11.16 | Browser (phone) | A; once with no motion setting, once with reduced motion set | Open `D` each time | With no setting the box has an animation when it opens; with reduced motion it has none |
| TC-190 | AC-11.17 | Browser | A; W with no entries on `D` | Press "+1 glass", then Undo; press "+1 glass" twice, then Undo; press "+1 glass", wait 10 s, press "Other amount" | "Added 1 glass to Water" with Undo in a `role="status"` element; Undo removes the entry and shows "Removed 1 glass from Water"; after two taps only the second entry goes; Undo is still there after 10 s and gone after the next control, the entry stays |
| TC-191 | AC-11.18 | Unit and browser | A; W (target 8, maximum 12) and S (target 420, maximum 720) | W at 5, 8 and 12 on `D` and at 5 on `D-1`; S at 400: read the line under each total and the header "x of y met" | "3 glasses to your target · up to 7 more today"; "✓ Target met · up to 4 more today"; "✓ Target met · day maximum reached"; on `D-1` "3 glasses to your target · up to 7 more that day"; S "20 min to your target · up to 5 h 20 min more today"; the header "0 of 2 met" then "1 of 2 met" |
| TC-193 | AC-11.20 | Browser | A with W, entries on `D` and `D-1` | Read the panel heading, the List days, the entry buttons, the goals page and the goal page | Panel "Saturday 12 December"; List "Sat 12 Dec 2026"; entry buttons "Edit 8 glasses on Fri 11 Dec"; a goal's period "21 Nov 2026 – 31 May 2027"; no text or accessible name matches `\d{4}-\d{2}-\d{2}` |
| TC-194 | AC-11.21 | Browser | A and the Manager | Load the login page, the calendar, the goals page and the templates page; list the requests and the loaded fonts; read the body font and the colour tokens; repeat with reduced motion set | The two Inter files (400, 600) come from the app's origin and no request goes to another host; the body font is Inter; the tokens have the values of `tokens.css`; with reduced motion no element has an animation or transition longer than 0. TC-180 (focus and button contrast, day shades) still passes |
| TC-47, TC-48 | AC-11.12 | Browser | A logged in | Run the NFR-05 and NFR-06 checks on the calendar screen, the phone box and the desktop panel | No horizontal scroll at 375 and 1280 px; every step of TC-113 to TC-116 can be done with the keyboard alone |

## 11. Definition of done

- Every AC has at least one test in section 10, written first and seen failing, then passing; the command, counts and tested commit are recorded.
- `GET /api/calendar` is in TC-08's protected-route list; NFR-02 and NFR-03 checks pass for it.
- Screenshots at 375 px and 1280 px are kept for the D2 PDF.
- Contract, `docs/traceability.md` rows (AC, test ID, Issue and PR) and the SDS endpoint list are current; open points are disclosed.
- The PR is reviewed by the teammate with a specific check, and merged into `staging` (after the Lab 7 release PR, per the merge rule of 27 Nov).

## 12. Open points and decisions

| ID | Point | Status and answer |
|---|---|---|
| OP-11.1 | Phone and desktop design | Decided by phittayanan, 2026-11-27 (ADR 0063); projectnewy approved PR #167 ([review of 5cb03fd](https://github.com/phittayanan/habit-tracker/pull/167#pullrequestreview-6087285792)) |
| OP-11.2 | How a goal is count or time | Decided by phittayanan (Q1): a template kind (ADR 0064); agreed by projectnewy in the [review of d4c72cb](https://github.com/phittayanan/habit-tracker/pull/167#pullrequestreview-6087108343) |
| OP-11.3 | Exact value against BR-03's 2 decimals | Decided by phittayanan (Q2): Time stores whole minutes, so every exact time fits (ADR 0065) |
| OP-11.4 | Unsaved amount when the box closes | Decided by phittayanan (Q4): ask first (ADR 0067) |
| OP-11.5 | Typed row | Decided by phittayanan (Q3): kept (ADR 0066) |
| OP-11.6 | Months and week start | Decided by phittayanan (Q5, Q12): ‹ › arrows up to the current month; Monday first (ADR 0068) |
| OP-11.7 | Which days open, which goals listed | Decided by phittayanan (Q6): ADR 0069 |
| OP-11.8 | The API shape and dropping `GET /api/entries?month` | Drafted by Claude Code, accepted as drafted by phittayanan (Q11): ADR 0072 |
| OP-11.9 | Counter start (+0), the "Other amount" and "Exact" labels, the "No goals on this day." text, the dialog and slider markup, and "choosing another day on desktop" counting as closing for ADR 0067 | Drafted by Claude Code; accepted as drafted by phittayanan on 2026-11-27 (Q13) |
| OP-11.11 | What happens to the Sprint 1 goals page | Decided by phittayanan (R1, answering projectnewy's blocking finding 1): kept unchanged at `/goals`; the calendar is the new first page `/calendar` (ADR 0073) |
| OP-11.13 | Which Sprint 1 test steps may change for the new first page | Decided by phittayanan (R4, answering projectnewy's blocking finding 1 in the [review of 2a4b0e5](https://github.com/phittayanan/habit-tracker/pull/167#pullrequestreview-6087213487)): only the steps that lead to the goals page (address after login, opening "Goals", the menu list, the tab order); the goals-page checks stay (ADR 0073 point 4) |
| OP-11.12 | What Done does at +0 | Decided by phittayanan (R2, answering projectnewy's finding 2): disabled, and the same for Check in (ADR 0074) |
| OP-11.14 | Who builds the day state, colour and sign | Decided by phittayanan in Issue #155 (ADR 0097): Issue #156 (F-12). #155 returns `state: null`, shows no sign, colour or chip, and names a day button by its date ("… future" for a future day). TC-117 and the List step of TC-110 wait for #156 |
| OP-11.10 | Editing and deleting an entry from the card (F-13) | In the day box or panel and on the goals page (ADR 0081; F-13 section 6). A card lists each entry with Edit and Delete once F-13 is built |

## 13. Revision history

| Date | Change | Approved by |
|---|---|---|
| 2026-11-27 | First draft (Issue #151) | projectnewy approved PR #167 ([review of 5cb03fd](https://github.com/phittayanan/habit-tracker/pull/167#pullrequestreview-6087285792)) |
| 2026-11-27 | Review of PR #167 ([review of d4c72cb](https://github.com/phittayanan/habit-tracker/pull/167#pullrequestreview-6087108343)): first page `/calendar` and the Sprint 1 goals page kept (ADR 0073; sections 2, 3, 5, 9, 10, 12; AC-11.13, TC-130); Done and Check in disabled at +0 (ADR 0074; AC-11.6, AC-11.7, TC-113); projectnewy's agreement to ADR 0064 | projectnewy approved PR #167 ([review of 5cb03fd](https://github.com/phittayanan/habit-tracker/pull/167#pullrequestreview-6087285792)) |
| 2026-11-27 | Re-check of PR #167 ([review of 2a4b0e5](https://github.com/phittayanan/habit-tracker/pull/167#pullrequestreview-6087213487)): the Sprint 1 test steps that change for `/calendar` (ADR 0073 point 4; section 2, section 3, AC-11.13, TC-130, OP-11.13) | projectnewy approved PR #167 ([review of 5cb03fd](https://github.com/phittayanan/habit-tracker/pull/167#pullrequestreview-6087285792)) |
| 2026-11-27 | Issue #150: F-13 controls in the card (OP-11.10) and the F-13 and F-14 controls on the goals page (section 3; ADR 0081, ADR 0084) | phittayanan approved PR #171 ([review of 32c04e0](https://github.com/phittayanan/habit-tracker/pull/171#pullrequestreview-6088317635)) |
| 2026-11-27 | Issue #155, independent check: the Minutes box takes 0 to 59, with the message "Minutes must be 0 to 59." (section 4) | phittayanan; projectnewy in the #155 PR review |
| 2026-11-27 | Issue #155: the day state, colour, sign and chip are built in #156; `state` is `null` until then; TC-117 and TC-110's List step wait for #156 (ADR 0097; sections 1, 7, 10, 12) | phittayanan; projectnewy in the #155 PR review |
| 2026-12-09 | Issue #211: TC-36 presses ‹ once before opening `D-1`, so it moves forward a month on every run and does not depend on the day of the month (section 10, TC-36 row; the expected results are unchanged) | phittayanan; projectnewy in the #211 PR review |
| 2026-12-11 | Issue #233: ADR 0112, calm visual style; phone box as a bottom sheet, progress ring, bottom menu for the Participant on a phone (sections 2, 6, 9, 10; AC-11.14 to AC-11.16, TC-179 to TC-181) | phittayanan; projectnewy agreed Part A in #talk on 2026-12-11 and reviews the PR |
| 2026-12-11 | Issue #233, from projectnewy's review of PR #237: AC-11.14 and TC-179 also cover 600 px (menu at the top, side panel) and an entry row in the box | phittayanan ("A"); projectnewy reviews the PR |
| 2026-12-11 | Issue #226: ADR 0111, the desktop panel does not show a day outside the shown month (section 2, TC-178) | phittayanan agreed in #talk on 2026-12-11; reviews the PR |
| 2026-12-12 | Issue #259, ADR 0114 item 10: AC-11.21 (tokens, Inter from the app, motion) and TC-194 (sections 9, 10) | phittayanan; projectnewy reviews the PR |
| 2026-12-12 | Issue #259, task A2 (ADR 0114 OQ-1, OQ-2): AC-11.6 to AC-11.9 reworded and AC-11.17 and TC-190 added; TC-113 to TC-116 rewritten for "+1", "Add", "Other amount" and Undo (sections 7 to 9 still describe the Sprint 2 counter and bar) | phittayanan; projectnewy reviews the PR |
| 2026-12-12 | Issue #260 (B4), ADR 0114 items 8 and 9, OQ-5: AC-11.10 reworded; AC-11.18 and AC-11.20 added; TC-117 changed to run on `D-1`; TC-191 and TC-193 added. The goal card's "✓ met" line becomes the AC-11.18 line; the day panel heading is "Saturday 12 December" and the List day "Sat 12 Dec 2026" (sections 6 to 9 still describe the earlier wording) | pending (reviewer projectnewy) |

# 0112. Calm visual style for all screens

Status: chosen by phittayanan on 2026-12-11 from a phone prototype (https://claude.ai/artifact/29BMWWyMxjmDjp2Bp1275j) after a style interview; Part A (look only) agreed by projectnewy in #talk on 2026-12-11 21:48. Built in [Issue #233](https://github.com/phittayanan/habit-tracker/issues/233). Implementation owner phittayanan, reviewer projectnewy. Replaces items 1 and 2 of ADR 0063.

Superseded in part by [ADR 0114](0114-v32-ui.md) (`v3.2`): item 1's "no web font" (Inter is served from the app), and the Part B line of "Options considered": Part B is built in `v3.2` in the form of ADR 0114 (a phone Today list, one-tap "+1" check-in, goals page cards), except the "+15 min" buttons, the ⋯ menu for Edit and Delete (Delete moves inside Edit entry), the floating "+ New goal", the greeting and the avatar.

## Context

The app worked but looked like a wireframe. In the style interview phittayanan named the Participant on a phone as the main user, could not name a feel in words, and picked the "calm" sample of three (cream and green, rounded, soft cards) and then the prototype built from it. projectnewy agreed to the look (Part A) and not to the behaviour changes shown in the prototype (Part B).

## Decision

1. All screens use a calm style: cream background, white cards with rounded corners, one green accent, larger type for key numbers. The system font stack is kept; no web font is loaded.
2. Phone (below 600 px), Participant only: the role menu ("Calendar", "Goals", "Templates") is shown as a bar fixed at the bottom of the screen. The Manager's menu (one item) stays at the top. Log out and the build label stay in the top bar (F-01).
3. Phone day box: a sheet from the bottom of the screen instead of a box in the centre, at most 85 % of the screen high, scrolling inside, with ✕ always visible at its top. It still closes by ✕, a tap outside or Escape, and it covers the bottom bar.
4. The calendar goal card shows progress as a ring instead of a bar. It keeps `role="progressbar"` and the same values; the ring is full at the target and the value is the real day total. Only the calendar card had a progress bar; the goals page shows "x of y days met" as text and keeps it.
5. Day colours keep their meaning, signs and shades (F-12, unchanged); any two shades differ by a colour difference (CIE76 ΔE) of at least 10, which the current shades meet.
6. With "reduce motion" set on the device, nothing moves; otherwise the sheet slides up briefly.

## Not changed

Every accessible name, button text, route, API call and data rule. The desktop side panel (ADR 0047). The check-in inputs (ADR 0063 item 3, ADR 0064, ADR 0074). No dark mode.

## Options considered

Two CSS-only mockups ("Fresh", "Focus"); three phone mood samples (calm, energetic, clean); the prototype. Part B of the prototype (a today summary card, quick check-in buttons such as "+15 min", Edit and Delete in a ⋯ menu, a goals page of cards with a floating "+ New goal", a greeting and avatar) is not built: it changes the F-11 and F-13 behaviour and about 70 lines of browser tests (projectnewy, #talk 2026-12-11 21:48).

## Why

The look matters most to the Participant on a phone; the calm sample was the one phittayanan liked. Changing the look only keeps every tested behaviour as it is. A web font would add a request to an outside server on every visit.

## Consequences

- F-11 sections 2 and 6 and AC-11.14 to AC-11.16; F-12 unchanged. New tests TC-179 to TC-181.
- Released as `v3.1` if it is merged, deployed and checked before 13:00 on 2026-12-12; otherwise the final delivery uses `v3.0` (#talk, 2026-12-11 21:48).
- No dark mode: a known limitation.

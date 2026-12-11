# 0111. The desktop panel does not show a day outside the shown month

Status: proposed by projectnewy and agreed by phittayanan in #talk on 2026-12-11 (UX-09 of the usability check in Issue #27). Built in Issue #226. Implementation owner projectnewy, reviewer and merger phittayanan.

## Context

On desktop the panel kept the chosen day after ‹ or › changed the month, so a December day with its Edit and Delete buttons stood beside the November calendar (UX-09).

## Decision

When the shown month does not contain the chosen day, the panel is replaced by the line "Choose a day." The chosen day and an unsaved amount are kept: going back to that month shows them again, and choosing another day still asks first (ADR 0067).

## Not changed

The phone box (a pop-up; the arrows are behind it). Which day is chosen after login. The API.

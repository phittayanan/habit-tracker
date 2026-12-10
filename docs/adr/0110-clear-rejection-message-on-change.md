# 0110. A rejection message goes away when the value changes

Status: proposed by projectnewy and agreed by phittayanan in #talk on 2026-12-11 (UX-04 of the usability check in Issue #27). Built in Issue #225. Implementation owner projectnewy, reviewer and merger phittayanan.

## Context

A refused entry keeps its message on screen until a later save succeeds, so it can describe a value that is no longer in the box (UX-04). On a calendar card it could also stay after the draft was discarded, with no input open (OBS-1, seen on `v2.0`). The F-13 contract (section 6) asks for the message by the entry and for the typed value to be kept; it does not say when the message ends.

## Decision

The message of a refused add or edit of an entry goes away as soon as the person changes a field of that form, or when its draft is closed or discarded. This applies to the goals page and to the calendar day box and panel. The typed value is kept as before.

## Not changed

The wording, position and `role="alert"` of the message; the API; a message for a list that failed to load; the template and goal forms (UX-01, UX-03).

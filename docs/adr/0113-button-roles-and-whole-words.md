# 0113. Button roles and no broken words in tables

Status: chosen by phittayanan and projectnewy in #talk on 2026-12-12 02:04, which changes the 2026-12-11 00:21 "no design system" agreement for these rules only. Implemented in Issue #247 (AC-03.10, AC-03.11, AC-04.9, AC-05.9, AC-07.14; TC-182 to TC-184).

Superseded in part by [ADR 0114](0114-v32-ui.md) (`v3.2`): item 3's "no new CSS variables beyond ADR 0112" (the `v3.2` design tokens are new CSS variables).

## Context

The screen review of the v3.1 release candidate found Cancel styled as the main button and Save as the secondary one on every form (a global `a.button` rule from #233), the Manager templates table breaking words mid-word on a phone, and "Retire" wrapping to two lines on desktop.

## Decision

1. The main action of a form is a filled green button. A secondary action (Cancel, Back) is a white button with a border, never green.
2. Table cells never break inside a word; buttons never wrap their label.
3. These rules live in `client/src/style.css`; no design system, component library or new CSS variables beyond ADR 0112.

## Not changed

Every text, markup, route, API call, accessible name and behaviour.

## Options considered

A wider written rule set (layout widths, four button styles, formats) was proposed and not taken: projectnewy agreed to the button and table rules only.

## Consequences

The fix Issue for v3.1 changes CSS only. Layout, Goals page and wording improvements are left for after the final delivery or listed as known limitations.

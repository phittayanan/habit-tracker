# 0116. Final Delivery appendix: print the specification, not the process record

Status: accepted (phittayanan, 2026-12-12, Issue #268)

## Context

The Final Delivery PDF prints the SRS, the feature inventory, the SDS, every contract and the traceability file as they are in the repository (ADR 0109 era, Issue #209: one source). At `staging` 91b42e3 the PDF had 167 pages, 93 of them contracts. An AI-assisted read of the built PDF in eight parts (Issue #268) found that much of the appendix is process record rather than specification: each contract repeats a Definition of done, open points that were decided long ago, a revision history with review rounds and commits, and implementation notes; several of these still say "pending" or "not started", which contradicts the released `v3.1`. The handout sets no page limit but says length alone earns no marks (FD §4.1), and a grader has to find the evidence.

## Options

- **A. Cut for the PDF only.** `trim.mjs` leaves out the process sections while the build includes a file, as the Deliverable 2 build did (`docs/deliverable-2/pdf/trim.mjs`); the files keep everything, and the PDF says where the full file is. Risk: a grader may read "complete contracts" (FD §3.3) as every section.
- **B. Edit the source files.** Delete or shorten the same text in about 20 repository files. The PDF and the repository stay line for line the same, but the history in the files is lost and the edits are large.

## Decision

Option A, chosen by phittayanan. The PDF prints sections 1 to 10 of every contract whole (identity, behaviour, rules, failure cases, permissions, UI, API, data, acceptance criteria, test specification) and replaces sections 11 to the end with one line. It also leaves out the revision histories of the SRS and the SDS, the open questions for the TA of the SRS (6.4) and the open points of the feature inventory and the SDS (8.2), which record the state before the release, the cross-cutting table of the feature inventory (the same NFR-to-feature links are in C.2), the Sprint 1 README's revision, status and open-point sections, the traceability coverage notes (their open items are in C.3 and D.11), and planned-test rows that a printed contract already specifies.

Every cut must match its heading, so a changed source stops the build. The build is checked by listing every requirement, AC, test, rule and feature ID in the PDF before and after: no ID may disappear, except a retired ID that only a cut history names (AC-06.4, moved to AC-04.7 in Sprint 1).

## Consequences

- The PDF is shorter and has no "pending" text from before the release in the cut sections; the repository files are unchanged.
- Stale text inside sections 1 to 10, if any, is fixed in the source file, because it is specification.
- A later document change that renames a cut heading must also change `trim.mjs`.

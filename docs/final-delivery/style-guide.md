# Final Project Delivery PDF: style guide

Writing rules for the Final Project Delivery (FD) PDF built from `docs/final-delivery/pdf/` (Issue #209). They apply to every part, the front page and the appendices.

1. **One section answers one rubric item.** Each level-2 heading answers one item of FD §3, §4.1 or §4.2; do not mix two items in one section. A big criterion may span several short sections, and the "Criteria (FD) and sections" column of the navigation table on the front page lists all of them.
2. **Bottom line first.** Start each part and each section with one or two summary lines (the result and what it means), then the table or the evidence.
3. **Use a table wherever items can be compared.** Features, requirements, tests, releases, defects, DoD items and timestamps go in tables, one row per item, not in running text.
4. **Every piece of evidence names its source and version.** Each figure, test output, measurement or record states where it comes from (file, test ID, run, PR or review) and the release or commit it was taken on. Results for the final assessment come from `v3.0` (FD §2); an older run may explain history but is labelled with its own version.
5. **Each item has one home.** The contribution table (B.6), the AI-use declaration (B.7) and the known limitations (D.11) appear once; other places refer to their page. Long documents (SRS, features, SDS, contracts, traceability details, long logs) go in the appendix, and the parts refer to their pages.
6. **Readable at normal size** (FD §4.1). Diagrams, tables, logs and screenshots are readable without zoom; split or crop rather than shrink.
7. **Page links inside, web links only for repo, app and video** (FD §4). Evidence is referred to by PDF page; the only external links are the repository, the deployed app and the YouTube video.

phittayanan's choices, 2026-11-30 (Issue #209): the full documents go in the appendix; the three single-home items go in B.6, B.7 and D.11; a big criterion may span several short sections (rule 1); rules 6 and 7 are added from the handout, beyond the five rules in the Issue.

phittayanan's choices, 2026-12-03 (Issue #209): the PDF opens in a university report format around Parts A to E: a KMUTT cover page (logo, university, faculty, department, course, team, section, students, semester), the contents on page 2, and a numbered References list after Part E. The cover, project summary, contents and references are written as lines and lists, not tables; rule 3 is unchanged.

phittayanan's choices, 2026-12-10 (Issue #215): table cells get 3 pt by 4 pt padding (was 1.5 pt by 3 pt) in the whole PDF; a wide evidence table may set its column widths with a `<div class="...">` wrapper and a CSS rule in `build.mjs` (first used for B.4, class `tdd`); a table with one item per row is preferred to a cell that lists many items (first used for B.2).

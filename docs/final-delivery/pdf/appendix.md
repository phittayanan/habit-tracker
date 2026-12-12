# Appendices {#appendix}

<!-- FD §3.3 and §4.1: the complete final documents are part of this PDF. Each repository file is included with an "include" comment line (see build.mjs), so the PDF and the repository keep one source. -->

## Appendix A. Software Requirements Specification {#app-a}

The final SRS as released in `v3.1`: FR-01 to FR-23, BR-01 to BR-15 and NFR-01 to NFR-09 with their targets. Source: `docs/srs.md`.

<!-- include: docs/srs.md -->

## Appendix B. Feature inventory {#app-b}

Features F-01 to F-17 with their state at `v3.1`. Source: `docs/features.md`.

<!-- include: docs/features.md -->

## Appendix C. System-Level SDS {#app-c}

The final data, access and deployment design. The two diagrams are drawn from the Mermaid blocks of the file, which have not changed since Deliverable 2. Source: `docs/system-sds.md`.

<!-- include: docs/system-sds.md -->

## Appendix D. Feature contracts with AC and STS {#app-d}

Each contract is printed as it is on `v3.1`, sections 1 to 10 whole: identity, behaviour, rules, failure cases, permissions, UI, API, data, acceptance criteria and test specification. Sections 11 to the end of each contract (Definition of done, open points, revision history, implementation evidence) are process record: the PDF replaces them with one line, and the full contract files are in the repository at `v3.1` (ADR 0116). Sprint 1 also has the system checks AC-SYS.1 to AC-SYS.5 for the NFR (Sprint 1 README).

### Sprint 1 contracts and system checks {#d-s1}

<!-- include: docs/sprints/sprint-1/README.md -->

### F-01 Login, logout and session (Sprint 1) {#d-f01}

<!-- include: docs/sprints/sprint-1/F-01-login.md -->

### F-02 Role layout and endpoint protection (Sprint 1) {#d-f02}

<!-- include: docs/sprints/sprint-1/F-02-roles.md -->

### F-03 Template creation and Manager list (Sprint 1) {#d-f03}

<!-- include: docs/sprints/sprint-1/F-03-template-create.md -->

### F-04 Template edit (Sprint 1) {#d-f04}

<!-- include: docs/sprints/sprint-1/F-04-template-edit.md -->

### F-06 Participant template view and write refusal (Sprint 1) {#d-f06}

<!-- include: docs/sprints/sprint-1/F-06-template-view.md -->

### F-07 Goal creation (Sprint 1) {#d-f07}

<!-- include: docs/sprints/sprint-1/F-07-goal.md -->

### F-08 Daily entry recording (Sprint 1) {#d-f08}

<!-- include: docs/sprints/sprint-1/F-08-entry.md -->

### F-09 Progress (days met) (Sprint 1) {#d-f09}

<!-- include: docs/sprints/sprint-1/F-09-progress.md -->

### F-10 Participant data privacy (Sprint 1) {#d-f10}

<!-- include: docs/sprints/sprint-1/F-10-privacy.md -->

### F-05 Template retire (Sprint 2) {#d-f05}

<!-- include: docs/sprints/sprint-2/F-05-template-retire.md -->

### F-11 Month calendar and side panel (Sprint 2) {#d-f11}

<!-- include: docs/sprints/sprint-2/F-11-month-calendar.md -->

### F-12 Calendar day colours (Sprint 2) {#d-f12}

<!-- include: docs/sprints/sprint-2/F-12-day-colours.md -->

### F-13 Entry edit and delete (Sprint 2) {#d-f13}

<!-- include: docs/sprints/sprint-2/F-13-entry-edit-delete.md -->

### F-14 Goal change (Sprint 2) {#d-f14}

<!-- include: docs/sprints/sprint-2/F-14-goal-change.md -->

### F-15 Calendar and List history (Sprint 2) {#d-f15}

<!-- include: docs/sprints/sprint-2/F-15-calendar-list.md -->

### F-16 Streaks (Sprint 3) {#d-f16}

<!-- include: docs/sprints/sprint-3/F-16-streaks.md -->

### F-17 Stored reminder (Sprint 3) {#d-f17}

<!-- include: docs/sprints/sprint-3/F-17-stored-reminder.md -->

## Appendix E. Traceability details {#app-e}

The maps from requirement to test, the planned tests and every approved change. The coverage notes of the file record its state before `v3.1`; the open items at `v3.1` are in C.3, page {{page:c-3}}, and D.11, page {{page:d-11}}. The results at `v3.1` are in Part C, page {{page:c-1}}; the results section of the file (at `v2.1`, Deliverable 2) is left out. Source: `docs/traceability.md`.

### BR to FR

<!-- include: docs/traceability.md#BR_->_FR -->

### FR to feature, AC and test

<!-- include: docs/traceability.md#FR_->_Feature_->_Acceptance_Criteria_->_Test -->

### NFR to verification and test

<!-- include: docs/traceability.md#NFR_->_Feature_->_Verification_->_Test -->

### Planned tests

<!-- include: docs/traceability.md#Planned_tests -->

### Approved changes

<!-- include: docs/traceability.md#Approved_Changes -->

## Appendix F. Decision records {#app-f}

All 114 decision records, `0001` to `0116`; numbers `0096` and `0114` are not used (two ADRs were renumbered before merging, ADR 0098; `0114` was the `v3.2` spec in PR 257, closed without merging, ADR 0115). Each file is `docs/adr/NNNN-short-name.md` with its status, the decision and the options weighed. Source: `docs/adr/`, read 2026-12-12.

| ADR | Title | ADR | Title | ADR | Title |
|---|---|---|---|---|---|
| 0001 | Single staging branch | 0039 | How a participant records a day | 0077 | One target version per goal and effective date |
| 0002 | Theme and routine | 0040 | How progress is shown on a goal | 0078 | Retiring a template is permanent and asks first |
| 0003 | Stakeholder and problem | 0041 | How a participant sees past days (history) | 0079 | Screens after a template is retired |
| 0004 | Out of scope (pick any) | 0042 | Where the streak is shown | 0080 | Only the value of an entry can be edited |
| 0005 | Valid entry dates | 0043 | What the Program Manager sees first | 0081 | Edit and Delete are in the day box and on the goals page |
| 0006 | What a day is | 0044 | Overall feel of the app | 0082 | Deleting an entry asks first |
| 0007 | Units and valid ranges | 0045 | One calendar or one per goal | 0083 | An edit or delete cannot take the day total above the maximum |
| 0008 | Second entry on the same day | 0046 | Colour of a day where only some goals were met | 0084 | The target is changed on the goals page |
| 0009 | Editing and deleting entries | 0047 | Where the numbers are typed on a computer screen | 0085 | Shorter review format |
| 0010 | What a goal is | 0048 | Where the history list is | 0086 | One reminder per goal, which can be removed |
| 0011 | Changing a goal | 0049 | How a participant starts a new goal | 0087 | A reminder can be set while the goal has not ended |
| 0012 | Goal states and transitions | 0050 | Auth layout package A | 0088 | The reminder is set and shown on the goals page |
| 0013 | How progress is computed | 0051 | Unknown-user bcrypt comparison | 0089 | An ended goal has no current streak |
| 0014 | What history shows | 0052 | Deploy smoke test, build label and release tag | 0090 | The current streak shows on the goals page and on today's calendar cards |
| 0015 | What a streak means | 0053 | The seed keeps existing templates and still sets the passwords | 0091 | The goal detail page is a short summary |
| 0016 | Reminder or schedule placeholder | 0054 | A goal's daily target must be above the template's minimum | 0092 | Target versions are deleted with their goal |
| 0017 | Template changes and retirement | 0055 | Review routing, card moves by the agent and one review format | 0093 | The whole-minutes check of a target change waits for the template kind |
| 0018 | Template visibility | 0056 | UAT case IDs stay outside `docs/traceability.md` | 0094 | Merge rules for busy files, ADR numbers, blocked by, staging updates and worktrees |
| 0019 | Sharing and what a manager sees | 0057 | Work until blocked: blocked-by links, review first, even split | 0095 | Focus after a successful retire |
| 0020 | Sprint 1 slice | 0058 | The UAT accounts are the three seeded accounts | 0097 | F-11 leaves the day state, colour and sign to F-12 |
| 0021 | Sprint 2 and Sprint 3 split | 0059 | The UAT reset is a tested SQL script that a human runs, after a backup | 0098 | ADR numbers on pushed branches, a per-worktree browser test port, and union merge for the AI use log |
| 0022 | Non-functional requirements (pick any) | 0060 | Complete deployment preparation before partner UAT | 0099 | A goal's reminder is deleted with its goal |
| 0023 | Stack | 0061 | Several entries per day, with a day total up to the template maximum | 0100 | The calendar step of TC-43 waits for the calendar endpoint |
| 0024 | Shape of the application | 0062 | Team status through a Discord bot, checked before review | 0101 | Ask before discarding an unsaved entry edit |
| 0025 | API conventions | 0063 | Day box design on phone and desktop | 0102 | "+ New goal" also sits above the calendar |
| 0026 | Navigation | 0064 | Template kind: Count or Time | 0103 | On desktop the day panel stays while the List is shown |
| 0027 | Session design | 0065 | A Time goal stores whole minutes | 0104 | A List day with no entry shows only "No entries" |
| 0028 | Session length | 0066 | Each goal in the day box keeps a typed amount row | 0105 | The chosen day is marked by a thick border, not a dark fill |
| 0029 | Password hashing method | 0067 | Ask before discarding an unsaved amount | 0106 | The Windows CI job gets PostgreSQL 16 from a pinned action, in its own workflow, required only after v2.1 |
| 0030 | GCP components | 0068 | Month arrows, and weeks start on Monday | 0107 | Blocked-by kinds: (to start) and (to close) |
| 0031 | Who owns the GCP project | 0069 | Which days open, and which goals a day lists | 0108 | An opt-in clock for running the browser tests on another date |
| 0032 | Manual approval before deploy | 0070 | Day colour edge cases, and today's live colour | 0109 | One AI-use file per Issue |
| 0033 | Shape of the CI check | 0071 | The List groups records by day | 0110 | A rejection message goes away when the value changes |
| 0034 | Student IDs in the PDF | 0072 | One month endpoint for the calendar, the day box and the List | 0111 | The desktop panel does not show a day outside the shown month |
| 0035 | Test levels and tools | 0073 | The calendar is a new first page; the Sprint 1 goals page stays | 0112 | Calm visual style for all screens |
| 0036 | Recording each student's part | 0074 | The counter and the bar save nothing at +0 | 0113 | Button roles and no broken words in tables |
| 0037 | What a participant sees first after login | 0075 | Goal versions in a new table; daily_target stays as the latest target | 0115 | v3.2 is cancelled; v3.1 stays the submitted release |
| 0038 | Which screen the design starts from | 0076 | A target can change while the goal has not ended | 0116 | Final Delivery appendix: print the specification, not the process record |

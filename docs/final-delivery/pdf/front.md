<!-- Final Project Delivery PDF source (Issue #209: outline and placeholders only). The handout is `project_final_delivery_v1.pdf` (FD). Writing rules: ../style-guide.md.
Each "To fill" line names the evidence, its source and when it can be filled: now / after F-16 / after the final release / after the video. `from v3.1` marks evidence that must come from the final release (FD §2); an older run may explain history but never replaces it.
Build: npm ci, npx playwright install chromium, npm run build. Output: dist/FD_sec31_EN-010_P8.pdf (not committed). build.mjs fills the page numbers (the "page" and "pages" placeholders in double braces) and the contents.
Student IDs are never written in these files: for the submission build, set FD_IDENTITY to a JSON file outside the repository that maps each full name in the student table to that ID (a PDF built this way is never committed). The LEB2 Submit click is the students'. -->

<div class="cover">

<img class="logo" src="img/kmutt-logo.png" alt="KMUTT logo">

<p class="uni">King Mongkut's University of Technology Thonburi</p>
<p class="dept">Faculty of Engineering<br>Department of Computer Engineering, International Program</p>

<h1 class="title">CPE 334 Final Project Delivery</h1>
<p class="subtitle">Complete integrated and verified product release</p>
<p class="subtitle">Habit and Activity Tracking System</p>

<p class="by">Team Nine's AI, Section 31</p>

<p class="student">Phittayanan Tiencharoen<br>[student ID — fill privately]</p>
<p class="student">Phuttipong Phankitnirundorn<br>[student ID — fill privately]</p>

<p class="term">Semester 1, Academic Year 2026</p>

</div>

<h2>Contents</h2>

<!-- toc -->

<div class="newpage"></div>

## Project summary {#summary}

<div class="facts">

**Team (LEB2 group):** Nine's AI

**Students and GitHub:** Phittayanan Tiencharoen (phittayanan), Phuttipong Phankitnirundorn (projectnewy)

**Theme and context:** Theme 8, Habit and Activity Tracking System (GWS §6.8). Context: a general habit programme with no named organisation (ADR 0003)

**Repository:** https://github.com/phittayanan/habit-tracker

**Submission deadline:** 13 Dec 2026 23:59 (FD §4; LEB2 per Issue #209; re-read on LEB2 before submitting)

**Submitted release:** tag `v3.1` (annotated, 12 Dec 2026 03:41), on merge commit `1a49afc` of release PR #241 from `staging` into `main` (author phittayanan, approved and merged by projectnewy). The submitted tag is never moved; later commits do not replace it (FD §4.2). The team chose `v3.1` as the final version; `v3.0` stays as the release before it (B.1)

**Deployed URL and version:** https://habit-tracker-rfi4eg2u4q-as.a.run.app, page label `build 1a49afc`, Cloud Run revision `habit-tracker-00012-94q` serving 100% (deploy run 48866541635). The label in the served page script and `/api/health` 200 were read live on 12 Dec 2026 04:50; the revision is from the deploy run log

**Demonstration video:** To fill: YouTube link (anyone with the link can view) and its title; details in Part E, page {{page:e-1}}. Source: YouTube. Fill: after the video, `from v3.1`

</div>

## Navigation {#navigation}

One row per rubric part (FD §1). Page numbers refer to this PDF. Each "IDs covered" cell is filled from the sources in the last column, from the submitted release; "Status" says which parts of this PDF are complete (GWS §11 evidence index). Contribution table: page {{page:b-6}}. AI-use declaration: page {{page:b-7}}. Known limitations: page {{page:d-11}}.

| Part | Points | Pages | IDs covered | Status | Main sources |
|---|---|---|---|---|---|
| A. Final working product | 35 | {{pages:part-a}} | F-01 to F-17 with their status on `v3.1` (A.1); checks J-1 to J-7, R-10, F16-1 to F16-4, OBS-1, UX-09, M-375 on the deployed `v3.1` with their AC IDs (A.2 to A.6) | Done | `docs/features.md`; release record of the submitted tag |
| B. Engineering process and team evidence | 15 | {{pages:part-b}} | Tags `v1.0` to `v3.1` (B.1); F-01 to F-17 builds with their Issues and PRs (B.2); TDD rows for F-01 to F-17, template kind, Lab 7 and fixes #211, #213, #225, #226, #247 (B.4); chains #42 → PR #43 and #153 → PR #176 (B.5); contribution table and AI use (B.6, B.7) | Done | git tags and release PRs; PR reviews; `docs/ai-use.md` and `docs/ai-use/` |
| C. Final requirements and verification traceability | 20 | {{pages:part-c}} | BR-01 to BR-15, FR-01 to FR-23 (C.1); NFR-01 to NFR-09 (C.2); F-01 to F-17; TC-01 to TC-184, of which 29 numbers are unused (C.3); approved changes ADR 0110 to ADR 0113 and open items (C.3) | Done | `docs/traceability.md`; Appendices A to E |
| D. Final QA and Product Definition of Done | 20 | {{pages:part-d}} | Final build, test and CI runs on `v3.1` (D.1 to D.3); integration checks and team QA (D.4); UAT-01 to UAT-04 re-run on `v3.1` (D.5, Issue #234); defect register and CR-16 to CR-18 (D.6); deployment and durable data (D.7, D.8); setup (D.9); Definition of Done items 1 to 8 (D.10); known defects, limitations and debt (D.11) | Done | CI runs on the submitted tag; `docs/labs/lab-06/`; deploy run |
| E. Demonstration video | 10 | {{pages:part-e}} | To fill: video title, link, release, timestamps | To fill | YouTube |
| Total | 100 | | | | |
| Appendices | | {{pages:appendix}} | SRS, features, SDS, contracts F-01 to F-17 with AC and STS, traceability, ADR 0001 to ADR 0115, long logs (App. A to G) | A to F done; G to fill | `docs/srs.md`, `docs/features.md`, `docs/system-sds.md`, `docs/sprints/`, `docs/adr/` |

### Criteria and their sections {#criteria}

A criterion may span several short sections (style guide rule 1); this table lists all of them.

| Part | Criterion (FD) | Sections and pages |
|---|---|---|
| A | §3.1 Complete workflows and domain rules | A.1 (p. {{page:a-1}}), A.2 (p. {{page:a-2}}), A.4 (p. {{page:a-4}}) |
| A | §3.1 Persistence, access and error handling | A.3 (p. {{page:a-3}}), A.5 (p. {{page:a-5}}), A.6 (p. {{page:a-6}}), D.8 (p. {{page:d-8}}) |
| B | §3.2 Engineering chain, release history, TDD and two chains | B.1 (p. {{page:b-1}}), B.2 (p. {{page:b-2}}), B.3 (p. {{page:b-3}}), B.4 (p. {{page:b-4}}), B.5 (p. {{page:b-5}}) |
| B | §4.1 Contributions and AI-use declaration | B.6 (p. {{page:b-6}}), B.7 (p. {{page:b-7}}) |
| C | §3.3 Final SRS, features, SDS, contracts with AC and STS | C.4 (p. {{page:c-4}}), App. A (p. {{page:app-a}}), App. B (p. {{page:app-b}}), App. C (p. {{page:app-c}}), App. D (p. {{page:app-d}}), App. E (p. {{page:app-e}}); decisions and long logs in App. F (p. {{page:app-f}}) and App. G (p. {{page:app-g}}) |
| C | §3.3 Requirement-to-verification results and NFR targets | C.1 (p. {{page:c-1}}), C.2 (p. {{page:c-2}}), C.3 (p. {{page:c-3}}) |
| D | §3.4 Final tests and independent acceptance | D.1 (p. {{page:d-1}}), D.2 (p. {{page:d-2}}), D.3 (p. {{page:d-3}}), D.4 (p. {{page:d-4}}), D.5 (p. {{page:d-5}}) |
| D | §3.4 Defects, deployment and handoff | D.6 (p. {{page:d-6}}), D.7 (p. {{page:d-7}}), D.8 (p. {{page:d-8}}), D.9 (p. {{page:d-9}}) |
| D | §3.4 Definition of Done and remaining debt | D.10 (p. {{page:d-10}}), D.11 (p. {{page:d-11}}) |
| E | §3.5 and §4.1 Demonstration video | E.1 (p. {{page:e-1}}), E.2 (p. {{page:e-2}}) |

### Sources

Source tags as in Deliverables 1 and 2 (D1, D2, FD, GWS, L5, KIT, SG, LEB2, SRS, SDS, ADR, #n). FD is the handout `project_final_delivery_v1.pdf`. The full list is in References, page {{page:references}}.

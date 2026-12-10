# Part D. Final QA and Product Definition of Done {#part-d}

<!-- FD §1 (20 points), §3.4, §4.1 Part D, §4.2 "Tests and history" and "Reproduction and safe access". -->

To fill: one or two summary lines: final test counts on the `v3.0` commit, UAT re-test result, open defects and blockers, DoD verdict. Source: D.1 to D.11. Fill: after the final release, `from v3.0`.

## D.1 Final build and test run {#d-1}

> To fill: the commands, the `v3.0` commit and readable output of the build and the full automated suites (server and browser) with passed, failed and skipped counts; every required test enabled. Source: a run on the `v3.0` commit (CI and local). Fill: after the final release, `from v3.0`.

## D.2 CI output for the final commit {#d-2}

> To fill: the CI runs on the release PR and the `v3.0` commit (`ci-docker.yml`, `ci-windows.yml`) with their run IDs, jobs and results, and the passed, failed and skipped counts of each test job. Source: GitHub Actions. Fill: after the final release, `from v3.0`.

## D.3 Two test excerpts {#d-3}

> To fill: two short actual test excerpts with setup, assertions and execution result: one domain or cross-feature rule (for example a streak or day-total test) and one access restriction. Source: `server/test/`, `client/test/`, run on `v3.0`. Fill: after the final release, `from v3.0` (the rule excerpt can use F-16 after F-16).

## D.4 Integration and system checks {#d-4}

> To fill: integration and system checks on the integrated product (Docker build, browser tests against the running app, post-deploy smoke test), and a note that every required test stays enabled with meaningful assertions (any skip explained). Source: CI and the deploy run on `v3.0`. Fill: after the final release, `from v3.0`.

## D.5 Independent UAT and re-tests {#d-5}

> To fill: the Lab 6 UAT cases reused where relevant (UAT-01 to UAT-04) and the re-test of journeys affected by later changes: tester (not a developer), case, expected and actual result, release ID. Source: `docs/labs/lab-06/uat-cases/`, the re-test rows in `docs/deliverable-2/status.md` and the "Results at `v2.1`" gaps of `docs/traceability.md`. Fill: after the final release, `from v3.0`.

## D.6 Defect register {#d-6}

> To fill: every known defect: ID, severity, affected behaviour, status, fix version and re-test version, and any blocker. Source: GitHub Issues labelled as defects, Lab 6 findings, the release records (for example OBS-1). Fill: after the final release, `from v3.0`.

## D.7 Deployment through the pipeline {#d-7}

> To fill: the `deploy.yml` run that deployed `v3.0` (run ID, commit, revision) and the post-deployment checks with their results. Source: GitHub Actions deploy run; the `v3.0` release record. Fill: after the final release, `from v3.0`.

## D.8 Durable data after restart or redeploy {#d-8}

> To fill: evidence that saved data is retrieved after the expected restart or redeployment (data read before and after). Source: the `v3.0` release record (data compared across the release). Fill: after the final release, `from v3.0`.

## D.9 Reproducible setup summary {#d-9}

> To fill: dependencies, environment variable names with example values, Docker, build, run and test commands, database migration and seed, deployment procedure; synthetic data only; safe test accounts come from the local seed procedure or the private course handoff, never with a real password or secret in the PDF or Git. Source: `README.md`, `.env.example`, `docker-compose.yml`, `deploy/`, `docs/labs/lab-05/deployment.md`. Fill: now; re-check against `v3.0` after the final release.

## D.10 Product Definition of Done review {#d-10}

> To fill: each DoD item (required behaviour, tests, review and integration, independent acceptance, deployment, documents, configuration) with met / not met and the page of its evidence. Source: D.1 to D.9 and Parts A to C. Fill: after the final release, `from v3.0`.

## D.11 Known defects, limitations, technical debt and blockers {#d-11}

> To fill: the one known-limitations list of this PDF, plus technical debt (a design or implementation compromise, not an unfinished feature) and open defects, each with impact and next action; unresolved blockers stated plainly. Other parts refer here. Source: D.6, `docs/deliverable-2/readiness-and-plan.md` open items, the `v3.0` release record. Fill: after the final release, `from v3.0`.

# 0108. An opt-in clock for running the browser tests on another date

Status: chosen by phittayanan in Issue #213 on 2026-12-09 (option A of three). projectnewy reviews it in the #213 PR.

## Context

Two browser tests failed only on some days of the month: TC-36 on days 1 to 5 (#211) and TC-150 on the 2nd (#213). Both failed because the test assumed a day was on the month the calendar showed. A run on the real date cannot show such a failure on other days, so a reviewer could not repeat the "fails before the fix" run for #213.

## Decision

1. `client/test/fake-now.mjs` moves the clock of the Node processes that load it: the Playwright test runner and the test server it starts (`test/serve.js` inherits `NODE_OPTIONS`). `new Date()` and `Date.now()` then start from `FAKE_NOW` and keep running; dates built from a value are not changed.
2. It does nothing unless `FAKE_NOW` is set, and it stops with an error when `FAKE_NOW` is not a valid date. CI and normal runs do not load it.
3. Use, from `client/`: `FAKE_NOW=2027-01-02T03:00:00Z NODE_OPTIONS=--import=./test/fake-now.mjs npx playwright test`. The time is UTC; 03:00 UTC is 10:00 in Asia/Bangkok, the app's day.

## Limit

- The browser keeps the real clock. Tests that read the date in the browser, for example TC-27, which sets the browser clock itself, or the date box default, may differ from the server under `FAKE_NOW`. A result under `FAKE_NOW` counts only for the tests it was run for, and the PR names them.
- Data written by the test server (for example `createdAt`) carries the moved time; the test database is reset between cases.

## Source

Issue #213 and its PR; phittayanan's choice in the Claude Code chat on 2026-12-09, after the independent check found that the #213 red run could not be repeated by a reviewer.

// F-16 Streaks (Issue #205; contract docs/sprints/sprint-3/F-16-streaks.md sections 3 and 10).
// Run in its own process with the zone set to UTC: the calculation must not use the machine zone.
process.env.TZ = 'UTC';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeStreaks } from '../src/services/streak-rules.js';

// TC-41 input: goal 2026-11-01 to 2026-11-30, target 30, today 2026-11-10.
// Met on 11-01 to 11-03, 11-05, 11-06, 11-08, 11-09; 11-04 has 29.99; 11-07 has nothing.
const goal = { startDate: '2026-11-01', endDate: '2026-11-30', dailyTarget: 30 };
const today = '2026-11-10';
const met = ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-05', '2026-11-06', '2026-11-08', '2026-11-09'];
const entries = [...met.map(entryDate => ({ entryDate, value: 30 })), { entryDate: '2026-11-04', value: 29.99 }];

test('TC-41: current and best streak with today not met, below target and met; a miss yesterday', () => {
  // (a) nothing today: today does not end the run, so current is the run ending yesterday (11-08, 11-09).
  assert.deepEqual(computeStreaks(goal, entries, today), { current: 2, best: 3 });
  // (b) 29 today is below the target: the same as nothing today.
  assert.deepEqual(computeStreaks(goal, [...entries, { entryDate: today, value: 29 }], today), { current: 2, best: 3 });
  // (c) 30 today meets the target, so today is counted: 11-08, 11-09, 11-10.
  assert.deepEqual(computeStreaks(goal, [...entries, { entryDate: today, value: 30 }], today), { current: 3, best: 3 });
  // (d) yesterday missed: the run ending yesterday is empty. Best is still 11-01 to 11-03 (AC-16.2: not the latest run).
  assert.deepEqual(computeStreaks(goal, entries.filter(entry => entry.entryDate !== '2026-11-09'), today), { current: 0, best: 3 });
});

test('TC-160: a goal not started is 0 and 0; an ended goal has no current streak and keeps its best; a one-day goal', () => {
  assert.deepEqual(computeStreaks({ startDate: '2026-11-11', endDate: '2026-11-30', dailyTarget: 30 }, [], today), { current: 0, best: 0 });
  const ended = { startDate: '2026-11-01', endDate: '2026-11-05', dailyTarget: 30 };
  assert.deepEqual(computeStreaks(ended, [{ entryDate: '2026-11-04', value: 30 }, { entryDate: '2026-11-05', value: 30 }], today), { current: null, best: 2 });
  const oneDay = { startDate: today, endDate: today, dailyTarget: 30 };
  assert.deepEqual(computeStreaks(oneDay, [{ entryDate: today, value: 30 }], today), { current: 1, best: 1 });
  assert.deepEqual(computeStreaks(oneDay, [], today), { current: 0, best: 0 });
});

test('TC-160: the end date is today, so the goal still has a current streak; several entries of one day add exactly', () => {
  const lastDay = { startDate: '2026-11-08', endDate: today, dailyTarget: 0.8 };
  const rows = [{ entryDate: '2026-11-09', value: 0.7 }, { entryDate: '2026-11-09', value: 0.1 }, { entryDate: today, value: 0.8 }];
  assert.deepEqual(computeStreaks(lastDay, rows, today), { current: 2, best: 2 });
});

test('TC-161: each day is judged against its own target after a target change', () => {
  // Target 30 from 11-01, 20 from 11-09; 25 on 11-08, 11-09 and 11-10: 11-08 is a miss, 11-09 and 11-10 are met.
  const changed = { startDate: '2026-11-01', endDate: '2026-11-30', dailyTarget: 20,
    targets: [{ effectiveFrom: '2026-11-09', dailyTarget: 20 }, { effectiveFrom: '2026-11-01', dailyTarget: 30 }] };
  const rows = ['2026-11-08', '2026-11-09', today].map(entryDate => ({ entryDate, value: 25 }));
  assert.deepEqual(computeStreaks(changed, rows, today), { current: 2, best: 2 });
  // A Time goal (OP-16.4): minutes are compared as numbers, with no unit change.
  const time = { startDate: '2026-11-01', endDate: '2026-11-30', dailyTarget: 480 };
  assert.deepEqual(computeStreaks(time, [{ entryDate: '2026-11-09', value: 480 }, { entryDate: today, value: 479 }], today), { current: 1, best: 1 });
});

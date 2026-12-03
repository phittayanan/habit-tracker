// F-16 streaks (contract docs/sprints/sprint-3/F-16-streaks.md section 3): computed on every read, never stored.
// Dates are Asia/Bangkok dates as YYYY-MM-DD text. Values and targets have at most 2 decimal places,
// so whole hundredths add and compare exactly (as F-09).
import { targetOn } from './progress-rules.js';

const dayNumber = text => Math.round(Date.parse(`${text}T00:00:00Z`) / 86400000);
const hundredths = number => Math.round(number * 100);

export function computeStreaks(goal, entries, today) {
  const ended = today > goal.endDate;
  const lastDay = ended ? goal.endDate : today;
  const totals = new Map();
  for (const entry of entries) {
    if (entry.entryDate >= goal.startDate && entry.entryDate <= lastDay) totals.set(entry.entryDate, (totals.get(entry.entryDate) || 0) + hundredths(entry.value));
  }
  // A day is met when its total is at least that day's target (BR-07, BR-12, F-14 versions).
  const met = new Set([...totals].filter(([day, total]) => total >= hundredths(targetOn(goal, day))).map(([day]) => dayNumber(day)));
  // Best: the longest run of consecutive met days. Only met days are visited, so an old start date costs nothing.
  let best = 0;
  for (const number of met) {
    if (met.has(number - 1)) continue;
    let length = 1;
    while (met.has(number + length)) length++;
    best = Math.max(best, length);
  }
  if (ended) return { current: null, best };
  // Today not met does not end the run: count back from yesterday; once today is met it is counted (BR-13).
  let at = met.has(dayNumber(today)) ? dayNumber(today) : dayNumber(today) - 1;
  let current = 0;
  while (met.has(at)) { current++; at--; }
  return { current, best };
}

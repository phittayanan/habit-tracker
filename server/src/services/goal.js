import { computeHistory, computeProgress } from './progress-rules.js';
import { computeStreaks } from './streak-rules.js';
import { parseReminder, toReminder } from './reminder-rules.js';
import { bangkokToday, goalState, targetWithinMaximum, targetAboveMinimum, hasActiveGoal, parseTargetChange, effectiveFrom } from './goal-rules.js';
const dateText = value => value.toISOString().slice(0, 10);
const dateValue = text => new Date(`${text}T00:00:00Z`);
export function toGoal(row, today) {
  return {
    id: row.id, templateId: row.templateId, dailyTarget: Number(row.dailyTarget),
    startDate: dateText(row.startDate), endDate: dateText(row.endDate), state: goalState(dateText(row.endDate), today),
    template: { id: row.template.id, name: row.template.name, unit: row.template.unit, kind: row.template.kind,
      minValue: Number(row.template.minValue), maxValue: Number(row.template.maxValue) },
    // F-17 (section 7): the stored reminder, or null when the goal has none.
    reminder: toReminder(row.reminder),
  };
}
// One goal with progress (F-09) and streaks (F-16), all from the same today so they cannot disagree across midnight.
function withStats(row, entries, today) {
  const goal = toGoal(row, today);
  const own = entries.filter(entry => entry.goalId === row.id).map(entry => ({ entryDate: dateText(entry.entryDate), value: Number(entry.value) }));
  // Each day is judged against its own target version (F-14, ADR 0075).
  const targets = row.targets.map(version => ({ effectiveFrom: dateText(version.effectiveFrom), dailyTarget: Number(version.dailyTarget) }));
  const streaks = computeStreaks({ ...goal, targets }, own, today);
  const history = computeHistory({ ...goal, targets }, own, today);
  return { item: { ...goal, progress: computeProgress({ ...goal, targets }, own, today), currentStreak: streaks.current }, bestStreak: streaks.best,
    todayTotal: history[history.length - 1].total, history };
}
const goalInclude = { template: true, targets: true, reminder: true };
const entryFields = { goalId: true, entryDate: true, value: true };
export async function listGoals(db, user, now = new Date()) {
  const today = bangkokToday(now);
  const rows = await db.goal.findMany({ where: { participantId: user.id }, include: goalInclude, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }] });
  const entries = rows.length ? await db.entry.findMany({ where: { goalId: { in: rows.map(row => row.id) } }, select: entryFields }) : [];
  // v3.2 (AC-09.13): the list also carries today's total, the 12-day history and bestStreak.
  return rows.map(row => { const { item, bestStreak, todayTotal, history } = withStats(row, entries, today); return { ...item, bestStreak, todayTotal, history }; });
}
// F-16 GET /api/goals/:id: the list item plus bestStreak (contract section 7). The route has already checked the owner.
export async function readGoal(db, user, goalId, now = new Date()) {
  const today = bangkokToday(now);
  const row = await db.goal.findFirst({ where: { id: goalId, participantId: user.id }, include: goalInclude });
  if (!row) return null;
  const entries = await db.entry.findMany({ where: { goalId }, select: entryFields });
  const { item, bestStreak } = withStats(row, entries, today);
  return { ...item, bestStreak };
}
export async function createGoal(db, user, data) {
  return db.$transaction(async tx => {
    // This lock serializes both same-user creates and future F-04 template edits.
    // Read the current range only after acquiring the lock, in the same transaction.
    const [template] = await tx.$queryRaw`SELECT id, name, unit, kind::text AS kind, state::text AS state, min_value AS "minValue", max_value AS "maxValue" FROM "Template" WHERE id = ${data.templateId} FOR UPDATE`;
    if (!template) return { ok: false, status: 400, code: 'VALIDATION_ERROR', message: 'Choose an existing template.' };
    // A validation row, so it comes before the target rules (F-07 section 4, ADR 0065).
    if (template.kind === 'TIME' && !Number.isInteger(data.dailyTarget)) return { ok: false, status: 400, code: 'VALIDATION_ERROR', message: 'Target must be whole minutes.' };
    // F-05: after all validation rows and before the other rule rows. The state is read under the lock.
    if (template.state === 'RETIRED') return { ok: false, status: 409, code: 'TEMPLATE_RETIRED', message: 'This template is retired and cannot be used for a new goal.' };
    if (!targetWithinMaximum(data.dailyTarget, Number(template.maxValue))) return { ok: false, status: 400, code: 'TARGET_ABOVE_TEMPLATE_MAX', message: 'Daily target must not exceed the template maximum.' };
    if (!targetAboveMinimum(data.dailyTarget, Number(template.minValue))) return { ok: false, status: 400, code: 'TARGET_NOT_ABOVE_TEMPLATE_MIN', message: 'Daily target must be above the template minimum.' };
    // Compute today after waiting for the lock, so a Bangkok midnight during a wait
    // cannot leave an ended goal blocking a new one.
    const today = bangkokToday();
    const existing = await tx.goal.findMany({ where: { participantId: user.id, templateId: data.templateId, endDate: { gte: dateValue(today) } }, select: { endDate: true } });
    if (hasActiveGoal(existing.map(row => dateText(row.endDate)), today)) return { ok: false, status: 409, code: 'ACTIVE_GOAL_EXISTS', message: 'You already have an active goal for this template.' };
    const row = await tx.goal.create({ data: { participantId: user.id, templateId: data.templateId, dailyTarget: data.dailyTarget.toFixed(2), startDate: dateValue(data.startDate), endDate: dateValue(data.endDate) } });
    // F-14 (AC-14.8): the first target version, in the same transaction.
    await tx.goalTarget.create({ data: { goalId: row.id, effectiveFrom: row.startDate, dailyTarget: row.dailyTarget } });
    return { ok: true, goal: toGoal({ ...row, template }, today) };
  });
}

const goalNotFound = { ok: false, status: 404, code: 'GOAL_NOT_FOUND', message: 'Goal not found.' };
// F-14 PATCH /api/goals/:id. Checks in contract section 4 order: goal (404), body (400), ended (409), range (400).
export async function changeTarget(db, user, goalId, body) {
  return db.$transaction(async tx => {
    // The goal-row lock serializes changes of one goal (and entry saves, F-08 section 8).
    const [locked] = await tx.$queryRaw`SELECT id FROM "Goal" WHERE id = ${goalId} AND participant_id = ${user.id} FOR UPDATE`;
    if (!locked) return goalNotFound;
    const parsed = parseTargetChange(body);
    if (!parsed.ok) return parsed;
    const target = parsed.data.dailyTarget;
    const row = await tx.goal.findUniqueOrThrow({ where: { id: goalId }, include: { template: true, reminder: true } });
    // Section 4 order 4, a validation row before the ended check (ADR 0065, ADR 0093). A used template cannot change kind.
    if (row.template.kind === 'TIME' && !Number.isInteger(target)) return { ok: false, status: 400, code: 'VALIDATION_ERROR', message: 'Target must be whole minutes.' };
    // Today is read after the lock, as goal creation does, so a wait across Bangkok midnight uses the new day.
    const today = bangkokToday();
    const startDate = dateText(row.startDate);
    if (goalState(dateText(row.endDate), today) === 'ENDED') return { ok: false, status: 409, code: 'GOAL_ENDED', message: 'This goal has ended and cannot be changed.' };
    // A goal on a retired template can still change its target (ADR 0017); BR-08 keeps a used template's range fixed.
    if (!targetWithinMaximum(target, Number(row.template.maxValue))) return { ok: false, status: 400, code: 'TARGET_ABOVE_TEMPLATE_MAX', message: 'Daily target must not exceed the template maximum.' };
    if (!targetAboveMinimum(target, Number(row.template.minValue))) return { ok: false, status: 400, code: 'TARGET_NOT_ABOVE_TEMPLATE_MIN', message: 'Daily target must be above the template minimum.' };
    // Sending the current target writes nothing (OP-14.3).
    if (Math.round(target * 100) === Math.round(Number(row.dailyTarget) * 100)) return { ok: true, goal: toGoal(row, today) };
    const from = effectiveFrom(startDate, today);
    // A goal created while the app was rolled back has no version: keep its old target for earlier days (AC-14.8).
    const baseline = await tx.goalTarget.findFirst({ where: { goalId, effectiveFrom: { lte: row.startDate } } });
    if (!baseline && from !== startDate) await tx.goalTarget.create({ data: { goalId, effectiveFrom: row.startDate, dailyTarget: row.dailyTarget } });
    // ADR 0077: one version per goal and date; a second change that day replaces it.
    await tx.goalTarget.upsert({ where: { goalId_effectiveFrom: { goalId, effectiveFrom: dateValue(from) } },
      create: { goalId, effectiveFrom: dateValue(from), dailyTarget: target.toFixed(2) }, update: { dailyTarget: target.toFixed(2) } });
    // ADR 0075: daily_target always holds the latest target.
    const updated = await tx.goal.update({ where: { id: goalId }, data: { dailyTarget: target.toFixed(2) }, include: { template: true, reminder: true } });
    return { ok: true, goal: toGoal(updated, today) };
  });
}

// F-17 PUT /api/goals/:id/reminder. The route has already answered 404 for a goal that is not the caller's (section 4 order 3).
// Checks continue in section 4 order: body (400), then ended (409). Saving again replaces the one reminder (ADR 0086).
export async function setReminder(db, user, goalId, body) {
  const parsed = parseReminder(body);
  if (!parsed.ok) return parsed;
  return db.$transaction(async tx => {
    // The goal-row lock serializes reminder saves with each other and with target changes of the goal.
    const [locked] = await tx.$queryRaw`SELECT end_date AS "endDate" FROM "Goal" WHERE id = ${goalId} AND participant_id = ${user.id} FOR UPDATE`;
    if (!locked) return goalNotFound;
    // ADR 0087: set or change while the end date is today or later; today is read after the lock.
    if (goalState(dateText(locked.endDate), bangkokToday()) === 'ENDED') return { ok: false, status: 409, code: 'GOAL_ENDED', message: 'This goal has ended and cannot be changed.' };
    const row = await tx.goalReminder.upsert({ where: { goalId }, create: { goalId, ...parsed.data }, update: parsed.data });
    return { ok: true, reminder: toReminder(row) };
  });
}
// F-17 DELETE /api/goals/:id/reminder: also on an ended goal (ADR 0087); none to remove is still a success (OP-17.3).
export async function removeReminder(db, user, goalId) {
  await db.goalReminder.deleteMany({ where: { goalId, goal: { participantId: user.id } } });
}

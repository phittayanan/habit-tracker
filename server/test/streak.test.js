// F-16 Streaks (Issue #205): TC-162, TC-163 and TC-176 against a real database
// (contract docs/sprints/sprint-3/F-16-streaks.md sections 4, 7 and 10).
import { before, beforeEach, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import { createApp, protectedRoutes } from '../src/app.js';
import { listGoals } from '../src/services/goal.js';
import { readCalendar } from '../src/services/calendar.js';

if (!process.env.TEST_DATABASE_URL || process.env.TEST_DATABASE_URL === process.env.DATABASE_URL) throw new Error('Separate disposable test database required.');
const db = new PrismaClient({ datasources: { db: { url: process.env.TEST_DATABASE_URL } } });
let app, a, b, manager, water, sleep, cookies;
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const day = n => new Date(Date.parse(`${today()}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const asDate = text => new Date(`${text}T00:00:00Z`);
async function makeGoal({ participant = a, template = water, target = 8, start, end }) {
  const goal = await db.goal.create({ data: { participantId: participant.id, templateId: template.id, dailyTarget: target, startDate: asDate(start), endDate: asDate(end) } });
  await db.goalTarget.create({ data: { goalId: goal.id, effectiveFrom: asDate(start), dailyTarget: target } });
  return goal;
}
const enter = (goal, date, value) => db.entry.create({ data: { goalId: goal.id, entryDate: asDate(date), value } });
const detail = (id, cookie = cookies.a) => {
  const call = request(app).get(`/api/goals/${id}`);
  return cookie ? call.set('Cookie', cookie) : call;
};
const streaks = async id => {
  const { goal } = (await detail(id).expect(200)).body;
  return [goal.currentStreak, goal.bestStreak];
};

before(async () => db.$connect());
beforeEach(async () => {
  await db.entry.deleteMany(); await db.goal.deleteMany(); await db.template.deleteMany(); await db.session.deleteMany(); await db.user.deleteMany();
  [a, b, manager] = await Promise.all(['PARTICIPANT', 'PARTICIPANT', 'MANAGER'].map((role, i) => db.user.create({ data: {
    username: `streak-user-${i}`, displayName: `Streak User ${i}`, role, passwordHash: 'unused-generated-session-fixture',
  } })));
  cookies = {};
  for (const [key, user] of Object.entries({ a, b, manager })) {
    const id = randomBytes(32).toString('base64url');
    await db.session.create({ data: { id, userId: user.id, createdAt: new Date(), expiresAt: new Date(Date.now() + 3600000) } });
    cookies[key] = `sid=${id}`;
  }
  water = await db.template.create({ data: { name: 'Water', unit: 'glasses', minValue: 1, maxValue: 12, createdBy: manager.id } });
  sleep = await db.template.create({ data: { name: 'Sleep', unit: 'hours', minValue: 1, maxValue: 12, createdBy: manager.id } });
  app = createApp({ db });
});
after(async () => db.$disconnect());

test('TC-162: a new entry, an edit below target, an edit back and a delete change both streaks on the next read', async () => {
  const goal = await makeGoal({ start: day(-3), end: day(10) });
  const rows = [];
  for (const n of [-3, -2, -1]) rows.push(await enter(goal, day(n), 8));
  const middle = rows[1];
  assert.deepEqual(await streaks(goal.id), [3, 3]);
  const edit = value => request(app).patch(`/api/goals/${goal.id}/entries/${middle.id}`).set('Cookie', cookies.a).send({ value }).expect(200);
  await edit(2);
  assert.deepEqual(await streaks(goal.id), [1, 1]);
  await edit(8);
  assert.deepEqual(await streaks(goal.id), [3, 3]);
  await request(app).delete(`/api/goals/${goal.id}/entries/${middle.id}`).set('Cookie', cookies.a).expect(204);
  assert.deepEqual(await streaks(goal.id), [1, 1]);
  // A new entry today that meets the target joins the run ending yesterday.
  await request(app).post(`/api/goals/${goal.id}/entries`).set('Cookie', cookies.a).send({ entryDate: day(0), value: 8 }).expect(201);
  assert.deepEqual(await streaks(goal.id), [2, 2]);
});

test('TC-163: list and detail fields; null for an ended goal; 401, 403 and 404 in contract order', async () => {
  const running = await makeGoal({ start: day(-5), end: day(5) });
  for (const n of [-2, -1]) await enter(running, day(n), 8);
  const ended = await makeGoal({ template: sleep, start: day(-10), end: day(-5) });
  for (const n of [-6, -5]) await enter(ended, day(n), 8);

  const list = (await request(app).get('/api/goals').set('Cookie', cookies.a).expect(200)).body.goals;
  const runningItem = list.find(goal => goal.id === running.id);
  const endedItem = list.find(goal => goal.id === ended.id);
  assert.equal(runningItem.currentStreak, 2);
  assert.ok(Object.hasOwn(endedItem, 'currentStreak'));
  assert.equal(endedItem.currentStreak, null);
  // The list as other callers: B sees only B's goals, the Manager 403, anonymous 401.
  assert.deepEqual((await request(app).get('/api/goals').set('Cookie', cookies.b).expect(200)).body.goals, []);
  assert.equal((await request(app).get('/api/goals').set('Cookie', cookies.manager)).status, 403);
  assert.equal((await request(app).get('/api/goals')).status, 401);

  // AC-09.13: the list item also carries bestStreak, todayTotal and the 12-day history; the detail does not carry the last two.
  assert.equal(runningItem.bestStreak, 2);
  assert.equal(endedItem.bestStreak, 2);
  const { todayTotal: runningToday, history: runningHistory, ...runningDetail } = runningItem;
  const { todayTotal: endedToday, history: endedHistory, ...endedDetail } = endedItem;
  assert.deepEqual([runningToday, runningHistory.length, endedToday, endedHistory.length], [0, 12, 0, 12]);
  // Section 7: the detail is the list item (without todayTotal and history) plus bestStreak.
  assert.deepEqual((await detail(running.id).expect(200)).body, { goal: { ...runningDetail, bestStreak: 2 } });
  assert.deepEqual((await detail(ended.id).expect(200)).body, { goal: { ...endedDetail, bestStreak: 2 } });

  const notFound = { error: { code: 'GOAL_NOT_FOUND', message: 'Goal not found.' } };
  assert.deepEqual((await detail(running.id, cookies.b).expect(404)).body, notFound);
  assert.equal((await detail(running.id, cookies.manager)).status, 403);
  assert.equal((await detail(running.id, null)).status, 401);
  // A Manager with a bad id still gets 403: the role check comes before the id (section 4).
  assert.equal((await detail('abc', cookies.manager)).status, 403);
  for (const id of ['99999', 'abc', '01', '1.5', '+1', '0', '-1', '2147483648']) {
    assert.deepEqual((await detail(id).expect(404)).body, notFound, id);
  }
  const route = protectedRoutes.find(entry => entry.method === 'get' && entry.path === '/api/goals/:id');
  assert.ok(route, 'TC-08 lists get /api/goals/:id');
  assert.deepEqual(route.roles, ['PARTICIPANT']);
});

test('TC-176: on the first day of a month the calendar shows the same current streak as the goals list, for today only', async () => {
  // D = 2026-12-01 in Asia/Bangkok (12:00); met every day from D-6 (2026-11-25) to D.
  const now = new Date('2026-12-01T05:00:00Z');
  const goal = await makeGoal({ start: '2026-11-20', end: '2026-12-31' });
  for (const date of ['2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01']) await enter(goal, date, 8);

  const listed = (await listGoals(db, a, now)).find(item => item.id === goal.id);
  assert.equal(listed.currentStreak, 7);

  const december = await readCalendar(db, a, '2026-12', now);
  const todayItem = december.days.find(item => item.date === '2026-12-01');
  assert.equal(todayItem.goals[0].currentStreak, 7, 'same number as the goals list');
  for (const item of december.days.filter(item => item.date !== '2026-12-01')) {
    for (const card of item.goals) assert.ok(!Object.hasOwn(card, 'currentStreak'), item.date);
  }
  const november = await readCalendar(db, a, '2026-11', now);
  for (const item of november.days) {
    for (const card of item.goals) assert.ok(!Object.hasOwn(card, 'currentStreak'), item.date);
  }
});

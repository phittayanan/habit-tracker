// v3.2 Issue B1: TC-189 against a real database (AC-09.13, docs/sprints/sprint-3/F-16-streaks.md section 7).
import { before, beforeEach, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import { createApp } from '../src/app.js';

if (!process.env.TEST_DATABASE_URL || process.env.TEST_DATABASE_URL === process.env.DATABASE_URL) throw new Error('Separate disposable test database required.');
const db = new PrismaClient({ datasources: { db: { url: process.env.TEST_DATABASE_URL } } });
let app, a, b, manager, water, cookies;
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const day = n => new Date(Date.parse(`${today()}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const asDate = text => new Date(`${text}T00:00:00Z`);
async function makeGoal({ participant = a, target = 8, start, end }) {
  const goal = await db.goal.create({ data: { participantId: participant.id, templateId: water.id, dailyTarget: target, startDate: asDate(start), endDate: asDate(end) } });
  await db.goalTarget.create({ data: { goalId: goal.id, effectiveFrom: asDate(start), dailyTarget: target } });
  return goal;
}
const enter = (goal, date, value) => db.entry.create({ data: { goalId: goal.id, entryDate: asDate(date), value } });
const list = (cookie = cookies.a) => {
  const call = request(app).get('/api/goals');
  return cookie ? call.set('Cookie', cookie) : call;
};

before(async () => db.$connect());
beforeEach(async () => {
  await db.entry.deleteMany(); await db.goal.deleteMany(); await db.template.deleteMany(); await db.session.deleteMany(); await db.user.deleteMany();
  [a, b, manager] = await Promise.all(['PARTICIPANT', 'PARTICIPANT', 'MANAGER'].map((role, i) => db.user.create({ data: {
    username: `overview-user-${i}`, displayName: `Overview User ${i}`, role, passwordHash: 'unused-generated-session-fixture',
  } })));
  cookies = {};
  for (const [key, user] of Object.entries({ a, b, manager })) {
    const id = randomBytes(32).toString('base64url');
    await db.session.create({ data: { id, userId: user.id, createdAt: new Date(), expiresAt: new Date(Date.now() + 3600000) } });
    cookies[key] = `sid=${id}`;
  }
  water = await db.template.create({ data: { name: 'Water', unit: 'glasses', minValue: 1, maxValue: 12, createdBy: manager.id } });
  app = createApp({ db });
});
after(async () => db.$disconnect());

test('TC-189: the list gives today total, the 12-day history (oldest first, today last) and bestStreak, computed from entries', async () => {
  const goal = await makeGoal({ start: day(-20), end: day(10) });
  // Run of 3 met days long ago (best 3), then a gap, then yesterday met and today partly done.
  for (const n of [-15, -14, -13]) await enter(goal, day(n), 8);
  await enter(goal, day(-1), 9);
  await enter(goal, day(0), 2); await enter(goal, day(0), 3);
  const { goals } = (await list().expect(200)).body;
  assert.equal(goals.length, 1);
  const item = goals[0];
  assert.equal(item.todayTotal, 5);
  assert.equal(item.bestStreak, 3);
  assert.equal(item.currentStreak, 1);
  assert.equal(item.history.length, 12);
  assert.deepEqual(item.history[11], { date: day(0), total: 5, met: false });
  assert.deepEqual(item.history[10], { date: day(-1), total: 9, met: true });
  assert.deepEqual(item.history[0], { date: day(-11), total: 0, met: false });
  assert.deepEqual(item.history.map(h => h.date), Array.from({ length: 12 }, (_, i) => day(i - 11)));
  // the history sits inside the 12 days: the run of day(-15..-13) is outside it but still counts for bestStreak.
  const one = (await request(app).get(`/api/goals/${goal.id}`).set('Cookie', cookies.a).expect(200)).body.goal;
  assert.equal(one.bestStreak, item.bestStreak);
});

test('TC-189: days before the goal starts are met:null, today with a met total is met:true, totals add as hundredths', async () => {
  const goal = await makeGoal({ start: day(-2), end: day(10), target: 0.8 });
  await enter(goal, day(0), 0.7); await enter(goal, day(0), 0.1);
  const [item] = (await list().expect(200)).body.goals;
  assert.equal(item.todayTotal, 0.8);
  assert.deepEqual(item.history[11], { date: day(0), total: 0.8, met: true });
  assert.deepEqual(item.history[8], { date: day(-3), total: 0, met: null });
  assert.deepEqual(item.history[9], { date: day(-2), total: 0, met: false });
});

test('TC-189: each day is judged against its own target version', async () => {
  const goal = await makeGoal({ start: day(-5), end: day(10), target: 4 });
  await db.goalTarget.create({ data: { goalId: goal.id, effectiveFrom: asDate(day(-1)), dailyTarget: 10 } });
  await enter(goal, day(-3), 4); await enter(goal, day(-1), 4);
  const [item] = (await list().expect(200)).body.goals;
  assert.equal(item.history[8].met, true);
  assert.equal(item.history[10].met, false);
});

test('TC-189: an ended goal has todayTotal 0, history of days after its end are met:null, currentStreak stays null', async () => {
  const goal = await makeGoal({ start: day(-10), end: day(-3) });
  for (const n of [-5, -4, -3]) await enter(goal, day(n), 8);
  const [item] = (await list().expect(200)).body.goals;
  assert.equal(item.todayTotal, 0);
  assert.equal(item.currentStreak, null);
  assert.equal(item.bestStreak, 3);
  assert.equal(item.history[11].met, null);
  assert.equal(item.history[8].met, true);
});

test('TC-189: B sees only B goals; the Manager gets 403; anonymous gets 401', async () => {
  const goal = await makeGoal({ start: day(-2), end: day(10) });
  await enter(goal, day(0), 8);
  assert.deepEqual((await list(cookies.b).expect(200)).body.goals, []);
  await list(cookies.manager).expect(403);
  await list(null).expect(401);
});

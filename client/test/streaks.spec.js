// F-16 Streaks (Issue #205): TC-42, TC-164, TC-165 and TC-166 at 375 px and 1280 px
// (contract docs/sprints/sprint-3/F-16-streaks.md sections 6 and 10, OP-16.4).
import { test, expect } from '@playwright/test';
import { PrismaClient } from '../../server/node_modules/@prisma/client/default.js';
import bcrypt from '../../server/node_modules/bcryptjs/index.js';
import { randomBytes } from 'node:crypto';
if (!process.env.TEST_DATABASE_URL || process.env.TEST_DATABASE_URL === process.env.DATABASE_URL) throw new Error('Separate test database required.');
const db = new PrismaClient({ datasources: { db: { url: process.env.TEST_DATABASE_URL } } });
test.use({ locale: 'en-US', timezoneId: 'America/Los_Angeles' });
const password = randomBytes(24).toString('base64url');
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const day = n => new Date(Date.parse(`${today()}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
// Dates in words (AC-11.20): "Fri 11 Dec", "15 Dec 2026".
const dateWords = (text, year = false) => { const part = options => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options }).format(new Date(`${text}T00:00:00Z`)); return year ? `${Number(text.slice(8))} ${part({ month: 'short' })} ${text.slice(0, 4)}` : `${part({ weekday: 'short' })} ${Number(text.slice(8))} ${part({ month: 'short' })}`; };
const asDate = text => new Date(`${text}T00:00:00Z`);
const format = (text, options) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options }).format(asDate(text));
const label = text => format(text, { day: 'numeric', month: 'long' });
const heading = text => format(text, { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
const monthTitle = text => format(`${text.slice(0, 7)}-01`, { month: 'long', year: 'numeric' });
const phone = () => test.info().project.name === '375px';
const fits = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
let manager, a, b, water, reading, sleep, other;
async function makeGoal(user, name, unit, kind, max, target, start, end) {
  const template = await db.template.create({ data: { name, unit, kind, minValue: 0, maxValue: max, createdBy: manager.id } });
  const goal = await db.goal.create({ data: { participantId: user.id, templateId: template.id, dailyTarget: target, startDate: asDate(start), endDate: asDate(end) } });
  await db.goalTarget.create({ data: { goalId: goal.id, effectiveFrom: asDate(start), dailyTarget: target } });
  return goal;
}
const entry = (goal, date, value) => db.entry.create({ data: { goalId: goal.id, entryDate: asDate(date), value } });
test.beforeEach(async () => {
  await db.entry.deleteMany(); await db.goal.deleteMany(); await db.template.deleteMany(); await db.session.deleteMany(); await db.user.deleteMany();
  const passwordHash = await bcrypt.hash(password, 10);
  manager = await db.user.create({ data: { username: 'manager1', displayName: 'Manager One', role: 'MANAGER', passwordHash } });
  a = await db.user.create({ data: { username: 'participant1', displayName: 'Participant One', role: 'PARTICIPANT', passwordHash } });
  b = await db.user.create({ data: { username: 'participant2', displayName: 'Participant Two', role: 'PARTICIPANT', passwordHash } });
  // Water runs: met D-6 to D-4 (best 3), missed D-3 and D-2, met D-1 (current 1); nothing today.
  water = await makeGoal(a, 'Water', 'glasses', 'COUNT', 12, 8, day(-6), day(6));
  for (const n of [-6, -5, -4, -1]) await entry(water, day(n), 8);
  // Reading ended at D-3: met D-5 and D-4 (best 2).
  reading = await makeGoal(a, 'Reading', 'pages', 'COUNT', 100, 20, day(-10), day(-3));
  for (const n of [-5, -4]) await entry(reading, day(n), 20);
  // Sleep (Time) starts in two days: 0 of 0, both streaks 0.
  sleep = await makeGoal(a, 'Sleep', 'minutes', 'TIME', 720, 420, day(2), day(20));
  other = await makeGoal(b, 'Walking', 'steps', 'COUNT', 20000, 5000, day(-3), day(3));
});
test.afterAll(() => db.$disconnect());
async function login(page, username = 'participant1') {
  await page.goto('/login');
  await page.getByLabel('Username', { exact: true }).fill(username);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL(username === 'manager1' ? /\/templates$/ : /\/calendar$/);
}
async function goals(page) {
  await page.getByRole('link', { name: 'Goals', exact: true }).click();
  await expect(page).toHaveURL(/\/goals$/);
}
const goalCard = (page, name) => page.locator('.goal-list > li').filter({ has: page.getByRole('heading', { name, exact: true }) });

test('TC-42: the goals page shows the current streak of running goals only, and Details shows the summary with the best streak', async ({ page }) => {
  await login(page);
  await goals(page);
  await expect(goalCard(page, 'Water')).toContainText('Current streak: 1 day');
  await expect(goalCard(page, 'Water')).not.toContainText('1 days');
  await expect(goalCard(page, 'Reading')).not.toContainText('Current streak');
  await expect(goalCard(page, 'Sleep')).toContainText('Current streak: 0 days');

  await page.getByRole('link', { name: 'Details of Water', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/goals/${water.id}$`));
  await expect(page.getByRole('heading', { name: 'Water', exact: true })).toBeVisible();
  const main = page.locator('main');
  for (const text of ['Daily target: 8 glasses', `${dateWords(day(-6), true)} – ${dateWords(day(6), true)}`, 'Active', '4 of 7 days met', 'Current streak: 1 day', 'Best streak: 3 days']) await expect(main).toContainText(text);
  // OP-16.4: the detail page is read-only.
  await expect(page.getByRole('button', { name: 'Change target' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Set reminder' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Goals', exact: true }).last().click();
  await expect(page).toHaveURL(/\/goals$/);

  await page.getByRole('link', { name: 'Details of Reading', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Reading', exact: true })).toBeVisible();
  await expect(main).toContainText('Ended');
  await expect(main).toContainText('Best streak: 2 days');
  await expect(main).not.toContainText('Current streak');
  await page.getByRole('link', { name: 'Goals', exact: true }).last().click();

  await page.getByRole('link', { name: 'Details of Sleep', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Sleep', exact: true })).toBeVisible();
  for (const text of ['Daily target: 7 h', 'Active', '0 of 0 days met', 'Current streak: 0 days', 'Best streak: 0 days']) await expect(main).toContainText(text);
});

test('TC-164: another Participant\'s goal and a bad address show "Goal not found."; a reload keeps the page; a Manager sees the role message', async ({ page }) => {
  await login(page);
  await page.goto(`/goals/${other.id}`);
  await expect(page.getByText('Goal not found.', { exact: true })).toBeVisible();
  await page.goto('/goals/abc');
  await expect(page.getByText('Goal not found.', { exact: true })).toBeVisible();
  await page.goto(`/goals/${water.id}`);
  await expect(page.getByRole('heading', { name: 'Water', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Water', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Log out' }).click();
  await login(page, 'manager1');
  await page.goto('/goals/1');
  await expect(page.getByText('This page is not available for your role.', { exact: true })).toBeVisible();
});

test('TC-165: the calendar shows the current streak for today only, and the List view shows none', async ({ page }) => {
  await login(page);
  await expect(page.getByRole('heading', { name: monthTitle(today()), exact: true })).toBeVisible();
  const dayButton = date => page.getByRole('button', { name: new RegExp(`^${label(date)}(, (all goals met|some goals met|no goal met|nothing recorded|today, \\d+ of \\d+ met))?$`) });
  const box = date => page.getByRole(phone() ? 'dialog' : 'region', { name: heading(date), exact: true });
  const card = (scope, name) => scope.getByRole('listitem').filter({ has: page.getByRole('heading', { name, exact: true }) });
  await dayButton(day(0)).click();
  await expect(card(box(day(0)), 'Water')).toContainText('Current streak: 1 day');
  if (phone()) await box(day(0)).getByRole('button', { name: 'Close', exact: true }).click();
  // Yesterday may be in the month before: move back when needed.
  if (day(-1).slice(0, 7) !== day(0).slice(0, 7)) await page.getByRole('button', { name: 'Previous month', exact: true }).click();
  await dayButton(day(-1)).click();
  await expect(card(box(day(-1)), 'Water')).toBeVisible();
  await expect(box(day(-1))).not.toContainText('Current streak');
  if (phone()) await box(day(-1)).getByRole('button', { name: 'Close', exact: true }).click();
  await page.getByRole('button', { name: 'List', exact: true }).click();
  await expect(page.locator('.day-list')).toBeVisible();
  await expect(page.locator('.day-list')).not.toContainText('Current streak');
});

test('TC-166: the new parts fit the width and Details opens and returns by keyboard only', async ({ page }) => {
  await login(page);
  await goals(page);
  expect(await fits(page)).toBe(true);
  // OP-16.4: on a running goal the Tab order is Change target, Details, then the reminder.
  await goalCard(page, 'Water').getByRole('button', { name: 'Change target', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Details of Water', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(goalCard(page, 'Water').getByRole('button', { name: 'Set reminder', exact: true })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`/goals/${water.id}$`));
  await expect(page.getByText('Best streak: 3 days')).toBeVisible();
  expect(await fits(page)).toBe(true);
  const back = page.getByRole('link', { name: 'Goals', exact: true }).last();
  let reached = false;
  for (let i = 0; i < 10 && !reached; i++) { await page.keyboard.press('Tab'); reached = await back.evaluate(el => el === document.activeElement); }
  expect(reached).toBe(true);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/goals$/);
});

// F-14 goal change (Issue #153): TC-158 and TC-159, at 375 px and 1280 px (playwright.config.js projects).
// v3.2 (Issue #259, AC-14.9, OQ-3): the steps start from the goal page's "Daily target" row and run on /goals/:id/target.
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
let a, manager, w, ended, future;
async function makeGoal(name, unit, max, target, start, end, kind = 'COUNT') {
  const template = await db.template.create({ data: { name, unit, kind, minValue: 1, maxValue: max, createdBy: manager.id } });
  const goal = await db.goal.create({ data: { participantId: a.id, templateId: template.id, dailyTarget: target, startDate: asDate(start), endDate: asDate(end) } });
  await db.goalTarget.create({ data: { goalId: goal.id, effectiveFrom: asDate(start), dailyTarget: target } });
  return goal;
}
// The fixtures are dated from today and the change applies from the day it is saved, so both must fall on one Bangkok
// day (Issue #242). A test ends within its timeout: with less than that left before 00:00 (UTC+7, no summer time),
// wait for the new day first.
test.beforeEach(async ({}, testInfo) => {
  const left = 86400000 - (Date.now() + 7 * 3600000) % 86400000;
  if (left < testInfo.timeout) {
    testInfo.setTimeout(testInfo.timeout + left + 1000);
    await new Promise(resolve => setTimeout(resolve, left + 1000));
  }
  await db.entry.deleteMany(); await db.goal.deleteMany(); await db.template.deleteMany(); await db.session.deleteMany(); await db.user.deleteMany();
  const passwordHash = await bcrypt.hash(password, 10);
  manager = await db.user.create({ data: { username: 'manager1', displayName: 'Manager One', role: 'MANAGER', passwordHash } });
  a = await db.user.create({ data: { username: 'participant1', displayName: 'Participant One', role: 'PARTICIPANT', passwordHash } });
  w = await makeGoal('Water', 'glasses', 12, 8, day(-10), day(10));
  for (const n of [-2, 0]) await db.entry.create({ data: { goalId: w.id, entryDate: asDate(day(n)), value: 7 } });
  ended = await makeGoal('Sleep', 'hours', 24, 8, day(-20), day(-1));
  future = await makeGoal('Reading', 'pages', 100, 20, day(3), day(20));
});
test.afterAll(() => db.$disconnect());
async function login(page) {
  await page.goto('/login');
  await page.getByLabel('Username', { exact: true }).fill('participant1');
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  // ADR 0073 point 4: a Participant lands on /calendar.
  await expect(page).toHaveURL(/\/calendar$/);
}
const goalPage = async (page, goal) => { await page.goto(`/goals/${goal.id}`); await expect(page.getByRole('navigation', { name: 'Settings', exact: true })).toBeVisible(); };
const row = page => page.getByRole('link', { name: /^Daily target/ });
const stat = (page, n) => page.getByRole('region', { name: 'Progress', exact: true }).locator('.stat').nth(n);
const fits = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

test('TC-158: change W to 13 (refused, value kept), then 6; no link on an ended goal', async ({ page }) => {
  await login(page);
  await goalPage(page, ended);
  await expect(row(page)).toHaveCount(0);
  await goalPage(page, future);
  await expect(row(page)).toHaveCount(1);
  await goalPage(page, w);
  await expect(stat(page, 0)).toHaveText('Days met 0 of 11');
  await expect(row(page)).toContainText('8 glasses');
  await row(page).click();
  await expect(page).toHaveURL(new RegExp(`/goals/${w.id}/target$`));
  const box = page.getByLabel('Daily target (glasses)', { exact: true });
  await expect(box).toHaveValue('8');
  await expect(page.getByText('The new target applies from today on. Earlier days keep the old target, so their colours do not change.', { exact: true })).toBeVisible();
  await box.fill('13');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('Daily target must not exceed the template maximum.');
  await expect(box).toHaveValue('13');
  await expect(box).toHaveAttribute('aria-invalid', 'true');
  await expect(box).toHaveAccessibleDescription(/Daily target must not exceed the template maximum\./);
  // Save is disabled while the request is in flight.
  let release;
  await page.route(`**/api/goals/${w.id}`, async route => {
    if (route.request().method() !== 'PATCH') { await route.continue(); return; }
    await new Promise(resolve => { release = resolve; }); await route.continue();
  });
  await box.fill('6');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeDisabled();
  release();
  await expect(page).toHaveURL(new RegExp(`/goals/${w.id}$`));
  await expect(row(page)).toContainText('6 glasses');
  await expect(stat(page, 0)).toHaveText('Days met 1 of 11');
  await page.unroute(`**/api/goals/${w.id}`);
  expect(await fits(page)).toBe(true);
  expect(Number((await db.goal.findUniqueOrThrow({ where: { id: w.id } })).dailyTarget)).toBe(6);
});

test('TC-158 (TIME, ADR 0093): a Time target is typed in minutes with the "= 7 h" hint; a fraction shows the API message', async ({ page }) => {
  const time = await makeGoal('Sleep time', 'minutes', 720, 480, day(-5), day(5), 'TIME');
  await login(page);
  await goalPage(page, time);
  await expect(row(page)).toContainText('8 h');
  await row(page).click();
  const box = page.getByLabel('Daily target (minutes)', { exact: true });
  await expect(box).toHaveValue('480');
  await expect(page.getByText('= 8 h', { exact: true })).toBeVisible();
  await box.fill('420');
  await expect(page.getByText('= 7 h', { exact: true })).toBeVisible();
  await expect(box).toHaveAccessibleDescription(/= 7 h/);
  const gap = await box.evaluate(input => input.parentElement.querySelector('.time-hint').getBoundingClientRect().top - input.getBoundingClientRect().bottom);
  expect(gap).toBeGreaterThanOrEqual(0);
  await box.fill('420.5');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('Target must be whole minutes.');
  await expect(box).toHaveValue('420.5');
  await box.fill('430');
  await expect(page.getByText('= 7 h 10 min', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(row(page)).toContainText('7 h 10 min');
  expect(await fits(page)).toBe(true);
  expect(Number((await db.goal.findUniqueOrThrow({ where: { id: time.id } })).dailyTarget)).toBe(430);
});

test('TC-159: keyboard alone opens the row, cancels, opens again and saves a change, with no horizontal scroll', async ({ page }) => {
  await login(page);
  await goalPage(page, w);
  const tabTo = async locator => {
    for (let i = 0; i < 60; i++) { if (await locator.evaluate(el => el === document.activeElement)) return; await page.keyboard.press('Tab'); }
    throw new Error('not reachable by Tab');
  };
  await page.evaluate(() => document.activeElement?.blur());
  await tabTo(row(page));
  await page.keyboard.press('Enter');
  const box = page.getByLabel('Daily target (glasses)', { exact: true });
  await expect(box).toBeFocused();
  expect(await fits(page)).toBe(true);
  await tabTo(page.getByRole('link', { name: 'Cancel', exact: true }));
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`/goals/${w.id}$`));
  await expect(row(page)).toContainText('8 glasses');
  await tabTo(row(page));
  await page.keyboard.press('Enter');
  await expect(box).toBeFocused();
  // Every control of the page is reached by Tab in order: number box, Save, Cancel.
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('6');
  await page.keyboard.press('Tab'); await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeFocused();
  await page.keyboard.press('Tab'); await expect(page.getByRole('link', { name: 'Cancel', exact: true })).toBeFocused();
  await page.keyboard.press('Shift+Tab'); await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`/goals/${w.id}$`));
  await expect(row(page)).toContainText('6 glasses');
  await expect(stat(page, 0)).toHaveText('Days met 1 of 11');
  expect(await fits(page)).toBe(true);
});

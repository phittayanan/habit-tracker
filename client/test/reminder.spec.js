// F-17 stored reminder (Issue #158): TC-173 to TC-175, at 375 px and 1280 px (playwright.config.js projects).
// v3.2 (Issue #259, AC-17.8, OQ-3): the steps start from the goal page's "Reminder" row and run on /goals/:id/reminder; Off replaces "Remove reminder".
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
const asDate = text => new Date(`${text}T00:00:00Z`);
let a, manager, w, e;
async function makeGoal(name, unit, start, end) {
  const template = await db.template.create({ data: { name, unit, minValue: 1, maxValue: 12, createdBy: manager.id } });
  const goal = await db.goal.create({ data: { participantId: a.id, templateId: template.id, dailyTarget: 8, startDate: asDate(start), endDate: asDate(end) } });
  await db.goalTarget.create({ data: { goalId: goal.id, effectiveFrom: asDate(start), dailyTarget: 8 } });
  return goal;
}
test.beforeEach(async () => {
  await db.entry.deleteMany(); await db.goal.deleteMany(); await db.template.deleteMany(); await db.session.deleteMany(); await db.user.deleteMany();
  const passwordHash = await bcrypt.hash(password, 10);
  manager = await db.user.create({ data: { username: 'manager1', displayName: 'Manager One', role: 'MANAGER', passwordHash } });
  a = await db.user.create({ data: { username: 'participant1', displayName: 'Participant One', role: 'PARTICIPANT', passwordHash } });
  w = await makeGoal('Water', 'glasses', day(-5), day(5));
  e = await makeGoal('Sleep', 'hours', day(-20), day(-1));
});
test.afterAll(() => db.$disconnect());
async function login(page) {
  await page.goto('/login');
  await page.getByLabel('Username', { exact: true }).fill('participant1');
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  // ADR 0073 point 4 (F-11, #155): a Participant lands on /calendar.
  await expect(page).toHaveURL(/\/calendar$/);
}
const goalPage = async (page, goal) => { await page.goto(`/goals/${goal.id}`); await expect(page.getByRole('navigation', { name: 'Settings', exact: true })).toBeVisible(); };
const row = page => page.getByRole('link', { name: /^Reminder/ });
const fits = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const stored = async goalId => {
  const row = await db.goalReminder.findUnique({ where: { goalId } });
  return row && { time: row.time, weekdays: row.weekdays };
};

test('TC-173: set 07:30 Mon and Fri, reload, refused save keeps the values, change, then Off', async ({ page }) => {
  await login(page);
  await goalPage(page, w);
  await expect(row(page)).toContainText('Off');
  await row(page).click();
  await expect(page).toHaveURL(new RegExp(`/goals/${w.id}/reminder$`));
  await expect(page.getByText('The app stores and shows the reminder. It sends nothing.', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Remove reminder' })).toHaveCount(0);
  await page.getByRole('radio', { name: 'On', exact: true }).check();
  const days = page.getByRole('group', { name: 'Weekdays', exact: true });
  await expect(days.getByRole('checkbox')).toHaveCount(7);
  expect(await days.getByRole('checkbox').evaluateAll(boxes => boxes.map(box => box.labels[0].textContent))).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  await page.getByLabel('Time', { exact: true }).fill('07:30');
  await days.getByRole('checkbox', { name: 'Mon', exact: true }).check();
  await days.getByRole('checkbox', { name: 'Fri', exact: true }).check();
  // Save is disabled while the request is in flight, and so is Cancel's twin: the page cannot be left half-saved.
  let release;
  await page.route(`**/api/goals/${w.id}/reminder`, async route => { await new Promise(resolve => { release = resolve; }); await route.continue(); });
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeDisabled();
  release();
  await expect(page).toHaveURL(new RegExp(`/goals/${w.id}$`));
  await expect(row(page)).toContainText('07:30 · Mon, Fri');
  await page.unroute(`**/api/goals/${w.id}/reminder`);
  expect(await stored(w.id)).toEqual({ time: '07:30', weekdays: ['MON', 'FRI'] });
  await page.reload();
  await expect(row(page)).toContainText('07:30 · Mon, Fri');
  // Change: the page opens with the stored values; with no day chosen the API message shows and the typed values stay.
  await row(page).click();
  const time = page.getByLabel('Time', { exact: true });
  await expect(page.getByRole('radio', { name: 'On', exact: true })).toBeChecked();
  await expect(time).toHaveValue('07:30');
  await expect(days.getByRole('checkbox', { name: 'Mon', exact: true })).toBeChecked();
  await expect(days.getByRole('checkbox', { name: 'Fri', exact: true })).toBeChecked();
  await time.fill('21:05');
  await days.getByRole('checkbox', { name: 'Mon', exact: true }).uncheck();
  await days.getByRole('checkbox', { name: 'Fri', exact: true }).uncheck();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('Choose at least one weekday, each only once.');
  await expect(time).toHaveValue('21:05');
  // The weekday message describes the Weekdays group, not the time box.
  await expect(days).toHaveAccessibleDescription(/Choose at least one weekday, each only once\./);
  await expect(time).not.toHaveAttribute('aria-invalid', 'true');
  await expect(days.getByRole('checkbox', { checked: true })).toHaveCount(0);
  expect(await stored(w.id)).toEqual({ time: '07:30', weekdays: ['MON', 'FRI'] });
  await days.getByRole('checkbox', { name: 'Sun', exact: true }).check();
  await days.getByRole('checkbox', { name: 'Wed', exact: true }).check();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(row(page)).toContainText('21:05 · Wed, Sun');
  // Off removes the reminder at once, with no question; Save is disabled while the request runs.
  await row(page).click();
  await page.getByRole('radio', { name: 'Off', exact: true }).check();
  let releaseOff;
  await page.route(`**/api/goals/${w.id}/reminder`, async route => { await new Promise(resolve => { releaseOff = resolve; }); await route.continue(); });
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeDisabled();
  releaseOff();
  await expect(row(page)).toContainText('Off');
  expect(await stored(w.id)).toBeNull();
  expect(await fits(page)).toBe(true);
});

test('TC-174: an ended goal shows its reminder; Off saves and On shows the API message', async ({ page }) => {
  await db.goalReminder.create({ data: { goalId: e.id, time: '22:00', weekdays: ['SAT', 'SUN'] } });
  await login(page);
  await goalPage(page, e);
  await expect(row(page)).toContainText('22:00 · Sat, Sun');
  await row(page).click();
  await page.getByRole('radio', { name: 'On', exact: true }).check();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('This goal has ended and cannot be changed.');
  expect(await stored(e.id)).toEqual({ time: '22:00', weekdays: ['SAT', 'SUN'] });
  await page.getByRole('radio', { name: 'Off', exact: true }).check();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/goals/${e.id}$`));
  await expect(row(page)).toContainText('Off');
  expect(await stored(e.id)).toBeNull();
});

test('TC-175: keyboard alone sets and turns off a reminder, with no horizontal scroll', async ({ page }) => {
  await login(page);
  await goalPage(page, w);
  const tabTo = async locator => {
    for (let i = 0; i < 80; i++) { if (await locator.evaluate(el => el === document.activeElement)) return; await page.keyboard.press('Tab'); }
    throw new Error('not reachable by Tab');
  };
  await page.evaluate(() => document.activeElement?.blur());
  await tabTo(row(page));
  await page.keyboard.press('Enter');
  const off = page.getByRole('radio', { name: 'Off', exact: true });
  await expect(page.getByRole('heading', { level: 1, name: 'Reminder', exact: true })).toBeVisible();
  expect(await fits(page)).toBe(true);
  // Cancel returns to the goal page.
  await tabTo(page.getByRole('link', { name: 'Cancel', exact: true }));
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`/goals/${w.id}$`));
  await tabTo(row(page));
  await page.keyboard.press('Enter');
  // Tab order: On / Off, time box, Mon to Sun, Save, Cancel. Space checks a box; arrow keys choose On.
  await tabTo(off);
  await page.keyboard.press('ArrowUp');
  await expect(page.getByRole('radio', { name: 'On', exact: true })).toBeChecked();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Time', { exact: true })).toBeFocused();
  await page.keyboard.type('06:45');
  for (const name of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']) {
    await page.keyboard.press('Tab');
    await expect(page.getByRole('checkbox', { name, exact: true })).toBeFocused();
    if (name === 'Tue' || name === 'Thu') await page.keyboard.press('Space');
  }
  await page.keyboard.press('Tab'); await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeFocused();
  await page.keyboard.press('Tab'); await expect(page.getByRole('link', { name: 'Cancel', exact: true })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await expect(row(page)).toContainText('06:45 · Tue, Thu');
  // Off by keyboard.
  await tabTo(row(page));
  await page.keyboard.press('Enter');
  await page.getByRole('radio', { name: 'On', exact: true }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(off).toBeChecked();
  await tabTo(page.getByRole('button', { name: 'Save', exact: true }));
  await page.keyboard.press('Enter');
  await expect(row(page)).toContainText('Off');
  expect(await fits(page)).toBe(true);
  expect(await stored(w.id)).toBeNull();
});

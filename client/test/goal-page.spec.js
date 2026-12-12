// v3.2 goal page (Issue #259, task A3; ADR 0114 OQ-3 and OQ-6): TC-197, TC-196, TC-187, TC-198, TC-199 and TC-200,
// at 375 px and 1280 px (playwright.config.js projects).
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
const fmt = (text, options) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options }).format(asDate(text));
const fullDate = text => fmt(text, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).replace(',', '');
const shortDate = text => fmt(text, { day: 'numeric', month: 'short', year: 'numeric' });
let manager, a, b;
async function makeGoal(owner, name, { unit = 'glasses', kind = 'COUNT', min = 1, max = 12, target = 8, start = -30, end = 30 } = {}) {
  const template = await db.template.create({ data: { name, unit, kind, minValue: min, maxValue: max, createdBy: manager.id } });
  const goal = await db.goal.create({ data: { participantId: owner.id, templateId: template.id, dailyTarget: target, startDate: asDate(day(start)), endDate: asDate(day(end)) } });
  await db.goalTarget.create({ data: { goalId: goal.id, effectiveFrom: asDate(day(start)), dailyTarget: target } });
  return goal;
}
const addEntry = (goal, n, value) => db.entry.create({ data: { goalId: goal.id, entryDate: asDate(day(n)), value } });
test.beforeEach(async () => {
  await db.entry.deleteMany(); await db.goalReminder.deleteMany(); await db.goal.deleteMany(); await db.template.deleteMany(); await db.session.deleteMany(); await db.user.deleteMany();
  const passwordHash = await bcrypt.hash(password, 10);
  manager = await db.user.create({ data: { username: 'manager1', displayName: 'Manager One', role: 'MANAGER', passwordHash } });
  a = await db.user.create({ data: { username: 'participant1', displayName: 'Participant One', role: 'PARTICIPANT', passwordHash } });
  b = await db.user.create({ data: { username: 'participant2', displayName: 'Participant Two', role: 'PARTICIPANT', passwordHash } });
});
test.afterAll(() => db.$disconnect());
const fits = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
async function login(page) {
  await page.goto('/login');
  await page.getByLabel('Username', { exact: true }).fill('participant1');
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL(/\/calendar$/);
}
async function open(page, goal, path = '') {
  await login(page);
  await page.goto(`/goals/${goal.id}${path}`);
}
const section = (page, name) => page.getByRole('region', { name, exact: true });
const settings = page => page.getByRole('navigation', { name: 'Settings', exact: true });
const rowOf = (page, name) => settings(page).getByRole('link', { name: new RegExp(`^${name}`) });

test('TC-197: the goal page has the layers in order, grouped entries, an ended goal and a reload', async ({ page }) => {
  const water = await makeGoal(a, 'Water');
  for (const [n, value] of [[0, 2], [-1, 8], [-2, 3], [-3, 8], [-4, 8], [-5, 8], [-9, 8]]) await addEntry(water, n, value);
  const sleep = await makeGoal(a, 'Sleep', { unit: 'hours', max: 24, target: 8, start: -20, end: -1 });
  await addEntry(sleep, -3, 7);
  await open(page, water);
  await expect(page.getByRole('heading', { level: 1, name: 'Water', exact: true })).toBeVisible();
  await expect(page.getByText(`${shortDate(day(-30))} – ${shortDate(day(30))} · Count`, { exact: true })).toBeVisible();
  const tops = [];
  for (const name of ['Today', 'Progress', 'Streak']) tops.push((await section(page, name).boundingBox()).y);
  tops.push((await settings(page).boundingBox()).y);
  tops.push((await section(page, 'Entries').boundingBox()).y);
  expect([...tops].sort((x, y) => x - y)).toEqual(tops);
  await expect(page.locator('a.back')).toHaveText('Goals');
  // Entries: five days first, today's group with its total only, past days with their sign (AC-08.17, AC-12.6).
  const groups = section(page, 'Entries').locator('.dgroup');
  await expect(groups).toHaveCount(5);
  await expect(groups.nth(0).getByRole('heading')).toContainText(fullDate(day(0)));
  await expect(groups.nth(0)).toContainText('Day total 2 / 8 glasses');
  await expect(groups.nth(0)).not.toContainText(/✓|✕|met/);
  await expect(groups.nth(1).getByRole('heading')).toContainText(fullDate(day(-1)));
  await expect(groups.nth(1)).toContainText('✓ met');
  await expect(groups.nth(1)).toContainText('Day total 8 / 8 glasses');
  await expect(groups.nth(2)).toContainText('✕ not met');
  await expect(groups.nth(2)).toContainText('Day total 3 / 8 glasses');
  await expect(groups.nth(0).locator('.entry-value')).toHaveText(['2 glasses']);
  await section(page, 'Entries').getByRole('button', { name: 'Show earlier days', exact: true }).click();
  await expect(groups).toHaveCount(7);
  await expect(groups.nth(6).getByRole('heading')).toContainText(fullDate(day(-9)));
  await expect(section(page, 'Entries').getByRole('button', { name: 'Show earlier days', exact: true })).toHaveCount(0);
  await expect(section(page, 'Entries').getByRole('link', { name: 'Add for another day', exact: true })).toBeVisible();
  await expect(rowOf(page, 'Daily target')).toBeVisible();
  await expect(rowOf(page, 'Reminder')).toContainText('Off');
  expect(await fits(page)).toBe(true);
  // A reload of the address keeps the page.
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Water', exact: true })).toBeVisible();
  await expect(section(page, 'Entries').locator('.dgroup')).toHaveCount(5);
  // An ended goal: its text instead of the check-in buttons and "Add for another day"; Edit still offered.
  await page.goto(`/goals/${sleep.id}`);
  await expect(page.getByRole('heading', { level: 1, name: 'Sleep', exact: true })).toBeVisible();
  await expect(page.getByText('This goal has ended.', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Add/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Add for another day', exact: true })).toHaveCount(0);
  await expect(section(page, 'Entries').getByRole('button', { name: /^Edit/ })).toHaveCount(1);
  await expect(rowOf(page, 'Daily target')).toHaveCount(0);
  await expect(settings(page).getByText('Daily target', { exact: true })).toBeVisible();
  expect(await fits(page)).toBe(true);
});

test('TC-196: the streak card shows the flame, the numbers, the bar and one line for each case', async ({ page }) => {
  const make = async (name, days) => {
    const goal = await makeGoal(a, name, { target: 1, min: 1, max: 12 });
    for (const n of days) await addEntry(goal, n, 1);
    return goal;
  };
  const cases = [
    ['Zero', await make('Zero', []), { lit: false, now: '0 days', best: '0 days', line: "Meet today's target to start a streak.", value: 0, max: 0 }],
    ['Lost', await make('Lost', [-6, -5]), { lit: false, now: '0 days', best: '2 days', line: "Meet today's target to start a streak.", value: 0, max: 2 }],
    ['One', await make('One', [-1]), { lit: true, now: '1 day', best: '1 day', line: "Meet today's target to set a new best of 2 days.", value: 1, max: 1 }],
    ['Even', await make('Even', [-1, -2]), { lit: true, now: '2 days', best: '2 days', line: "Meet today's target to set a new best of 3 days.", value: 2, max: 2 }],
    ['Record', await make('Record', [0, -1]), { lit: true, now: '2 days', best: '2 days', line: 'New best. Keep it going tomorrow.', value: 2, max: 2 }],
    ['Below', await make('Below', [-1, -2, -6, -7, -8, -9]), { lit: true, now: '2 days', best: '4 days', line: "Meet today's target to make it 3 days.", value: 2, max: 4 }],
    ['Near', await make('Near', [0, -1, -2, -6, -7, -8, -9, -10]), { lit: true, now: '3 days', best: '5 days', line: '3 more days to beat your best.', value: 3, max: 5 }],
  ];
  await login(page);
  for (const [name, goal, want] of cases) {
    await page.goto(`/goals/${goal.id}`);
    const card = section(page, 'Streak');
    await expect(page.getByRole('heading', { level: 1, name, exact: true })).toBeVisible();
    await expect(card).toContainText(`Current streak ${want.now}`);
    await expect(card).toContainText(`Best ${want.best}`);
    await expect(card.locator('.flame')).toHaveClass(want.lit ? /\bon\b/ : /^(?!.*\bon\b)/);
    const bar = card.getByRole('progressbar', { name: 'Current streak compared with best', exact: true });
    await expect(bar).toHaveAttribute('aria-valuenow', String(want.value));
    await expect(bar).toHaveAttribute('aria-valuemax', String(want.max));
    await expect(card.locator('.streak-line')).toHaveText(want.line);
  }
  expect(await fits(page)).toBe(true);
});

test('TC-187: Days met and Met rate match the API; a new goal and a goal not started', async ({ page }) => {
  const older = await makeGoal(a, 'Older', { target: 1, start: -21 });
  for (const n of [0, -1, -2, -3, -4, -5, -6, -7, -8, -9, -10, -11, -12, -13, -14, -15]) await addEntry(older, n, 1);
  const fresh = await makeGoal(a, 'Fresh', { target: 1, start: 0 });
  await addEntry(fresh, 0, 1);
  const later = await makeGoal(a, 'Later', { target: 1, start: 3, end: 20 });
  await login(page);
  await page.goto(`/goals/${older.id}`);
  await expect(section(page, 'Progress').locator('.stat').nth(0)).toHaveText('Days met 16 of 22');
  await expect(section(page, 'Progress').locator('.stat').nth(1)).toHaveText('Met rate 73 %');
  const api = await page.evaluate(async id => (await (await fetch(`/api/goals/${id}`)).json()).goal.progress, older.id);
  expect(api).toEqual({ daysMet: 16, daysSoFar: 22 });
  await page.goto(`/goals/${fresh.id}`);
  await expect(section(page, 'Progress').locator('.stat').nth(0)).toHaveText('Days met 1 of 1');
  await expect(section(page, 'Progress').locator('.stat').nth(1)).toHaveText('Met rate 100 %');
  await page.goto(`/goals/${later.id}`);
  await expect(section(page, 'Progress').locator('.stat').nth(0)).toHaveText('Days met 0 of 0');
  await expect(section(page, 'Progress').locator('.stat').nth(1)).toHaveText('Met rate 0 %');
  expect(await fits(page)).toBe(true);
});

test('TC-198: "Add for another day" saves on an earlier day, refuses a later day and a day before the start, and Cancel stores nothing', async ({ page }) => {
  const water = await makeGoal(a, 'Water', { start: -10 });
  await open(page, water);
  await section(page, 'Entries').getByRole('link', { name: 'Add for another day', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/goals/${water.id}/entry$`));
  await expect(page.getByRole('heading', { level: 1, name: 'Add for another day', exact: true })).toBeVisible();
  const date = page.getByLabel('Day', { exact: true });
  await expect(date).toHaveAttribute('min', day(-10));
  await expect(date).toHaveAttribute('max', day(0));
  await expect(page.getByText(`Today or earlier, from ${shortDate(day(-10))}.`, { exact: true })).toBeVisible();
  await expect(page.getByText('Each entry 1 – 12 glasses · up to 12 glasses in a day', { exact: true })).toBeVisible();
  await date.fill(day(-2));
  await page.getByLabel('Amount (glasses)', { exact: true }).fill('3');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/goals/${water.id}$`));
  const groups = section(page, 'Entries').locator('.dgroup');
  await expect(groups).toHaveCount(1);
  await expect(groups.first().getByRole('heading')).toContainText(fullDate(day(-2)));
  await expect(groups.first().locator('.entry-value')).toHaveText(['3 glasses']);
  expect((await db.entry.findMany({ where: { goalId: water.id } })).map(row => Number(row.value))).toEqual([3]);
  // A day after today and a day before the start show the API message and keep the typed values.
  await page.getByRole('link', { name: 'Add for another day', exact: true }).click();
  await date.fill(day(1));
  await page.getByLabel('Amount (glasses)', { exact: true }).fill('4');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('The date cannot be after today.');
  await expect(page.getByLabel('Amount (glasses)', { exact: true })).toHaveValue('4');
  await date.fill(day(-11));
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('The date must be inside the goal start and end dates.');
  // Cancel returns to the goal page with nothing stored.
  await page.getByRole('link', { name: 'Cancel', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/goals/${water.id}$`));
  expect(await db.entry.count({ where: { goalId: water.id } })).toBe(1);
  expect(await fits(page)).toBe(true);
});

test('TC-199: the Daily target row opens its own page; save, refuse, cancel, reload, other user, bad id, ended goal', async ({ page }) => {
  const water = await makeGoal(a, 'Water', { target: 5 });
  const others = await makeGoal(b, 'Sleep', { unit: 'hours', max: 24, target: 8 });
  const ended = await makeGoal(a, 'Reading', { unit: 'pages', max: 100, target: 20, start: -20, end: -1 });
  await open(page, water);
  await expect(rowOf(page, 'Daily target')).toContainText('5 glasses');
  await rowOf(page, 'Daily target').click();
  await expect(page).toHaveURL(new RegExp(`/goals/${water.id}/target$`));
  await expect(page.getByRole('heading', { level: 1, name: 'Change target', exact: true })).toBeVisible();
  const box = page.getByLabel('Daily target (glasses)', { exact: true });
  await expect(box).toHaveValue('5');
  await expect(page.getByText('The new target applies from today on. Earlier days keep the old target, so their colours do not change.', { exact: true })).toBeVisible();
  await box.fill('6');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/goals/${water.id}$`));
  await expect(rowOf(page, 'Daily target')).toContainText('6 glasses');
  await rowOf(page, 'Daily target').click();
  await box.fill('0');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('Daily target must be above 0, at most 99,999,999.99, with at most 2 decimal places.');
  await expect(box).toHaveValue('0');
  await expect(box).toHaveAttribute('aria-invalid', 'true');
  await page.getByRole('link', { name: 'Cancel', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/goals/${water.id}$`));
  expect(Number((await db.goal.findUniqueOrThrow({ where: { id: water.id } })).dailyTarget)).toBe(6);
  // Reload of the target address, another user's goal and a bad id.
  await page.goto(`/goals/${water.id}/target`);
  await expect(box).toHaveValue('6');
  expect(await fits(page)).toBe(true);
  await page.goto(`/goals/${others.id}/target`);
  await expect(page.getByText('Goal not found.', { exact: true })).toBeVisible();
  await page.goto('/goals/abc/target');
  await expect(page.getByText('Goal not found.', { exact: true })).toBeVisible();
  // An ended goal: no link on its row; the page opened directly shows the API message on Save.
  await page.goto(`/goals/${ended.id}`);
  await expect(rowOf(page, 'Daily target')).toHaveCount(0);
  await page.goto(`/goals/${ended.id}/target`);
  await page.getByLabel('Daily target (pages)', { exact: true }).fill('10');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('This goal has ended and cannot be changed.');
});

test('TC-200: the Reminder row opens its own page; On with time and days, Off, ended goal, reload, other user', async ({ page }) => {
  const water = await makeGoal(a, 'Water');
  const others = await makeGoal(b, 'Sleep', { unit: 'hours', max: 24, target: 8 });
  const ended = await makeGoal(a, 'Reading', { unit: 'pages', max: 100, target: 20, start: -20, end: -1 });
  await db.goalReminder.create({ data: { goalId: ended.id, time: '22:00', weekdays: ['SAT', 'SUN'] } });
  const stored = async goalId => { const row = await db.goalReminder.findUnique({ where: { goalId } }); return row && { time: row.time, weekdays: row.weekdays }; };
  await open(page, water);
  await expect(rowOf(page, 'Reminder')).toContainText('Off');
  await rowOf(page, 'Reminder').click();
  await expect(page).toHaveURL(new RegExp(`/goals/${water.id}/reminder$`));
  await expect(page.getByText('The app stores and shows the reminder. It sends nothing.', { exact: true })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Off', exact: true })).toBeChecked();
  await page.getByRole('radio', { name: 'On', exact: true }).check();
  await page.getByLabel('Time', { exact: true }).fill('08:00');
  const days = page.getByRole('group', { name: 'Weekdays', exact: true });
  await expect(days.getByRole('checkbox')).toHaveCount(7);
  for (const name of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']) await days.getByRole('checkbox', { name, exact: true }).check();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/goals/${water.id}$`));
  await expect(rowOf(page, 'Reminder')).toContainText('08:00 · Mon to Fri');
  expect(await stored(water.id)).toEqual({ time: '08:00', weekdays: ['MON', 'TUE', 'WED', 'THU', 'FRI'] });
  // On with no day shows the API message and keeps the typed values; Cancel changes nothing.
  await rowOf(page, 'Reminder').click();
  await expect(page.getByRole('radio', { name: 'On', exact: true })).toBeChecked();
  await expect(page.getByLabel('Time', { exact: true })).toHaveValue('08:00');
  for (const name of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']) await days.getByRole('checkbox', { name, exact: true }).uncheck();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('Choose at least one weekday, each only once.');
  await expect(page.getByLabel('Time', { exact: true })).toHaveValue('08:00');
  await page.getByRole('link', { name: 'Cancel', exact: true }).click();
  expect((await stored(water.id)).time).toBe('08:00');
  // Off replaces "Remove reminder".
  await rowOf(page, 'Reminder').click();
  await page.getByRole('radio', { name: 'Off', exact: true }).check();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/goals/${water.id}$`));
  await expect(rowOf(page, 'Reminder')).toContainText('Off');
  expect(await stored(water.id)).toBeNull();
  const listed = await page.evaluate(async () => (await (await fetch('/api/goals')).json()).goals.map(goal => [goal.template.name, goal.reminder]));
  expect(listed.find(([name]) => name === 'Water')[1]).toBeNull();
  // An ended goal: Off saves; On shows the API message.
  await page.goto(`/goals/${ended.id}`);
  await expect(rowOf(page, 'Reminder')).toContainText('22:00 · Sat, Sun');
  await rowOf(page, 'Reminder').click();
  await page.getByRole('radio', { name: 'On', exact: true }).check();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('This goal has ended and cannot be changed.');
  await page.getByRole('radio', { name: 'Off', exact: true }).check();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/goals/${ended.id}$`));
  expect(await stored(ended.id)).toBeNull();
  // Reload of the reminder address, another user's goal.
  await page.goto(`/goals/${water.id}/reminder`);
  await expect(page.getByRole('heading', { level: 1, name: 'Reminder', exact: true })).toBeVisible();
  expect(await fits(page)).toBe(true);
  await page.goto(`/goals/${others.id}/reminder`);
  await expect(page.getByText('Goal not found.', { exact: true })).toBeVisible();
});

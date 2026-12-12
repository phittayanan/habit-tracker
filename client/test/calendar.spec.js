// F-11 month calendar and day box (Issue #155): TC-36, TC-110 to TC-116, TC-130, and TC-47/TC-48 on the calendar,
// at 375 px and 1280 px (playwright.config.js projects). The day state, colour and sign are tested in day-colours.spec.js (#156).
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
const format = (text, options) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options }).format(asDate(text));
const label = text => format(text, { day: 'numeric', month: 'long' });
const heading = text => format(text, { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
const monthTitle = text => format(`${text.slice(0, 7)}-01`, { month: 'long', year: 'numeric' });
const previousMonthOf = text => { const [y, m] = text.split('-').map(Number); return m === 1 ? `${y - 1}-12-01` : `${y}-${String(m - 1).padStart(2, '0')}-01`; };
let manager, a, c, w, s, x;
async function makeGoal(user, name, unit, kind, min, max, target, start, end) {
  const template = await db.template.create({ data: { name, unit, kind, minValue: min, maxValue: max, createdBy: manager.id } });
  const goal = await db.goal.create({ data: { participantId: user.id, templateId: template.id, dailyTarget: target, startDate: asDate(start), endDate: asDate(end) } });
  await db.goalTarget.create({ data: { goalId: goal.id, effectiveFrom: asDate(start), dailyTarget: target } });
  return goal;
}
const entry = (goal, date, value, createdAt = new Date()) => db.entry.create({ data: { goalId: goal.id, entryDate: asDate(date), value, createdAt } });
const values = async (goal, date) => (await db.entry.findMany({ where: { goalId: goal.id, entryDate: asDate(date) }, orderBy: { id: 'asc' } })).map(row => Number(row.value));
test.beforeEach(async () => {
  await db.entry.deleteMany(); await db.goal.deleteMany(); await db.template.deleteMany(); await db.session.deleteMany(); await db.user.deleteMany();
  const passwordHash = await bcrypt.hash(password, 10);
  manager = await db.user.create({ data: { username: 'manager1', displayName: 'Manager One', role: 'MANAGER', passwordHash } });
  a = await db.user.create({ data: { username: 'participant1', displayName: 'Participant One', role: 'PARTICIPANT', passwordHash } });
  c = await db.user.create({ data: { username: 'participant3', displayName: 'Participant Three', role: 'PARTICIPANT', passwordHash } });
  w = await makeGoal(a, 'Water', 'glasses', 'COUNT', 1, 12, 8, day(-30), day(30));
  s = await makeGoal(a, 'Sleep', 'minutes', 'TIME', 0, 720, 420, day(-30), day(30));
  x = await makeGoal(a, 'Reading', 'pages', 'COUNT', 0, 100, 20, day(-10), day(-3));
});
test.afterAll(() => db.$disconnect());
const phone = () => test.info().project.name === '375px';
async function login(page, username = 'participant1') {
  await page.goto('/login');
  await page.getByLabel('Username', { exact: true }).fill(username);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL(/\/calendar$/);
  await expect(page.getByRole('heading', { name: monthTitle(today()), exact: true })).toBeVisible();
}
const title = page => page.locator('.month-title');
// Goes back or forward to the month of `date` (same as day-colours.spec.js; Issue #211).
async function goToMonth(page, date) {
  for (let i = 0; i < 24; i++) {
    const shown = await title(page).textContent();
    if (shown === monthTitle(date)) break;
    const back = Date.parse(`1 ${shown}`) > Date.parse(`1 ${monthTitle(date)}`);
    await page.getByRole('button', { name: back ? 'Previous month' : 'Next month', exact: true }).click();
    await expect(title(page)).not.toHaveText(shown);
  }
  await expect(title(page)).toHaveText(monthTitle(date));
}
// A day button is named by its date and, from #156, the F-12 state words.
const dayButton = (page, date) => page.getByRole('button', { name: new RegExp(`^${label(date)}(, (all goals met|some goals met|no goal met|nothing recorded|today, \\d+ of \\d+ met))?$`) });
const box = (page, date) => page.getByRole(phone() ? 'dialog' : 'region', { name: heading(date), exact: true });
async function openDay(page, date) {
  await goToMonth(page, date);
  await dayButton(page, date).click();
  await expect(box(page, date)).toBeVisible();
  return box(page, date);
}
const card = (scope, name) => scope.getByRole('listitem').filter({ has: scope.page().getByRole('heading', { name, exact: true }) });
const goalNames = scope => scope.locator('.goal-card h3');
const fits = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

test('TC-36: calendar first after login, Monday first, panel for today; a day lists exactly its active goals', async ({ page }) => {
  test.skip(phone(), 'TC-36 runs at 1280 px; the phone box is TC-111');
  const t = Date.now();
  await entry(w, day(0), 3, new Date(t - 2000));
  await entry(w, day(0), 2, new Date(t - 1000));
  await login(page);
  await expect(page.getByRole('columnheader')).toHaveText(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const panel = box(page, day(0));
  await expect(panel).toBeVisible();
  await expect(panel.getByText('Today', { exact: true })).toBeVisible();
  await expect(goalNames(panel)).toHaveText(['Water', 'Sleep']);
  await expect(card(panel, 'Water').getByText('5 / 8 glasses', { exact: true })).toBeVisible();
  // F-13 (#154): the entries are a list with Edit and Delete; same values, same order.
  await expect(card(panel, 'Water').locator('.entry-value')).toHaveText(['2', '3']);
  await expect(card(panel, 'Sleep').getByText('0 min / 7 h', { exact: true })).toBeVisible();
  await expect(card(panel, 'Water').getByText(/^✓ Target met/)).toHaveCount(0);
  await expect(dayButton(page, day(0))).toHaveAttribute('aria-current', 'date');
  // Choosing another day changes the panel, with no pop-up (AC-11.5).
  const five = await openDay(page, day(-5));
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(goalNames(five).filter({ hasText: /./ })).toHaveText(['Water', 'Sleep', 'Reading']);
  // Issue #211: one month back first, so opening D-1 always moves forward a month, on any day the suite runs.
  const shown = await title(page).textContent();
  await page.getByRole('button', { name: 'Previous month', exact: true }).click();
  await expect(title(page)).not.toHaveText(shown);
  const one = await openDay(page, day(-1));
  await expect(goalNames(one)).toHaveText(['Water', 'Sleep']);
  expect(await fits(page)).toBe(true);
});

test('TC-110: ‹ shows earlier months; › stops at the current month', async ({ page }) => {
  await login(page);
  const back = page.getByRole('button', { name: 'Previous month', exact: true });
  const next = page.getByRole('button', { name: 'Next month', exact: true });
  await expect(next).toBeDisabled();
  const one = previousMonthOf(today());
  const two = previousMonthOf(one);
  await back.click(); await expect(title(page)).toHaveText(monthTitle(one));
  await expect(next).toBeEnabled();
  await back.click(); await expect(title(page)).toHaveText(monthTitle(two));
  await next.click(); await expect(title(page)).toHaveText(monthTitle(one));
  await next.click(); await expect(title(page)).toHaveText(monthTitle(today()));
  await expect(next).toBeDisabled();
  // The List step (run in #156, ADR 0097): the List follows the shown month.
  await back.click(); await expect(title(page)).toHaveText(monthTitle(one));
  await page.getByRole('button', { name: 'List', exact: true }).click();
  await expect(page.locator('.day-list')).toHaveAttribute('data-month', one.slice(0, 7));
  await expect(title(page)).toHaveText(monthTitle(one));
});

test('TC-178 (desktop): the panel does not keep a day of another month', async ({ page }) => {
  test.skip(phone(), 'The phone box is a pop-up; the month arrows are behind it.');
  await login(page);
  const panel = box(page, today());
  const prompt = page.getByText('Choose a day.', { exact: true });
  await expect(panel).toBeVisible();
  await panel.getByRole('button', { name: 'Other amount', exact: true }).click();
  await panel.getByLabel('Other amount', { exact: true }).fill('2');
  await page.getByRole('button', { name: 'Previous month', exact: true }).click();
  await expect(title(page)).toHaveText(monthTitle(previousMonthOf(today())));
  await expect(panel).toHaveCount(0);
  await expect(prompt).toBeVisible();
  await expect(page.getByRole('button', { name: /^(Edit|Delete) / })).toHaveCount(0);
  await page.getByRole('button', { name: 'List', exact: true }).click();
  await expect(prompt).toBeVisible();
  await page.getByRole('button', { name: 'Calendar', exact: true }).click();
  await dayButton(page, previousMonthOf(today())).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Keep editing', exact: true }).click();
  await page.getByRole('button', { name: 'Next month', exact: true }).click();
  await expect(panel).toBeVisible();
  await expect(prompt).toHaveCount(0);
  await expect(panel.getByLabel('Other amount', { exact: true })).toHaveValue('2');
});

test('TC-111: a future day cannot be opened; today and yesterday open the box', async ({ page }) => {
  test.skip(!phone(), 'phone width');
  await login(page);
  if (day(1).slice(0, 7) === today().slice(0, 7)) {
    const future = page.getByRole('button', { name: `${label(day(1))}, future`, exact: true });
    await expect(future).toBeDisabled();
    await future.click({ force: true });
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const todayBox = await openDay(page, day(0));
  await expect(todayBox).toHaveAttribute('aria-modal', 'true');
  await todayBox.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(dayButton(page, day(0))).toBeFocused();
  // A tap outside with nothing unsaved closes at once (AC-11.5).
  await openDay(page, day(-1));
  await page.mouse.click(5, 5);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(dayButton(page, day(-1))).toBeFocused();
});

test('TC-112: a day with no active goal says "No goals on this day."', async ({ page }) => {
  await makeGoal(c, 'Walk', 'steps', 'COUNT', 1, 20000, 5000, day(-2), day(10));
  await login(page, 'participant3');
  const first = previousMonthOf(today());
  const opened = await openDay(page, first);
  await expect(opened.getByText('No goals on this day.', { exact: true })).toBeVisible();
});

const plus = (scope, name = 'Water', what = 'glass') => scope.getByRole('button', { name: `Add 1 ${what} to ${name}`, exact: true });
const full = (scope, name = 'Water', what = 'glass') => scope.getByRole('button', { name: `Add 1 ${what} to ${name} (day maximum reached)`, exact: true });
const other = scope => scope.getByRole('button', { name: 'Other amount', exact: true });
const addButton = (scope, name) => scope.getByRole('button', { name: `Add an amount to ${name}`, exact: true });

test('TC-113: "+1 glass" saves one entry at once until the day maximum; no − / + or Done; a goal with a large maximum shows "Add"', async ({ page }) => {
  await makeGoal(a, 'Walking', 'steps', 'COUNT', 1, 20000, 5000, day(-30), day(30));
  await entry(w, day(0), 10);
  await login(page);
  const opened = await openDay(page, day(0));
  const water = card(opened, 'Water');
  await expect(plus(water)).toHaveText('+1 glass');
  await plus(water).click();
  await expect(water.getByText('11 / 8 glasses', { exact: true })).toBeVisible();
  await plus(water).click();
  await expect(water.getByText('12 / 8 glasses', { exact: true })).toBeVisible();
  await expect(water.getByText(/^✓ Target met/)).toBeVisible();
  await expect(full(water)).toBeDisabled();
  await expect(other(water)).toBeDisabled();
  await expect(water.getByRole('button', { name: 'One more' })).toHaveCount(0);
  await expect(water.getByRole('button', { name: 'Done' })).toHaveCount(0);
  await expect(water.getByRole('button', { name: /Check in/ })).toHaveCount(0);
  await expect(water.locator('.entry-value')).toHaveText(['1', '1', '10']);
  expect(await values(w, day(0))).toEqual([10, 1, 1]);
  // Steps (0 to 20,000) get "Add", not "+1" (OQ-1).
  const walking = card(opened, 'Walking');
  await expect(addButton(walking, 'Walking')).toBeVisible();
  await expect(walking.getByRole('button', { name: /^Add 1 / })).toHaveCount(0);
  await expect(other(walking)).toHaveCount(0);
});

test('TC-114: a Time goal has no bar and no "+1"; "Add" opens the hour and minute boxes; 0 h 45 min is stored as 45', async ({ page }) => {
  await login(page);
  const opened = await openDay(page, day(0));
  const sleep = card(opened, 'Sleep');
  await expect(sleep.getByRole('slider')).toHaveCount(0);
  await expect(sleep.getByRole('button', { name: /^Add 1 / })).toHaveCount(0);
  await addButton(sleep, 'Sleep').click();
  await expect(sleep.getByLabel('Hours', { exact: true })).toBeFocused();
  await sleep.getByLabel('Hours', { exact: true }).fill('0');
  await sleep.getByLabel('Minutes', { exact: true }).fill('45');
  await sleep.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(sleep.getByText('45 min / 7 h', { exact: true })).toBeVisible();
  expect(await values(s, day(0))).toEqual([45]);
});

test('TC-115: "Other amount" opens the typed field with the range hint and saves an exact amount; a rejected save shows the API message and keeps it', async ({ page }) => {
  await login(page);
  const opened = await openDay(page, day(-1));
  const water = card(opened, 'Water');
  await other(water).click();
  await expect(water.getByText('Each entry 1 – 12 glasses · up to 12 glasses in a day', { exact: true })).toBeVisible();
  await water.getByLabel('Other amount', { exact: true }).fill('2.5');
  await water.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(water.getByText('2.5 / 8 glasses', { exact: true })).toBeVisible();
  const sleep = card(opened, 'Sleep');
  await addButton(sleep, 'Sleep').click();
  await sleep.getByLabel('Hours', { exact: true }).fill('7');
  await sleep.getByLabel('Minutes', { exact: true }).fill('10');
  await sleep.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(sleep.getByText('7 h 10 min / 7 h', { exact: true })).toBeVisible();
  await other(water).click();
  await water.getByLabel('Other amount', { exact: true }).fill('20');
  await water.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(water.getByRole('alert')).toHaveText('The value must be between 1 and 12.');
  await expect(water.getByLabel('Other amount', { exact: true })).toHaveValue('20');
  expect(await values(w, day(-1))).toEqual([2.5]);
  expect(await values(s, day(-1))).toEqual([430]);
  // Minutes outside 0 to 59 are not sent; the typed values stay. Water still holds an unsaved 20, so opening Sleep asks first.
  await addButton(sleep, 'Sleep').click();
  await page.getByRole('alertdialog', { name: 'Discard 20 glasses?', exact: true }).getByRole('button', { name: 'Discard', exact: true }).click();
  await sleep.getByLabel('Hours', { exact: true }).fill('1');
  await sleep.getByLabel('Minutes', { exact: true }).fill('75');
  await sleep.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(sleep.getByRole('alert')).toHaveText('Minutes must be 0 to 59.');
  await expect(sleep.getByLabel('Minutes', { exact: true })).toHaveValue('75');
  await sleep.getByLabel('Minutes', { exact: true }).fill('7.5');
  await sleep.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(sleep.getByRole('alert')).toHaveText('Minutes must be 0 to 59.');
  expect(await values(s, day(-1))).toEqual([430]);
  // Cancel closes the field and brings the buttons back.
  await sleep.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(addButton(sleep, 'Sleep')).toBeVisible();
});

test('TC-116: closing with a typed amount not yet saved asks first; after a one-tap save the box closes at once', async ({ page }) => {
  test.skip(!phone(), 'phone width');
  await login(page);
  let opened = await openDay(page, day(0));
  const water = card(opened, 'Water');
  await other(water).click();
  await water.getByLabel('Other amount', { exact: true }).fill('3');
  await page.keyboard.press('Escape');
  const ask = page.getByRole('alertdialog', { name: 'Discard 3 glasses?', exact: true });
  await expect(ask).toBeVisible();
  await ask.getByRole('button', { name: 'Keep editing', exact: true }).click();
  await expect(ask).toHaveCount(0);
  await expect(water.getByLabel('Other amount', { exact: true })).toHaveValue('3');
  // A tap outside the box.
  await page.mouse.click(5, 5);
  await expect(ask).toBeVisible();
  await ask.getByRole('button', { name: 'Discard', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(dayButton(page, day(0))).toBeFocused();
  expect(await values(w, day(0))).toEqual([]);
  // A one-tap save leaves nothing unsaved.
  opened = await openDay(page, day(0));
  await plus(card(opened, 'Water')).click();
  await expect(card(opened, 'Water').getByText('1 / 8 glasses', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(dayButton(page, day(0))).toBeFocused();
  expect(await values(w, day(0))).toEqual([1]);
});

test('TC-116 (desktop): choosing another day with a typed amount not yet saved asks first', async ({ page }) => {
  test.skip(phone(), 'desktop width');
  await login(page);
  const panel = box(page, day(0));
  await other(card(panel, 'Water')).click();
  await card(panel, 'Water').getByLabel('Other amount', { exact: true }).fill('1');
  await goToMonth(page, day(-1));
  await dayButton(page, day(-1)).click();
  const ask = page.getByRole('alertdialog', { name: 'Discard 1 glasses?', exact: true });
  await expect(ask).toBeVisible();
  await ask.getByRole('button', { name: 'Keep editing', exact: true }).click();
  await expect(box(page, day(0))).toBeVisible();
  await dayButton(page, day(-1)).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Discard', exact: true }).click();
  await expect(box(page, day(-1))).toBeVisible();
});

test('TC-190: Undo of the latest "+1" stays until the next action; a second "+1" replaces the message', async ({ page }) => {
  await login(page);
  const opened = await openDay(page, day(0));
  const water = card(opened, 'Water');
  const status = water.getByRole('status');
  await plus(water).click();
  await expect(status).toContainText('Added 1 glass to Water');
  await status.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(status).toHaveText('Removed 1 glass from Water');
  await expect(water.getByText('0 / 8 glasses', { exact: true })).toBeVisible();
  expect(await values(w, day(0))).toEqual([]);
  // Two taps, one Undo: only the latest entry goes.
  await plus(water).click();
  await expect(water.getByText('1 / 8 glasses', { exact: true })).toBeVisible();
  await plus(water).click();
  await expect(water.getByText('2 / 8 glasses', { exact: true })).toBeVisible();
  await expect(status).toContainText('Added 1 glass to Water');
  await status.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(water.getByText('1 / 8 glasses', { exact: true })).toBeVisible();
  expect(await values(w, day(0))).toEqual([1]);
  // No timeout: still there after 10 s; another control removes Undo and keeps the entry.
  await plus(water).click();
  await expect(status.getByRole('button', { name: 'Undo', exact: true })).toBeVisible();
  await page.waitForTimeout(10000);
  await expect(status.getByRole('button', { name: 'Undo', exact: true })).toBeVisible();
  await other(water).click();
  await expect(status.getByRole('button', { name: 'Undo', exact: true })).toHaveCount(0);
  expect(await values(w, day(0))).toEqual([1, 1]);
});

test('TC-130: menu Calendar, Goals, Templates; Goals opens the Sprint 1 goals page; Manager is refused', async ({ page }) => {
  await entry(w, day(0), 3);
  await login(page);
  await expect(page.getByRole('navigation', { name: 'Role menu' }).getByRole('link')).toHaveText(['Calendar', 'Goals', 'Templates']);
  await expect(page.getByRole('link', { name: 'Calendar', exact: true })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('link', { name: 'Goals', exact: true }).click();
  await expect(page).toHaveURL(/\/goals$/);
  const water = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'Water', exact: true }) });
  await expect(water.getByText(/^\d+ of \d+ days met$/)).toBeVisible();
  await expect(water.getByText('Day total: 3 glasses', { exact: true })).toBeVisible();
  await expect(water.getByLabel('Value (glasses)', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Calendar', exact: true }).click();
  await expect(page).toHaveURL(/\/calendar$/);
  await page.getByRole('button', { name: 'Log out', exact: true }).click();
  await page.getByLabel('Username', { exact: true }).fill('manager1');
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL(/\/templates$/);
  await expect(page.getByRole('link', { name: 'Calendar', exact: true })).toHaveCount(0);
  await page.goto('/calendar');
  await expect(page.getByText('This page is not available for your role.', { exact: true })).toBeVisible();
});

test('TC-47/TC-48: no horizontal scroll; open a day, check in by "+1" and the typed field, and close, keyboard only', async ({ page }) => {
  await login(page);
  expect(await fits(page)).toBe(true);
  const target = dayButton(page, day(0));
  for (let i = 0; i < 80 && !(await target.evaluate(el => el === document.activeElement)); i++) await page.keyboard.press('Tab');
  await expect(target).toBeFocused();
  await page.keyboard.press('Enter');
  const opened = box(page, day(0));
  await expect(opened).toBeVisible();
  expect(await fits(page)).toBe(true);
  const water = card(opened, 'Water');
  const one = plus(water);
  for (let i = 0; i < 20 && !(await one.evaluate(el => el === document.activeElement)); i++) await page.keyboard.press('Tab');
  await expect(one).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(water.getByText('1 / 8 glasses', { exact: true })).toBeVisible();
  await expect(one).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(water.getByText('2 / 8 glasses', { exact: true })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(other(water)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(water.getByLabel('Other amount', { exact: true })).toBeFocused();
  await page.keyboard.type('1.5');
  await expect(water.getByLabel('Other amount', { exact: true })).toHaveValue('1.5');
  await page.keyboard.press('Enter');
  await expect(water.getByText('3.5 / 8 glasses', { exact: true })).toBeVisible();
  await expect(one).toBeFocused();
  expect(await values(w, day(0))).toEqual([1, 1, 1.5]);
  expect(await fits(page)).toBe(true);
  if (phone()) {
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(target).toBeFocused();
  }
});

const tabTo = async (page, locator, max = 30) => {
  for (let i = 0; i < max && !(await locator.evaluate(el => el === document.activeElement)); i++) await page.keyboard.press('Tab');
  await expect(locator).toBeFocused();
};

test('TC-47/TC-48: Time "Add" and the hour and minute boxes, keyboard only', async ({ page }) => {
  await login(page);
  await tabTo(page, dayButton(page, day(0)), 80);
  await page.keyboard.press('Enter');
  const opened = box(page, day(0));
  const sleep = card(opened, 'Sleep');
  const open = addButton(sleep, 'Sleep');
  await tabTo(page, open);
  await page.keyboard.press('Enter');
  await expect(sleep.getByLabel('Hours', { exact: true })).toBeFocused();
  await page.keyboard.type('6');
  await page.keyboard.press('Tab');
  await expect(sleep.getByLabel('Minutes', { exact: true })).toBeFocused();
  await page.keyboard.type('15');
  await page.keyboard.press('Enter');
  await expect(sleep.getByText('6 h 15 min / 7 h', { exact: true })).toBeVisible();
  await expect(open).toBeFocused();
  expect(await values(s, day(0))).toEqual([375]);
  expect(await fits(page)).toBe(true);
});

test('TC-47/TC-48 with TC-116: Keep editing and Discard by keyboard; focus stays in the box', async ({ page }) => {
  test.skip(!phone(), 'phone width');
  await login(page);
  await tabTo(page, dayButton(page, day(0)), 80);
  await page.keyboard.press('Enter');
  const opened = box(page, day(0));
  const close = opened.getByRole('button', { name: 'Close', exact: true });
  await expect(close).toBeFocused();
  // Shift+Tab from the first control wraps to the last one inside the box.
  await page.keyboard.press('Shift+Tab');
  expect(await opened.evaluate(el => el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  const water = card(opened, 'Water');
  await tabTo(page, other(water));
  await page.keyboard.press('Enter');
  const typed = water.getByLabel('Other amount', { exact: true });
  await expect(typed).toBeFocused();
  await page.keyboard.type('2');
  await page.keyboard.press('Escape');
  const ask = page.getByRole('alertdialog', { name: 'Discard 2 glasses?', exact: true });
  await expect(ask.getByRole('button', { name: 'Keep editing', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(ask).toHaveCount(0);
  await expect(typed).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(ask).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(ask.getByRole('button', { name: 'Discard', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(dayButton(page, day(0))).toBeFocused();
  expect(await values(w, day(0))).toEqual([]);
});

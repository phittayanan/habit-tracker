// v3.2 texts and today's colour (Issue #260 task B4): TC-185 (Show password), TC-191 (next-step texts, "x of y met"),
// TC-193 (dates in words), TC-195 (today has no colour and no sign), at 375 px and 1280 px. ADR 0114 items 8 and 9, OQ-5.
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
const part = (text, options) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options }).format(asDate(text));
// "Saturday 12 December", "Sat 12 Dec", "Sat 12 Dec 2026", "21 Nov 2026"
const longDate = text => `${part(text, { weekday: 'long' })} ${Number(text.slice(8))} ${part(text, { month: 'long' })}`;
const shortDate = text => `${part(text, { weekday: 'short' })} ${Number(text.slice(8))} ${part(text, { month: 'short' })}`;
const withYear = text => `${shortDate(text)} ${text.slice(0, 4)}`;
const period = text => `${Number(text.slice(8))} ${part(text, { month: 'short' })} ${text.slice(0, 4)}`;
const label = text => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long' }).format(asDate(text));
const monthTitle = text => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', month: 'long', year: 'numeric' }).format(asDate(`${text.slice(0, 7)}-01`));
const ISO = /\d{4}-\d{2}-\d{2}/;
let manager, user, water, sleep;

async function makeGoal(key, template, target, start, end) {
  const row = await db.template.create({ data: { ...template, createdBy: manager.id } });
  const goal = await db.goal.create({ data: { participantId: user.id, templateId: row.id, dailyTarget: target, startDate: asDate(start), endDate: asDate(end) } });
  await db.goalTarget.create({ data: { goalId: goal.id, effectiveFrom: asDate(start), dailyTarget: target } });
  return goal;
}
const entry = (goal, date, value) => db.entry.create({ data: { goalId: goal.id, entryDate: asDate(date), value } });
test.beforeEach(async () => {
  await db.entry.deleteMany(); await db.goal.deleteMany(); await db.template.deleteMany(); await db.session.deleteMany(); await db.user.deleteMany();
  const passwordHash = await bcrypt.hash(password, 10);
  manager = await db.user.create({ data: { username: 'manager1', displayName: 'manager1', role: 'MANAGER', passwordHash } });
  user = await db.user.create({ data: { username: 'participant1', displayName: 'participant1', role: 'PARTICIPANT', passwordHash } });
  water = await makeGoal('water', { name: 'Water', unit: 'glasses', kind: 'COUNT', minValue: 1, maxValue: 12 }, 8, day(-30), day(30));
  sleep = await makeGoal('sleep', { name: 'Sleep', unit: 'minutes', kind: 'TIME', minValue: 0, maxValue: 720 }, 420, day(-30), day(30));
});
test.afterAll(() => db.$disconnect());

const phone = () => test.info().project.name === '375px';
async function login(page) {
  await page.goto('/login');
  await page.getByLabel('Username', { exact: true }).fill('participant1');
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL(/\/calendar$/);
  await expect(page.locator('.month-title')).toHaveText(monthTitle(today()));
}
const todayButton = page => page.locator('button.day[aria-current="date"]');
const dayButton = (page, date) => page.getByRole('button', { name: new RegExp(`^${label(date)}(,|$)`) });
// The day box (phone) or the side panel (desktop) of a date; the phone box opens on a tap.
async function openDay(page, date) {
  await dayButton(page, date).click();
  const box = page.locator(phone() ? '.day-box' : '.day-panel');
  await expect(box.getByRole('heading', { level: 2 })).toHaveText(longDate(date));
  return box;
}
const card = (box, name) => box.getByRole('listitem').filter({ has: box.page().getByRole('heading', { name, exact: true }) });

test('TC-185: the password box has a Show / Hide button with aria-pressed; log in works in both states', async ({ page }) => {
  await page.goto('/login');
  const box = page.getByLabel('Password', { exact: true });
  await box.fill(password);
  const toggle = page.getByRole('button', { name: 'Show', exact: true });
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(box).toHaveAttribute('type', 'password');
  await toggle.click();
  const hide = page.getByRole('button', { name: 'Hide', exact: true });
  await expect(hide).toHaveAttribute('aria-pressed', 'true');
  await expect(box).toHaveAttribute('type', 'text');
  await expect(box).toHaveValue(password);
  await hide.click();
  await expect(page.getByRole('button', { name: 'Show', exact: true })).toHaveAttribute('aria-pressed', 'false');
  await expect(box).toHaveAttribute('type', 'password');
  // The button is outside the label, so the box keeps its name, and it is reached by Tab before "Log in".
  await page.getByLabel('Username', { exact: true }).fill('participant1');
  await page.getByRole('button', { name: 'Show', exact: true }).click();
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL(/\/calendar$/);
});

test('TC-191: next-step text under each total, with "that day" for a past day, and "x of y met" in the day header', async ({ page }) => {
  await entry(water, day(0), 5); await entry(sleep, day(0), 400);
  await entry(water, day(-1), 5);
  await login(page);
  if (phone()) await todayButton(page).click();
  let box = page.locator(phone() ? '.day-box' : '.day-panel');
  await expect(card(box, 'Water').getByText('3 glasses to your target · up to 7 more today', { exact: true })).toBeVisible();
  await expect(card(box, 'Sleep').getByText('20 min to your target · up to 5 h 20 min more today', { exact: true })).toBeVisible();
  await expect(box.getByText('0 of 2 met', { exact: true })).toBeVisible();
  if (phone()) await box.getByRole('button', { name: 'Close', exact: true }).click();
  box = await openDay(page, day(-1));
  await expect(card(box, 'Water').getByText('3 glasses to your target · up to 7 more that day', { exact: true })).toBeVisible();
  await expect(box.getByText('0 of 2 met', { exact: true })).toBeVisible();
  if (phone()) await box.getByRole('button', { name: 'Close', exact: true }).click();
  // At the target, then at the day maximum.
  await db.entry.deleteMany({ where: { goalId: water.id, entryDate: asDate(day(0)) } });
  await entry(water, day(0), 8);
  await page.reload();
  if (phone()) await todayButton(page).click();
  box = page.locator(phone() ? '.day-box' : '.day-panel');
  await expect(card(box, 'Water').getByText('✓ Target met · up to 4 more today', { exact: true })).toBeVisible();
  await expect(box.getByText('1 of 2 met', { exact: true })).toBeVisible();
  if (phone()) await box.getByRole('button', { name: 'Close', exact: true }).click();
  await entry(water, day(0), 4);
  await page.reload();
  if (phone()) await todayButton(page).click();
  box = page.locator(phone() ? '.day-box' : '.day-panel');
  await expect(card(box, 'Water').getByText('✓ Target met · day maximum reached', { exact: true })).toBeVisible();
});

test('TC-193: every date is in words: panel heading, List days, entry buttons, goal period; no text or name holds 2026-12-12', async ({ page }) => {
  await entry(water, day(0), 3); await entry(water, day(-1), 8);
  await login(page);
  const names = async () => (await page.locator('[aria-label]').evaluateAll(items => items.map(item => item.getAttribute('aria-label')))).join('\n');
  const text = async () => page.locator('main').innerText();
  // The day box or panel.
  let box = await openDay(page, day(-1));
  await expect(box.getByRole('button', { name: `Edit 8 glasses on ${shortDate(day(-1))}`, exact: true })).toBeVisible();
  expect(await text() + await names()).not.toMatch(ISO);
  // Delete is inside the Edit entry dialog since #259 (AC-13.8): its title and question hold no ISO date either.
  await box.getByRole('button', { name: `Edit 8 glasses on ${shortDate(day(-1))}`, exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Edit entry', exact: true });
  await dialog.getByRole('button', { name: 'Delete entry', exact: true }).click();
  expect(await page.locator('[role="dialog"], [role="alertdialog"]').allInnerTexts()).not.toEqual(expect.arrayContaining([expect.stringMatching(ISO)]));
  await page.getByRole('alertdialog').getByRole('button', { name: 'Keep entry', exact: true }).click();
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  if (phone()) await box.getByRole('button', { name: 'Close', exact: true }).click();
  // The List.
  await page.getByRole('group', { name: 'View', exact: true }).getByRole('button', { name: 'List', exact: true }).click();
  await expect(page.locator('.day-list').getByRole('heading', { level: 3 }).first()).toContainText(withYear(day(0)));
  await expect(page.locator('.day-list').getByRole('heading', { level: 3 }).nth(1)).toContainText(withYear(day(-1)));
  expect(await text() + await names()).not.toMatch(ISO);
  // The goals page and the goal page: the period and the entries.
  await page.goto('/goals');
  await expect(page.getByText(`${period(day(-30))} – ${period(day(30))}`, { exact: true }).first()).toBeVisible();
  await expect(page.getByText(`${shortDate(day(-1))}: 8 glasses`, { exact: true }).first()).toBeVisible();
  expect(await text() + await names()).not.toMatch(ISO);
  await page.goto(`/goals/${water.id}`);
  // The goal page's sub-line since #259: "<period> · Count".
  await expect(page.locator('.goal-head .sub')).toHaveText(`${period(day(-30))} – ${period(day(30))} · Count`);
  expect(await text() + await names()).not.toMatch(ISO);
});

test('TC-195: today shows no colour and no sign, with "x of y met"; the day before shows its state; the List agrees', async ({ page }) => {
  // W met and S empty on D and on D-1.
  await entry(water, day(0), 8); await entry(water, day(-1), 8);
  await login(page);
  const background = locator => locator.evaluate(el => getComputedStyle(el).backgroundColor);
  const now = page.getByRole('button', { name: `${label(day(0))}, today, 1 of 2 met`, exact: true });
  await expect(now).toBeVisible();
  await expect(now.locator('.day-sign')).toHaveCount(0);
  expect(await background(now)).toBe('rgb(255, 255, 255)');
  expect(await now.evaluate(el => getComputedStyle(el).outlineStyle)).toBe('solid');
  const before = page.getByRole('button', { name: `${label(day(-1))}, some goals met`, exact: true });
  await expect(before.locator('.day-sign')).toHaveText('½');
  expect(await background(before)).toBe('rgb(246, 231, 168)');
  // The box of today: no state chip, "x of y met" instead.
  if (phone()) await now.click();
  const box = page.locator(phone() ? '.day-box' : '.day-panel');
  await expect(box.locator('.state-chip')).toHaveCount(0);
  await expect(box.getByText('1 of 2 met', { exact: true })).toBeVisible();
  await expect(box.getByText('Today', { exact: true })).toBeVisible();
  if (phone()) await box.getByRole('button', { name: 'Close', exact: true }).click();
  // The List.
  await page.getByRole('group', { name: 'View', exact: true }).getByRole('button', { name: 'List', exact: true }).click();
  const heading = date => page.locator(`.day-list section[data-date="${date}"]`).getByRole('heading', { level: 3 });
  await expect(heading(day(0))).toHaveText(`${withYear(day(0))} · today · 1 of 2 met`);
  await expect(heading(day(-1))).toHaveText(`${withYear(day(-1))} · ½ some met`);
  // The API keeps today's live state (OQ-5, TC-124).
  const body = await page.evaluate(async () => (await fetch('/api/calendar')).json());
  expect(body.days.find(item => item.date === body.today).state).toBe('SOME_MET');
});

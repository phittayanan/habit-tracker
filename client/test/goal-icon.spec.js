// v3.2 goal icons (Issue #260, ADR 0114 OQ-4): TC-201 (the icon function) and TC-186 (the icons on screen), AC-07.15.
import { test, expect } from '@playwright/test';
import { PrismaClient } from '../../server/node_modules/@prisma/client/default.js';
import bcrypt from '../../server/node_modules/bcryptjs/index.js';
import { randomBytes } from 'node:crypto';
import { iconFor } from '../src/goal-icon.js';

test('TC-201: the icon comes from the template name with the OQ-4 table', () => {
  const table = [
    ['glass-water', ['water', 'drink']], ['book-open', ['read', 'book']], ['footprints', ['walk', 'step']],
    ['person-standing', ['stand', 'posture']], ['wind', ['breath', 'meditat']], ['moon', ['sleep', 'bed']],
    ['dumbbell', ['gym', 'workout', 'exercise', 'push']], ['apple', ['fruit', 'vegetable', 'eat']],
    ['bike', ['bike', 'cycle']], ['pen-line', ['write', 'journal']], ['activity', ['run', 'cardio']],
  ];
  for (const [icon, words] of table) for (const word of words) {
    const mixed = word[0].toUpperCase() + word.slice(1);
    for (const name of [word, word.toUpperCase(), mixed, `Daily ${word}`, `${mixed} more`]) expect(iconFor(name), name).toEqual({ icon });
  }
  expect(iconFor('Unread')).toEqual({ letter: 'U' });
  expect(iconFor('Read while walking')).toEqual({ icon: 'book-open' });
  expect(iconFor('Bedtime')).toEqual({ icon: 'moon' });
  expect(iconFor('Yoga')).toEqual({ letter: 'Y' });
  expect(iconFor('yoga')).toEqual({ letter: 'Y' });
  expect(iconFor('น้ำ')).toEqual({ letter: 'น' });
  expect(iconFor('')).toEqual({ letter: '' });
});

if (!process.env.TEST_DATABASE_URL || process.env.TEST_DATABASE_URL === process.env.DATABASE_URL) throw new Error('Separate test database required.');
const db = new PrismaClient({ datasources: { db: { url: process.env.TEST_DATABASE_URL } } });
test.use({ locale: 'en-US', timezoneId: 'America/Los_Angeles' });
const password = randomBytes(24).toString('base64url');
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const day = n => new Date(Date.parse(`${today()}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const asDate = text => new Date(`${text}T00:00:00Z`);
let water, yoga;
async function makeGoal(user, manager, name, unit) {
  const template = await db.template.create({ data: { name, unit, kind: 'COUNT', minValue: 0, maxValue: 100, createdBy: manager.id } });
  const goal = await db.goal.create({ data: { participantId: user.id, templateId: template.id, dailyTarget: 8, startDate: asDate(day(-10)), endDate: asDate(day(10)) } });
  await db.goalTarget.create({ data: { goalId: goal.id, effectiveFrom: asDate(day(-10)), dailyTarget: 8 } });
  return goal;
}
test.beforeEach(async () => {
  await db.entry.deleteMany(); await db.goal.deleteMany(); await db.template.deleteMany(); await db.session.deleteMany(); await db.user.deleteMany();
  const passwordHash = await bcrypt.hash(password, 10);
  const manager = await db.user.create({ data: { username: 'manager1', displayName: 'Manager One', role: 'MANAGER', passwordHash } });
  const user = await db.user.create({ data: { username: 'participant1', displayName: 'Participant One', role: 'PARTICIPANT', passwordHash } });
  water = await makeGoal(user, manager, 'Water', 'glasses');
  yoga = await makeGoal(user, manager, 'Yoga', 'sessions');
  // The List shows a day's goals only when the day has an entry.
  for (const goal of [water, yoga]) await db.entry.create({ data: { goalId: goal.id, entryDate: asDate(today()), value: 1 } });
});
test.afterAll(() => db.$disconnect());
const phone = () => test.info().project.name === '375px';
async function login(page) {
  await page.goto('/login');
  await page.getByLabel('Username', { exact: true }).fill('participant1');
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL(/\/calendar$/);
}
// The icon of the goal block that holds the heading "name": an svg for a keyword, its first letter otherwise.
async function expectIcons(scope) {
  const icons = scope.locator('.goal-icon');
  await expect(icons).toHaveCount(2);
  await expect(icons.locator('svg')).toHaveCount(1);
  await expect(icons.locator('svg')).toHaveAttribute('data-icon', 'glass-water');
  await expect(icons.filter({ hasText: 'Y' })).toHaveCount(1);
  for (const i of [0, 1]) await expect(icons.nth(i)).toHaveAttribute('aria-hidden', 'true');
}

test('TC-186: Water shows the glass-water icon and Yoga shows "Y" on the goals page, goal page, day card and List', async ({ page }) => {
  await login(page);
  // Day card: the box of today (desktop panel or phone pop-up).
  if (!phone()) await expectIcons(page.locator('.goal-card'));
  else {
    await page.locator('button[aria-current="date"]').click();
    await expectIcons(page.locator('.goal-card'));
    await page.keyboard.press('Escape');
  }
  // List view.
  await page.getByRole('button', { name: 'List', exact: true }).click();
  await expectIcons(page.locator('.day-list section[data-date="' + today() + '"]'));
  // Goals page.
  await page.getByRole('link', { name: 'Goals', exact: true }).click();
  await expect(page).toHaveURL(/\/goals$/);
  await expectIcons(page.locator('.goal-list'));
  // Goal page.
  for (const [goal, check] of [[water, async s => expect(s.locator('svg')).toHaveAttribute('data-icon', 'glass-water')], [yoga, async s => expect(s).toHaveText('Y')]]) {
    await page.goto(`/goals/${goal.id}`);
    const icons = page.locator('.goal-detail .goal-icon');
    await expect(icons).toHaveCount(1);
    await expect(icons).toHaveAttribute('aria-hidden', 'true');
    await check(icons);
  }
});

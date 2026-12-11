// Screen rules of ADR 0113 (Issue #247): TC-182 (F-03 list keeps whole words), TC-183 (F-05 Retire on one line)
// and TC-184 (button roles on the F-03, F-04 and F-07 forms), at 375 px and 1280 px (playwright.config.js projects).
import { test, expect } from '@playwright/test';
import { PrismaClient } from '../../server/node_modules/@prisma/client/default.js';
import bcrypt from '../../server/node_modules/bcryptjs/index.js';
import { randomBytes } from 'node:crypto';

if (!process.env.TEST_DATABASE_URL || process.env.TEST_DATABASE_URL === process.env.DATABASE_URL) throw new Error('Separate test database required.');
const db = new PrismaClient({ datasources: { db: { url: process.env.TEST_DATABASE_URL } } });
test.use({ locale: 'en-US' });
const password = randomBytes(24).toString('base64url');
let water;
test.beforeEach(async () => {
  await db.entry.deleteMany(); await db.goal.deleteMany(); await db.template.deleteMany();
  await db.session.deleteMany(); await db.user.deleteMany();
  const passwordHash = await bcrypt.hash(password, 10);
  const manager = await db.user.create({ data: { username: 'manager1', displayName: 'Manager One', role: 'MANAGER', passwordHash } });
  await db.user.create({ data: { username: 'participant1', displayName: 'Participant One', role: 'PARTICIPANT', passwordHash } });
  water = await db.template.create({ data: { name: 'Water', unit: 'glasses', kind: 'COUNT', minValue: 2000, maxValue: 20000, createdBy: manager.id } });
  await db.template.create({ data: { name: 'Sleep', unit: 'minutes', kind: 'TIME', minValue: 0, maxValue: 720, createdBy: manager.id } });
  await db.template.create({ data: { name: 'Steps', unit: 'steps', kind: 'COUNT', minValue: 0, maxValue: 50000, state: 'RETIRED', createdBy: manager.id } });
  // Longer words, which split at 600 to 690 px with an over-wide actions column (independent check of PR #248).
  await db.template.create({ data: { name: 'Meditation practice', unit: 'kilometres', kind: 'COUNT', minValue: 10000, maxValue: 100000, createdBy: manager.id } });
});
test.afterAll(() => db.$disconnect());

async function logIn(page, username, first) {
  await page.goto('/login');
  await page.getByLabel('Username', { exact: true }).fill(username);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL(first);
}
const noSideScroll = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

// The words of every header, cell and button in the list that are split across two lines. A word is a run of
// characters between spaces and en dashes (a range such as "2000–20000" may break after its dash).
const brokenWords = page => page.evaluate(() => {
  const broken = [];
  for (const element of document.querySelectorAll('table.manager th, table.manager td, table.manager button')) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (const match of node.data.matchAll(/[^\s–]+/g)) {
        const range = document.createRange();
        range.setStart(node, match.index); range.setEnd(node, match.index + match[0].length);
        const tops = new Set([...range.getClientRects()].filter(rect => rect.width > 0).map(rect => Math.round(rect.top)));
        if (tops.size > 1) broken.push(match[0]);
      }
    }
  }
  return broken;
});
// How many lines a button's label takes.
const lines = button => button.evaluate(element => {
  const range = document.createRange(); range.selectNodeContents(element);
  return new Set([...range.getClientRects()].filter(rect => rect.width > 0).map(rect => Math.round(rect.top))).size;
});
const row = (page, name) => page.getByRole('row').filter({ has: page.getByRole('cell', { name, exact: true }) });

test('TC-182: the Manager template list shows whole words, keeps its table roles and has no sideways scroll', async ({ page }) => {
  await logIn(page, 'manager1', /\/templates$/);
  await expect(row(page, 'Water')).toBeVisible();
  expect(await brokenWords(page)).toEqual([]);
  expect(await noSideScroll(page)).toBe(true);
  for (const name of ['Name', 'Kind', 'Unit', 'Range', 'State', 'Edit']) await expect(page.getByRole('columnheader', { name, exact: true })).toHaveCount(1);
  await expect(page.getByRole('row')).toHaveCount(5);
  for (const name of ['Water', 'Sleep']) {
    for (const button of ['Edit', 'Retire']) {
      const control = row(page, name).getByRole('button', { name: button, exact: true });
      await expect(control).toBeVisible();
      await expect(control).toBeInViewport();
    }
  }
  await expect(row(page, 'Steps').getByRole('cell', { name: 'Retired', exact: true })).toBeVisible();
  // A retired row keeps all six cells, the empty Edit cell included.
  await expect(row(page, 'Steps').getByRole('cell')).toHaveCount(6);
});

// The widths between the phone card (below 600 px) and the 1280 px project, run once in the 1280 px project.
test('TC-182 (600, 650 and 700 px): the table keeps whole words and has no sideways scroll', async ({ page }) => {
  test.skip(test.info().project.name !== '1280px', 'Sets its own widths; runs once.');
  await logIn(page, 'manager1', /\/templates$/);
  for (const width of [600, 650, 700]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(row(page, 'Meditation practice')).toBeVisible();
    expect({ width, broken: await brokenWords(page) }).toEqual({ width, broken: [] });
    expect(await noSideScroll(page)).toBe(true);
  }
});

test('TC-183: each Retire label is one line, on the same line as Edit and inside the table', async ({ page }) => {
  await logIn(page, 'manager1', /\/templates$/);
  const table = await page.getByRole('table').boundingBox();
  for (const name of ['Water', 'Sleep']) {
    const retire = row(page, name).getByRole('button', { name: 'Retire', exact: true });
    const edit = row(page, name).getByRole('button', { name: 'Edit', exact: true });
    expect(await lines(retire)).toBe(1);
    expect(await lines(edit)).toBe(1);
    const [r, e] = [await retire.boundingBox(), await edit.boundingBox()];
    expect(Math.abs((r.y + r.height / 2) - (e.y + e.height / 2))).toBeLessThanOrEqual(4);
    for (const b of [r, e]) expect(b.x + b.width).toBeLessThanOrEqual(table.x + table.width + 0.5);
  }
});

// The computed colours of a control and of the two theme colours, read in the page.
const look = control => control.evaluate(element => {
  const probe = value => { const p = document.createElement('div'); p.style.background = value; document.body.append(p); const c = getComputedStyle(p).backgroundColor; p.remove(); return c; };
  const style = getComputedStyle(element);
  return { background: style.backgroundColor, color: style.color, border: style.borderTopColor, borderWidth: style.borderTopWidth, green: probe('var(--green)'), card: probe('var(--card)'), ink: (() => { const p = document.createElement('div'); p.style.color = 'var(--ink)'; document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c; })() };
});
async function primary(control) {
  const s = await look(control);
  expect(s.background).toBe(s.green);
  expect(s.color).toBe('rgb(255, 255, 255)');
}
async function secondary(control) {
  const s = await look(control);
  expect(s.background).not.toBe(s.green);
  expect(s.background).toBe(s.card);
  expect(s.color).toBe(s.ink);
  expect(s.border).not.toBe(s.green);
  expect(s.borderWidth).not.toBe('0px');
}

test('TC-184: Save is the main button and Cancel the secondary one on New template, Edit template, Template not found and New goal', async ({ page }) => {
  await logIn(page, 'manager1', /\/templates$/);
  const cancel = () => page.getByRole('link', { name: 'Cancel', exact: true });
  const save = () => page.getByRole('button', { name: 'Save', exact: true });

  await page.goto('/templates/new');
  await expect(page.getByRole('heading', { name: 'New template', exact: true })).toBeVisible();
  await primary(save()); await secondary(cancel());

  await page.goto(`/templates/${water.id}/edit`);
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Water');
  await primary(save()); await secondary(cancel());

  await page.goto('/templates/99999/edit');
  await expect(page.getByRole('alert')).toHaveText('Template not found.');
  await secondary(cancel());

  await page.getByRole('button', { name: /log out/i }).click();
  await logIn(page, 'participant1', /\/calendar$/);
  await page.goto('/goals/new');
  await expect(page.getByRole('heading', { name: 'New goal', exact: true })).toBeVisible();
  await primary(save()); await secondary(cancel());
});

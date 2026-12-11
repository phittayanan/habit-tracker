// v3.2 look (Issue #259, ADR 0114 item 10): TC-194 and the v3.2 part of TC-180 (AC-11.21), at 375 px and 1280 px.
// TC-180 itself (focus and button contrast, ring) stays in calm-style.spec.js and must stay green with the new tokens.
import { test, expect } from '@playwright/test';
import { PrismaClient } from '../../server/node_modules/@prisma/client/default.js';
import bcrypt from '../../server/node_modules/bcryptjs/index.js';
import { randomBytes } from 'node:crypto';
if (!process.env.TEST_DATABASE_URL || process.env.TEST_DATABASE_URL === process.env.DATABASE_URL) throw new Error('Separate test database required.');
const db = new PrismaClient({ datasources: { db: { url: process.env.TEST_DATABASE_URL } } });
test.use({ locale: 'en-US', timezoneId: 'America/Los_Angeles' });
const password = randomBytes(24).toString('base64url');
test.beforeEach(async () => {
  await db.entry.deleteMany(); await db.goal.deleteMany(); await db.template.deleteMany(); await db.session.deleteMany(); await db.user.deleteMany();
  const passwordHash = await bcrypt.hash(password, 10);
  await db.user.create({ data: { username: 'manager1', displayName: 'Manager One', role: 'MANAGER', passwordHash } });
  await db.user.create({ data: { username: 'participant1', displayName: 'Participant One', role: 'PARTICIPANT', passwordHash } });
});
test.afterAll(() => db.$disconnect());
async function login(page, username, first) {
  await page.goto('/login');
  await page.getByLabel('Username', { exact: true }).fill(username);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL(first);
}

test('TC-194: Inter 400 and 600 come from the app origin, no request goes to another host, the body font is Inter', async ({ page, baseURL }) => {
  const origin = new URL(baseURL).origin;
  const requests = [];
  page.on('request', r => requests.push(r.url()));
  await login(page, 'participant1', /\/calendar$/);
  await page.goto('/goals');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const faces = await page.evaluate(() => [...document.fonts].map(f => `${f.family}|${f.weight}|${f.status}`));
  expect(faces.sort()).toEqual(['Inter|400|loaded', 'Inter|600|loaded']);
  const outside = requests.filter(u => !u.startsWith('data:') && !u.startsWith('blob:') && new URL(u).origin !== origin);
  expect(outside).toEqual([]);
  for (const file of ['inter-latin-400.woff2', 'inter-latin-600.woff2']) expect(requests.some(u => u === `${origin}/fonts/${file}`)).toBe(true);
  const fonts = await page.evaluate(() => ({ body: getComputedStyle(document.body).fontFamily, button: getComputedStyle(document.querySelector('button, a')).fontFamily }));
  expect(fonts.body.startsWith('Inter')).toBe(true);
  expect(fonts.button.startsWith('Inter')).toBe(true);
});

test('TC-194: with reduced motion no element has an animation or transition longer than 0', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [username, first] of [['participant1', /\/calendar$/], ['manager1', /\/templates$/]]) {
    await login(page, username, first);
    const moving = await page.evaluate(() => {
      const secs = text => Math.max(0, ...text.split(',').map(x => parseFloat(x) || 0));
      return [...document.querySelectorAll('*')].filter(el => ['', '::before', '::after'].some(p => {
        const st = getComputedStyle(el, p || null);
        return secs(st.animationDuration) > 0 || secs(st.transitionDuration) > 0;
      })).map(el => el.tagName + '.' + el.className);
    });
    expect(moving).toEqual([]);
    await page.context().clearCookies();
  }
});

test('TC-194 and TC-180 (v3.2): the tokens of docs/v32/design/tokens.css are on the page; the four day shades are unchanged', async ({ page }) => {
  await page.goto('/login');
  const t = await page.evaluate(() => { const st = getComputedStyle(document.documentElement); const v = n => st.getPropertyValue(n).trim(); return Object.fromEntries(['--ground', '--accent', '--accent-strong', '--ink', '--ui-line', '--r-sm', '--r-md', '--r-lg', '--day-met', '--day-part', '--day-miss', '--day-none', '--e1', '--ease'].map(n => [n, v(n)])); });
  expect(t['--ground']).toBe('#f5f2ea');
  expect(t['--accent']).toBe('#2a6b4f');
  expect(t['--accent-strong']).toBe('#1e5640');
  expect(t['--ink']).toBe('#17231d');
  expect(t['--ui-line']).toBe('#8a8170');
  expect([t['--r-sm'], t['--r-md'], t['--r-lg']]).toEqual(['10px', '14px', '20px']);
  expect([t['--day-met'], t['--day-part'], t['--day-miss'], t['--day-none']]).toEqual(['#cfe8d4', '#f6e7a8', '#f3c4c4', '#e6e6e6']);
  expect(t['--e1']).toContain('rgba(23,35,29,.06)');
  expect(t['--ease']).toBe('cubic-bezier(.2,.8,.2,1)');
  // The page uses them: ground colour behind the body, accent on the primary button.
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(245, 242, 234)');
  expect(await page.getByRole('button', { name: 'Log in', exact: true }).evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(42, 107, 79)');
});

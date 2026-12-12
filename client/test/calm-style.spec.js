// Calm visual style (Issue #233, ADR 0112): TC-179 to TC-181 of the F-11 contract, at 375 px and 1280 px
// (playwright.config.js projects). Every other behaviour of the calendar is in calendar.spec.js and day-colours.spec.js.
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
let manager, a, w, s;
async function makeGoal(user, name, unit, kind, min, max, target, start, end) {
  const template = await db.template.create({ data: { name, unit, kind, minValue: min, maxValue: max, createdBy: manager.id } });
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
  w = await makeGoal(a, 'Water', 'glasses', 'COUNT', 1, 12, 8, day(-30), day(30));
  s = await makeGoal(a, 'Sleep', 'minutes', 'TIME', 0, 720, 420, day(-30), day(30));
});
test.afterAll(() => db.$disconnect());
const phone = () => test.info().project.name === '375px';
async function login(page, username = 'participant1', first = /\/calendar$/) {
  await page.goto('/login');
  await page.getByLabel('Username', { exact: true }).fill(username);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL(first);
}
const dayButton = (page, date) => page.getByRole('button', { name: new RegExp(`^${label(date)}(, (all goals met|some goals met|no goal met|nothing recorded|today, \\d+ of \\d+ met))?$`) });
const box = (page, date) => page.getByRole(phone() ? 'dialog' : 'region', { name: heading(date), exact: true });
async function openToday(page) {
  await expect(page.getByRole('heading', { name: monthTitle(today()), exact: true })).toBeVisible();
  await dayButton(page, day(0)).click();
  await expect(box(page, day(0))).toBeVisible();
  return box(page, day(0));
}
const fits = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const menu = page => page.getByRole('navigation', { name: 'Role menu' });
const viewportHeight = page => page.evaluate(() => innerHeight);

// Colour helpers run in the page: the colour of a CSS value, the first opaque background behind an element,
// the WCAG contrast of two colours and the CIE76 colour difference.
async function colourTools(page) {
  await page.evaluate(() => {
    const rgb = text => { const m = text.match(/rgba?\(([^)]+)\)/); if (!m) return null; const [r, g, b, al = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r, g, b, a: al }; };
    const behind = element => { for (let el = element; el; el = el.parentElement) { const c = rgb(getComputedStyle(el).backgroundColor); if (c && c.a > 0.99) return c; } return { r: 255, g: 255, b: 255, a: 1 }; };
    const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const contrast = (x, y) => { const [h, l] = [lum(x), lum(y)].sort((p, q) => q - p); return (h + 0.05) / (l + 0.05); };
    const lab = c => {
      const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
      const [r, g, b] = [lin(c.r), lin(c.g), lin(c.b)];
      const xyz = [(0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883];
      const f = t => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
      const [fx, fy, fz] = xyz.map(f);
      return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
    };
    const deltaE = (x, y) => { const [p, q] = [lab(x), lab(y)]; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
    window.calm = { rgb, behind, contrast, deltaE };
  });
}
// The outline of the focused element against what is behind it.
const focusContrast = page => page.evaluate(() => {
  const el = document.activeElement; const style = getComputedStyle(el);
  if (style.outlineStyle === 'none' || parseFloat(style.outlineWidth) === 0) return 0;
  return calm.contrast(calm.rgb(style.outlineColor), calm.behind(el.parentElement));
});

test('TC-179 (phone): the Participant menu is at the bottom; the day box is a bottom sheet over it; the Manager menu stays at the top; no page scrolls sideways', async ({ page }) => {
  test.skip(!phone(), 'TC-179 is the phone layout');
  for (const name of ['Steps', 'Fruit', 'Reading', 'Stretch', 'Tea', 'Walks']) await makeGoal(a, name, 'times', 'COUNT', 0, 50, 5, day(-5), day(5));
  await entry(w, day(0), 3);
  await login(page);
  const height = await viewportHeight(page);
  await expect(menu(page).getByRole('link')).toHaveText(['Calendar', 'Goals', 'Templates']);
  const bar = await menu(page).boundingBox();
  expect(Math.abs(bar.y + bar.height - height)).toBeLessThanOrEqual(1);
  expect(await menu(page).evaluate(el => getComputedStyle(el).position)).toBe('fixed');
  expect(await fits(page)).toBe(true);

  const sheet = await openToday(page);
  const close = sheet.getByRole('button', { name: 'Close', exact: true });
  await sheet.evaluate(el => Promise.all(el.getAnimations().map(run => run.finished))); // measure after the slide-up
  const shape = await sheet.boundingBox();
  expect(Math.abs(shape.y + shape.height - height)).toBeLessThanOrEqual(1);
  expect(shape.height).toBeLessThanOrEqual(height * 0.85 + 1);
  await expect(close).toBeInViewport();
  // W's entry row is one line: the value and Edit share one vertical centre (within 4 px); v3.2 (AC-11.14): Edit only, no Delete,
  // the buttons sit to the right of the value, and both stay inside the box's width.
  const row = sheet.locator('li.entry-row').first();
  await expect(row.getByRole('button', { name: /^Edit / })).toBeVisible();
  const value = await row.locator('.entry-value').boundingBox(); const edges = await sheet.boundingBox();
  const middle = r => r.y + r.height / 2;
  for (const name of [/^Edit /]) {
    const b = await row.getByRole('button', { name }).boundingBox();
    expect(b.x + b.width).toBeLessThanOrEqual(edges.x + edges.width);
    expect(b.x).toBeGreaterThan(value.x + value.width);
    expect(Math.abs(middle(b) - middle(value))).toBeLessThanOrEqual(4);
  }
  // The sheet covers the menu: the point in the middle of the menu belongs to the sheet's layer, not the menu.
  const covered = await page.evaluate(({ x, y }) => !document.querySelector('nav[aria-label="Role menu"]').contains(document.elementFromPoint(x, y)), { x: bar.x + bar.width / 2, y: bar.y + bar.height / 2 });
  expect(covered).toBe(true);
  await sheet.evaluate(el => { el.scrollTop = el.scrollHeight; });
  expect(await sheet.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
  await expect(close).toBeInViewport();
  expect(await sheet.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await close.click();

  for (const link of ['Goals', 'Templates']) {
    await menu(page).getByRole('link', { name: link, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/${link.toLowerCase()}$`));
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await fits(page)).toBe(true);
  }

  // At exactly 600 px the app is in its desktop layout: menu at the top, not fixed; the day opens in the side panel.
  await page.setViewportSize({ width: 600, height: 800 });
  await menu(page).getByRole('link', { name: 'Calendar', exact: true }).click();
  await expect(page).toHaveURL(/\/calendar$/);
  await dayButton(page, day(0)).click();
  await expect(page.getByRole('region', { name: heading(day(0)), exact: true })).toBeVisible();
  expect(await menu(page).evaluate(el => getComputedStyle(el).position)).not.toBe('fixed');
  expect((await menu(page).boundingBox()).y).toBeLessThan(400);
  await page.setViewportSize({ width: 375, height });

  await page.getByRole('button', { name: 'Log out', exact: true }).click();
  await login(page, 'manager1', /\/templates$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const top = await menu(page).boundingBox();
  expect(top.y).toBeLessThan(height / 2);
  expect(await fits(page)).toBe(true);
});

test('TC-180 (phone): ✕ and a bottom-menu link show a focus outline with enough contrast', async ({ page }) => {
  test.skip(!phone(), 'the desktop part is the next test');
  await login(page);
  await colourTools(page);
  await page.keyboard.press('Tab');
  await menu(page).getByRole('link', { name: 'Goals', exact: true }).focus();
  expect(await focusContrast(page)).toBeGreaterThanOrEqual(3);
  const sheet = await openToday(page);
  await page.keyboard.press('Tab');
  await sheet.getByRole('button', { name: 'Close', exact: true }).focus();
  expect(await focusContrast(page)).toBeGreaterThanOrEqual(3);
});

test('TC-180: the goal card shows a progress ring with the bar values; focus outlines and the primary button have enough contrast; day shades differ', async ({ page }) => {
  test.skip(phone(), 'TC-180 reads the desktop panel; the colours are the same at both widths');
  await entry(w, day(0), 3);
  // One past day of each state (F-12 rules), all four in one month: the last four days, or, on days 1 to 4, four days of last month.
  const early = Number(today().slice(8)) <= 4;
  const [all, some, none, nothing] = early ? [day(-10), day(-11), day(-12), day(-13)] : [day(-1), day(-2), day(-3), day(-4)];
  await entry(w, all, 8); await entry(s, all, 420);
  await entry(w, some, 8);
  await entry(w, none, 1);
  await page.goto('/login');
  await colourTools(page);
  const loginButton = page.getByRole('button', { name: 'Log in', exact: true });
  const buttonContrast = await loginButton.evaluate(el => { const st = getComputedStyle(el); return calm.contrast(calm.rgb(st.color), calm.behind(el)); });
  expect(buttonContrast).toBeGreaterThanOrEqual(4.5);
  await login(page);
  await colourTools(page);

  const panel = box(page, day(0));
  await expect(panel).toBeVisible();
  const water = panel.getByRole('progressbar', { name: 'Water progress', exact: true });
  await expect(water).toHaveAttribute('aria-valuemin', '0');
  await expect(water).toHaveAttribute('aria-valuenow', '3');
  await expect(water).toHaveAttribute('aria-valuemax', '8');
  // The ring is drawn to 3 of 8 = 37.5 of 100 (full at the target, ADR 0112).
  expect(await water.evaluate(el => el.querySelector('svg circle[stroke-dasharray]')?.getAttribute('stroke-dasharray'))).toBe('37.5 100');

  await page.keyboard.press('Tab');
  const focusable = [dayButton(page, day(0)), page.getByRole('button', { name: 'Previous month', exact: true }), page.getByRole('button', { name: 'List', exact: true }),
    panel.getByRole('button', { name: 'Add 1 glass to Water', exact: true }), menu(page).getByRole('link', { name: 'Goals', exact: true })];
  for (const target of focusable) {
    await target.focus();
    expect(await focusContrast(page), await target.evaluate(el => el.textContent)).toBeGreaterThanOrEqual(3);
  }
  await panel.getByRole('button', { name: 'Other amount', exact: true }).focus();
  await page.keyboard.press('Enter'); // by keyboard, so focus stays visible
  for (const target of [panel.getByLabel('Other amount'), panel.getByRole('button', { name: 'Cancel', exact: true })]) {
    await target.focus();
    expect(await focusContrast(page), await target.evaluate(el => el.outerHTML.slice(0, 60))).toBeGreaterThanOrEqual(3);
  }

  if (early) {
    await page.getByRole('button', { name: 'Previous month', exact: true }).click();
    await expect(page.getByRole('heading', { name: monthTitle(all), exact: true })).toBeVisible();
  }
  const shade = state => page.locator(`button.day.state-${state}`).first().evaluate(el => calm.rgb(getComputedStyle(el).backgroundColor));
  await expect(dayButton(page, all)).toHaveAccessibleName(`${label(all)}, all goals met`);
  await expect(dayButton(page, some)).toHaveAccessibleName(`${label(some)}, some goals met`);
  await expect(dayButton(page, none)).toHaveAccessibleName(`${label(none)}, no goal met`);
  await expect(dayButton(page, nothing)).toHaveAccessibleName(`${label(nothing)}, nothing recorded`);
  const colours = [await shade('ALL_MET'), await shade('SOME_MET'), await shade('NONE_MET'), await shade('NOTHING')];
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
    expect(await page.evaluate(([x, y]) => calm.deltaE(x, y), [colours[i], colours[j]])).toBeGreaterThanOrEqual(10);
  }
});

test('TC-181 (phone): the day box slides up, and not with reduced motion', async ({ page }) => {
  test.skip(!phone(), 'TC-181 is the phone box');
  await login(page);
  let sheet = await openToday(page);
  expect(await sheet.evaluate(el => getComputedStyle(el).animationName !== 'none' && parseFloat(getComputedStyle(el).animationDuration) > 0)).toBe(true);
  await sheet.getByRole('button', { name: 'Close', exact: true }).click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  sheet = await openToday(page);
  expect(await sheet.evaluate(el => el.getAnimations().length)).toBe(0);
});

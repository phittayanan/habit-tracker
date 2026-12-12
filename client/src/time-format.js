// Whole minutes shown as "7 h 10 min", "45 min" or "7 h" (ADR 0065).
export function formatMinutes(total) {
  const minutes = Math.abs(total);
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const text = hours === 0 ? `${rest} min` : rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
  return total < 0 ? `-${text}` : text;
}

// The "= 7 h 10 min" text beside a box where minutes are typed. Empty until the box holds whole minutes.
export function minutesHint(typed) {
  const text = typed.trim();
  return text !== '' && Number.isInteger(Number(text)) ? `= ${formatMinutes(Number(text))}` : '';
}

// An amount with its unit; a Time amount in hours and minutes.
export const amountText = (value, template) => (template.kind === 'TIME' ? formatMinutes(value) : `${value} ${template.unit}`);
// F-16 streak lengths: "1 day", otherwise "N days" (OP-16.4).
export const daysText = count => `${count} ${count === 1 ? 'day' : 'days'}`;

// v3.2 dates (ADR 0114): "Sat 12 Dec 2026", "Sat 12 Dec" and "21 Nov 2026".
const longDate = (text, options) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options }).format(new Date(`${text}T00:00:00Z`)).replace(',', '');
export const fullDate = text => longDate(text, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
export const shortDay = text => longDate(text, { weekday: 'short', day: 'numeric', month: 'short' });
export const periodDate = text => longDate(text, { day: 'numeric', month: 'short', year: 'numeric' });
// "x / y glasses", or "x / y" in hours and minutes for a Time goal.
export const totalOf = (value, target, template) => (template.kind === 'TIME' ? `${formatMinutes(value)} / ${formatMinutes(target)}` : `${value} / ${target} ${template.unit}`);
// The weekdays of a reminder as the goal page shows them: "Mon to Fri" for a run of three or more, else a list.
const DAY_CODES = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export function weekdaysText(weekdays) {
  const picked = DAY_CODES.map((code, index) => (weekdays.includes(code) ? index : -1)).filter(index => index >= 0);
  if (picked.length === 7) return 'Every day';
  const run = picked.length >= 3 && picked.at(-1) - picked[0] === picked.length - 1;
  return run ? `${DAY_NAMES[picked[0]]} to ${DAY_NAMES[picked.at(-1)]}` : picked.map(index => DAY_NAMES[index]).join(', ');
}
export const reminderRow = reminder => (reminder ? `${reminder.time} · ${weekdaysText(reminder.weekdays)}` : 'Off');
// The range of one entry and of a day, under the amount boxes ("Each entry 1 – 12 glasses · up to 12 glasses in a day").
export function rangeHint({ kind, unit, minValue, maxValue }) {
  const show = value => (kind === 'TIME' ? formatMinutes(Number(value)) : `${Number(value)} ${unit}`);
  return `Each entry ${kind === 'TIME' ? formatMinutes(Number(minValue)) : Number(minValue)} – ${show(maxValue)} · up to ${show(maxValue)} in a day`;
}
// The range a daily target may take, under the target box.
export const targetHint = ({ kind, unit, minValue, maxValue }) => (kind === 'TIME'
  ? `More than ${formatMinutes(Number(minValue))}, up to ${formatMinutes(Number(maxValue))} a day.`
  : `More than ${Number(minValue)}, up to ${Number(maxValue)} ${unit} a day.`);

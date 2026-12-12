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

// Dates in words, never 2026-12-12 (AC-11.20): "Saturday 12 December", "Sat 12 Dec", "Sat 12 Dec 2026", "21 Nov 2026".
const datePart = (text, options) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options }).format(new Date(`${text}T00:00:00Z`));
export const longDate = text => `${datePart(text, { weekday: 'long' })} ${Number(text.slice(8))} ${datePart(text, { month: 'long' })}`;
export const shortDate = text => `${datePart(text, { weekday: 'short' })} ${Number(text.slice(8))} ${datePart(text, { month: 'short' })}`;
export const shortDateYear = text => `${shortDate(text)} ${text.slice(0, 4)}`;
export const periodDate = text => `${Number(text.slice(8))} ${datePart(text, { month: 'short' })} ${text.slice(0, 4)}`;

// The line under a goal's total (AC-11.18). `when` is "today" or "that day". Values have at most 2 decimal places.
export function nextStepText(goal, when) {
  const hundredths = number => Math.round(number * 100);
  const plain = value => (goal.kind === 'TIME' ? formatMinutes(value) : String(value));
  const left = (hundredths(goal.target) - hundredths(goal.total)) / 100;
  const fits = (hundredths(goal.maxValue) - hundredths(goal.total)) / 100;
  const more = fits > 0 ? `up to ${plain(fits)} more ${when}` : 'day maximum reached';
  if (left > 0) return fits > 0 ? `${amountText(left, goal)} to your target · ${more}` : `${amountText(left, goal)} to your target`;
  return `✓ Target met · ${more}`;
}

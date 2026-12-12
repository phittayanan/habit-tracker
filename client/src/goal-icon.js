// v3.2 goal icon (Issue #260, ADR 0114 OQ-4, AC-07.15): chosen from the template name; nothing is stored.
// Shapes are Lucide icons (ISC licence), 24 x 24, drawn as inline SVG.
export const ICONS = {
  'glass-water': ['M5.116 4.104A1 1 0 0 1 6.11 3h11.78a1 1 0 0 1 .994 1.105L17.19 20.21A2 2 0 0 1 15.2 22H8.8a2 2 0 0 1-2-1.79z', 'M6 12a5 5 0 0 1 6 0 5 5 0 0 0 6 0'],
  'book-open': ['M12 7v14', 'M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z'],
  footprints: ['M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z', 'M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z', 'M16 17h4', 'M4 13h4'],
  'person-standing': ['M12 4.5a.5.5 0 1 0 0 1 .5.5 0 1 0 0-1z', 'm9 20 3-6 3 6', 'm6 8 6 2 6-2', 'M12 10v4'],
  wind: ['M12.8 19.6A2 2 0 1 0 14 16H2', 'M17.5 8a2.5 2.5 0 1 1 2 4H2', 'M9.8 4.4A2 2 0 1 1 11 8H2'],
  moon: ['M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401'],
  dumbbell: ['M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z', 'm2.5 21.5 1.4-1.4', 'm20.1 3.9 1.4-1.4', 'M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z', 'm9.6 14.4 4.8-4.8'],
  apple: ['M12 6.528V3a1 1 0 0 1 1-1h0', 'M18.237 21A15 15 0 0 0 22 11a6 6 0 0 0-10-4.472A6 6 0 0 0 2 11a15.1 15.1 0 0 0 3.763 10 3 3 0 0 0 3.648.648 5.5 5.5 0 0 1 5.178 0A3 3 0 0 0 18.237 21'],
  bike: ['M18.5 14a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z', 'M5.5 14a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z', 'M15 4.5a1 1 0 1 0 0 1 1 1 0 0 0 0-1z', 'M12 17.5V14l-3-3 4-3 2 3h2'],
  'pen-line': ['M13 21h8', 'M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z'],
  activity: ['M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2'],
};

// ADR 0114 OQ-4, in table order: the first row with a keyword at the start of a word wins.
const TABLE = [
  ['glass-water', ['water', 'drink']], ['book-open', ['read', 'book']], ['footprints', ['walk', 'step']],
  ['person-standing', ['stand', 'posture']], ['wind', ['breath', 'meditat']], ['moon', ['sleep', 'bed']],
  ['dumbbell', ['gym', 'workout', 'exercise', 'push']], ['apple', ['fruit', 'vegetable', 'eat']],
  ['bike', ['bike', 'cycle']], ['pen-line', ['write', 'journal']], ['activity', ['run', 'cardio']],
];
const startsWord = (name, word) => new RegExp(`(^|[^a-z])${word}`).test(name);

// { icon: 'moon' } for a match, else { letter: 'Y' } (the first letter in capitals; '' for an empty name).
export function iconFor(templateName) {
  const name = String(templateName ?? '').toLowerCase();
  for (const [icon, words] of TABLE) if (words.some(word => startsWord(name, word))) return { icon };
  const first = Array.from(String(templateName ?? '').trim())[0] ?? '';
  return { letter: first.toUpperCase() };
}

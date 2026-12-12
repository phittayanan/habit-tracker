// F-11 month calendar and day box (Issue #155; contract docs/sprints/sprint-2/F-11-month-calendar.md).
// The day colour, sign and legend (F-12) and the Calendar / List switch (F-15) are from Issue #156.
import React, { useEffect, useId, useRef, useState } from 'react';
import { api } from './api.js';
import { daysText, formatMinutes, longDate, nextStepText, shortDate } from './time-format.js';
import { DAY_STATES, LEGEND, chipText, metText } from './day-states.js';
import { GoalIcon } from './goal-icon.jsx';
import { DayList } from './calendar-list.jsx';
import { DeleteAsk, deleteEntry, editEntry } from './entry-edit.jsx';

const asDate = text => new Date(`${text}T00:00:00Z`);
const format = (text, options) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options }).format(asDate(text));
const dayLabel = text => format(text, { day: 'numeric', month: 'long' });
const monthTitle = month => format(`${month}-01`, { month: 'long', year: 'numeric' });
const shiftMonth = (month, by) => {
  const [year, number] = month.split('-').map(Number);
  const date = new Date(Date.UTC(year, number - 1 + by, 1));
  return date.toISOString().slice(0, 7);
};
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
// Values have at most 2 decimal places, so whole hundredths add exactly.
const cents = number => Math.round(number * 100);
const amount = (value, goal) => (goal.kind === 'TIME' ? formatMinutes(value) : String(value));
const withUnit = (value, goal) => (goal.kind === 'TIME' ? formatMinutes(value) : `${value} ${goal.unit}`);
// "glasses" -> "glass", "pages" -> "page": the unit of "+1 <unit>" (AC-11.6).
const oneOf = unit => (/(ss|x|ch|sh)es$/i.test(unit) ? unit.slice(0, -2) : /[^s]s$/i.test(unit) ? unit.slice(0, -1) : unit);
// OQ-1: "+1" only for a Count template with a minimum of at most 1 and a maximum of at most 100.
const oneTap = goal => goal.kind === 'COUNT' && Number(goal.minValue) <= 1 && Number(goal.maxValue) <= 100;
const range = goal => {
  const show = value => (goal.kind === 'TIME' ? formatMinutes(Number(value)) : `${Number(value)} ${goal.unit}`);
  return `Each entry ${goal.kind === 'TIME' ? formatMinutes(Number(goal.minValue)) : Number(goal.minValue)} – ${show(goal.maxValue)} · up to ${show(goal.maxValue)} in a day`;
};

// The value typed in an edit draft; undefined when the boxes are empty.
function editedValue(draft, goal) {
  if (goal.kind === 'TIME') {
    if (draft.hours.trim() === '' && draft.minutes.trim() === '') return undefined;
    return (Number(draft.hours) || 0) * 60 + (Number(draft.minutes) || 0);
  }
  return draft.other.trim() === '' ? undefined : Number(draft.other);
}

function useDesktop() {
  const query = '(min-width: 600px)';
  const [desktop, setDesktop] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const list = matchMedia(query);
    const change = () => setDesktop(list.matches);
    list.addEventListener('change', change);
    return () => list.removeEventListener('change', change);
  }, []);
  return desktop;
}

// What a draft would add, for the ADR 0067 question; null when nothing is unsaved.
function unsavedText(draft, goal) {
  if (!draft || !goal) return null;
  // F-13: an edit is unsaved when the typed value differs from the stored one (ADR 0101).
  if (draft.entryId) {
    const typed = editedValue(draft, goal);
    return typed !== undefined && Number.isFinite(typed) && cents(typed) !== cents(draft.original) ? `the edit to ${withUnit(typed, goal)}` : null;
  }
  if (goal.kind === 'TIME' && (draft.hours.trim() !== '' || draft.minutes.trim() !== '')) {
    return withUnit((Number(draft.hours) || 0) * 60 + (Number(draft.minutes) || 0), goal);
  }
  if (goal.kind !== 'TIME' && draft.other.trim() !== '') return withUnit(draft.other.trim(), goal);
  return null;
}

export function CalendarPage({ navigate, onUnauthenticated }) {
  const desktop = useDesktop();
  // Calendar is selected after login (F-15, ADR 0048).
  const [view, setView] = useState('calendar');
  const [shown, setShown] = useState(null);
  const [chosen, setChosen] = useState(null);
  const [boxOpen, setBoxOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [draft, setDraft] = useState(null);
  const [asking, setAsking] = useState(null);
  const [focusAfter, setFocusAfter] = useState(null);
  // F-13: while an entry edit is saved, the box stays open and no other day or card opens (review of af245ef).
  const [saving, setSaving] = useState(false);
  // AC-11.17: the message of the latest one-tap save, with Undo, until the next action: { goalId, text, entryId }.
  const [notice, setNotice] = useState(null);
  const dayButtons = useRef(new Map());

  async function read(month) {
    const body = await api(`/api/calendar${month ? `?month=${month}` : ''}`, {}, onUnauthenticated);
    return body;
  }
  async function showMonth(month) {
    setMessage('');
    try {
      const body = await read(month);
      setShown(body);
      return body;
    } catch (error) { setMessage(error.message); return null; }
  }
  useEffect(() => {
    let active = true;
    read().then(body => {
      if (!active) return;
      setShown(body);
      setChosen(body.days.find(item => item.date === body.today));
    }).catch(error => { if (active) setMessage(error.message); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (focusAfter) { focusAfter(); setFocusAfter(null); }
  }, [focusAfter]);
  // Any click (a key press on a button is one) outside the one-tap button and Undo is the next action: Undo goes, the entry stays.
  useEffect(() => {
    const next = event => { if (!event.target.closest?.('[data-keep-notice]')) setNotice(null); };
    document.addEventListener('click', next, true);
    return () => document.removeEventListener('click', next, true);
  }, []);

  const goalOfDraft = draft && chosen?.goals.find(goal => goal.goalId === draft.goalId);
  // Run `then` now, or after the ADR 0067 question when an amount is unsaved.
  function whenSaved(then) {
    if (saving) return;
    const text = unsavedText(draft, goalOfDraft);
    // Keep editing puts focus back where it was (keyboard use, NFR-06).
    if (text) setAsking({ text, then, back: document.activeElement });
    else { setDraft(null); then(); }
  }
  function chooseDay(item) {
    whenSaved(() => {
      setChosen(item);
      if (!desktop) setBoxOpen(true);
    });
  }
  function closeBox() {
    whenSaved(() => {
      setBoxOpen(false);
      const date = chosen?.date;
      setFocusAfter(() => () => dayButtons.current.get(date)?.focus());
    });
  }
  // After a save, read the chosen day's month again so the card, sign, colour and List update.
  async function reloadChosen() {
    const month = chosen.date.slice(0, 7);
    const body = await read(month);
    if (shown && shown.month === month) setShown(body);
    setChosen(body.days.find(item => item.date === chosen.date));
  }

  if (!shown) return message ? <p role="alert" className="error">{message}</p> : <p role="status">Loading…</p>;
  const current = shown.today.slice(0, 7);
  const first = shown.days[0].date;
  const lead = (asDate(first).getUTCDay() + 6) % 7;
  const cells = [...Array(lead).fill(null), ...shown.days];
  while (cells.length % 7) cells.push(null);
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  // ADR 0111: the desktop panel does not keep a day of a month that is not shown.
  const inShown = chosen && chosen.date.startsWith(shown.month);
  const showBox = chosen && (desktop ? inShown : boxOpen);

  const box = showBox ? <DayBox item={chosen} today={shown.today} desktop={desktop} draft={draft} setDraft={setDraft}
    whenSaved={whenSaved} onClose={closeBox} onSaved={reloadChosen} onUnauthenticated={onUnauthenticated} saving={saving} setSaving={setSaving} notice={notice} setNotice={setNotice} />
    : desktop && chosen ? <p className="choose-day">Choose a day.</p> : null;
  function newGoal(event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate('/goals/new');
  }
  return <div className="calendar-layout">
    <section className="calendar" aria-labelledby="month-title">
      <div className="calendar-toolbar">
        <a className="button" href="/goals/new" onClick={newGoal}>+ New goal</a>
        <div className="view-switch" role="group" aria-label="View">
          <button type="button" aria-pressed={view === 'calendar'} onClick={() => setView('calendar')}>Calendar</button>
          <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}>List</button>
        </div>
      </div>
      <div className="month-bar">
        <button type="button" aria-label="Previous month" onClick={() => showMonth(shiftMonth(shown.month, -1))}>‹</button>
        <h1 id="month-title" className="month-title">{monthTitle(shown.month)}</h1>
        <button type="button" aria-label="Next month" disabled={shown.month >= current} onClick={() => showMonth(shiftMonth(shown.month, 1))}>›</button>
      </div>
      {message && <p role="alert" className="error">{message}</p>}
      {view === 'list' ? <DayList month={shown.month} today={shown.today} days={shown.days} /> : <>
      <table className="month">
        <thead><tr>{WEEKDAYS.map(name => <th key={name} scope="col">{name}</th>)}</tr></thead>
        <tbody>{weeks.map((week, i) => <tr key={i}>{week.map((item, j) => <td key={j}>{item ? (() => {
          const future = item.date > shown.today;
          const now = item.date === shown.today;
          // Today is neutral while the day runs (AC-12.6, OQ-5): the API keeps its live state, the screen does not show it.
          const state = now ? null : DAY_STATES[item.state];
          return <button type="button" className={`day${state ? ` state-${item.state}` : ''}${chosen?.date === item.date && showBox ? ' chosen' : ''}`}
            ref={element => { if (element) dayButtons.current.set(item.date, element); else dayButtons.current.delete(item.date); }}
            aria-label={future ? `${dayLabel(item.date)}, future` : now && item.goals.length > 0 ? `${dayLabel(item.date)}, today, ${metText(item.goals)}` : state ? `${dayLabel(item.date)}, ${state.words}` : dayLabel(item.date)}
            aria-current={item.date === shown.today ? 'date' : undefined}
            disabled={future} onClick={() => chooseDay(item)}><span>{Number(item.date.slice(8))}</span>
            {state ? <span className="day-sign">{state.sign}</span> : null}</button>;
        })() : null}</td>)}</tr>)}</tbody>
      </table>
      <p className="legend">{LEGEND}</p>
      </>}
    </section>
    {box}
    {asking ? <Discard text={asking.text} onKeep={() => { const back = asking.back; setAsking(null); setFocusAfter(() => () => back?.focus()); }}
      onDiscard={() => { const then = asking.then; setAsking(null); setDraft(null); then(); }} /> : null}
  </div>;
}

function Discard({ text, onKeep, onDiscard }) {
  const id = useId();
  const keep = useRef(null);
  useEffect(() => { keep.current?.focus(); }, []);
  return <div className="backdrop top" onClick={event => { if (event.target === event.currentTarget) onKeep(); }}>
    <div role="alertdialog" aria-modal="true" aria-labelledby={id} className="ask"
      onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); onKeep(); } }}>
      <p id={id}>Discard {text}?</p>
      <div className="ask-actions">
        <button type="button" ref={keep} onClick={onKeep}>Keep editing</button>
        <button type="button" onClick={onDiscard}>Discard</button>
      </div>
    </div>
  </div>;
}

function DayBox({ item, today, desktop, draft, setDraft, whenSaved, onClose, onSaved, onUnauthenticated, saving, setSaving, notice, setNotice }) {
  const id = useId();
  const close = useRef(null);
  useEffect(() => { if (!desktop) close.current?.focus(); }, [desktop]);
  const content = <>
    <h2 id={id}>{longDate(item.date)}</h2>
    {item.date === today ? <p className="today-note">Today</p> : null}
    {/* Today has no colour or sign until the day ends; every day with goals shows "x of y met" (AC-11.18, AC-12.6). */}
    {item.date !== today && DAY_STATES[item.state] ? <p className={`state-chip state-${item.state}`}>{chipText(item.state)}</p> : null}
    {item.goals.length > 0 ? <p className="met-count">{metText(item.goals)}</p> : null}
    {item.goals.length === 0 ? <p>No goals on this day.</p> : <ul className="goal-cards">{item.goals.map(goal =>
      <GoalCard key={goal.goalId} goal={goal} date={item.date} today={today} draft={draft?.goalId === goal.goalId ? draft : null}
        setDraft={setDraft} whenSaved={whenSaved} onSaved={onSaved} onUnauthenticated={onUnauthenticated} setSaving={setSaving} notice={notice} setNotice={setNotice} />)}</ul>}
  </>;
  if (desktop) return <section className="day-panel" aria-labelledby={id}>{content}</section>;
  return <div className="backdrop" onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div role="dialog" aria-modal="true" aria-labelledby={id} className="day-box"
      onKeyDown={event => {
        if (event.key === 'Escape') { event.preventDefault(); onClose(); return; }
        // Focus stays inside the modal box: Tab wraps from the last control to the first and back.
        if (event.key !== 'Tab') return;
        const items = [...event.currentTarget.querySelectorAll('button:not(:disabled), input, [tabindex="0"]')];
        const first = items[0]; const last = items.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }}>
      <button type="button" className="close" ref={close} aria-label="Close" disabled={saving} onClick={onClose}>✕</button>
      {content}
    </div>
  </div>;
}

function GoalCard({ goal, date, today, draft, setDraft, whenSaved, onSaved, onUnauthenticated, setSaving, notice, setNotice }) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(null);
  // The entry a message belongs to (F-13: shown by that entry), or null for the card's check-in.
  const [messageAt, setMessageAt] = useState(null);
  const say = (text, at = null) => { setMessage(text); setMessageAt(at); };
  const openButton = useRef(null);
  const firstControl = useRef(null);
  const refocus = useRef(false);
  const entryButtons = useRef(new Map());
  const focusEntry = useRef(null);
  const fits = (cents(goal.maxValue) - cents(goal.total)) / 100;
  const full = fits <= 0;
  const focusInput = useRef(false);
  const editing = draft?.entryId ? draft : null;
  const checking = draft && !draft.entryId ? draft : null;
  // ADR 0110: a rejection message goes when the draft changes or is discarded (OBS-1).
  useEffect(() => { say(''); }, [checking, editing]);
  // Focus moves to the input once when it opens, and back to the one-tap or "Add" button after a save or Cancel.
  useEffect(() => { if (draft && focusInput.current && firstControl.current) { focusInput.current = false; firstControl.current.focus(); } });
  const statusBox = useRef(null);
  // Focus goes back to the one-tap or "Add" button; when the day is now full it is disabled, so focus goes to the message.
  useEffect(() => {
    if (!draft && refocus.current) {
      refocus.current = false;
      (openButton.current && !openButton.current.disabled ? openButton.current : statusBox.current)?.focus();
    }
  });
  // F-13: after an edit, Cancel or a cancelled delete, focus goes back to that entry's button.
  useEffect(() => {
    if (!focusEntry.current || editing) return;
    const element = entryButtons.current.get(focusEntry.current);
    if (element) { focusEntry.current = null; element.focus(); }
  });
  function open() {
    whenSaved(() => { say(''); focusInput.current = true; setDraft({ goalId: goal.goalId, amount: 0, other: '', hours: '', minutes: '' }); });
  }
  function startEdit(entry) {
    whenSaved(() => {
      say(''); focusInput.current = true;
      const time = goal.kind === 'TIME';
      setDraft({ goalId: goal.goalId, entryId: entry.id, original: entry.value, amount: 0, other: time ? '' : String(entry.value),
        hours: time ? String(Math.floor(entry.value / 60)) : '', minutes: time ? String(entry.value % 60) : '' });
    });
  }
  async function save(value, quick = false) {
    if (busy) return;
    setBusy(true); say('');
    try {
      const body = await api(`/api/goals/${goal.goalId}/entries`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entryDate: date, value }) }, onUnauthenticated);
      setDraft(null);
      await onSaved();
      if (quick) setNotice({ goalId: goal.goalId, entryId: body.entry.id, text: `Added 1 ${oneOf(goal.unit)} to ${goal.name}` });
      // Set after the re-read, so focus goes to what the updated card shows.
      refocus.current = true;
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  async function undo() {
    if (busy || !notice?.entryId) return;
    setBusy(true); say('');
    try {
      await deleteEntry(goal.goalId, notice.entryId, onUnauthenticated);
      setNotice({ goalId: goal.goalId, entryId: null, text: `Removed 1 ${oneOf(goal.unit)} from ${goal.name}` });
      await onSaved();
      refocus.current = true;
    } catch (error) { say(error.message); }
    finally { setBusy(false); }
  }
  async function saveEdit(value) {
    if (busy) return;
    const entryId = editing.entryId;
    setBusy(true); setSaving(true); say('');
    try {
      await editEntry(goal.goalId, entryId, value, onUnauthenticated);
      setDraft(null);
      await onSaved();
      focusEntry.current = `edit ${entryId}`;
    } catch (error) { say(error.message, entryId); }
    finally { setBusy(false); setSaving(false); }
  }
  async function remove() {
    if (busy) return;
    setBusy(true); say('');
    try {
      await deleteEntry(goal.goalId, asking.id, onUnauthenticated);
      setAsking(null);
      await onSaved();
      refocus.current = true;
    } catch (error) { focusEntry.current = `delete ${asking.id}`; setAsking(null); say(error.message, asking.id); }
    finally { setBusy(false); }
  }
  const total = goal.total;
  const pct = goal.target > 0 ? Math.min(100, (cents(total) / cents(goal.target)) * 100) : 0;
  const keep = key => element => { if (element) entryButtons.current.set(key, element); else entryButtons.current.delete(key); };
  return <li className="goal-card">
    <GoalIcon name={goal.name} />
    <h3>{goal.name}</h3>
    <p className="goal-total">{goal.kind === 'TIME' ? `${formatMinutes(total)} / ${formatMinutes(goal.target)}` : `${total} / ${goal.target} ${goal.unit}`}</p>
    <p className={goal.met ? 'next met' : 'next'}>{nextStepText(goal, date === today ? 'today' : 'that day')}</p>
    {goal.currentStreak !== undefined ? <p>Current streak: {daysText(goal.currentStreak)}</p> : null}
    {/* A ring, full at the target (ADR 0112); the progressbar values are those of the former bar. */}
    <div className="progress-ring" role="progressbar" aria-label={`${goal.name} progress`} aria-valuemin={0} aria-valuemax={goal.target}
      aria-valuenow={Math.min(total, goal.target)} aria-valuetext={`${withUnit(total, goal)} of ${withUnit(goal.target, goal)}`}>
      <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <circle className="track" cx="24" cy="24" r="20" />
        {pct > 0 ? <circle className="value" cx="24" cy="24" r="20" pathLength="100" strokeDasharray={`${pct} 100`} /> : null}
      </svg>
      <span aria-hidden="true">{Math.floor(pct)}%</span>
    </div>
    {goal.entries.length > 0 ? <ul className="entries" aria-label={`${goal.name} entries`}>{goal.entries.map(entry => {
      const what = `${withUnit(entry.value, goal)} on ${shortDate(date)}`;
      return <li key={entry.id} className="entry-row">
        <span className="entry-value">{amount(entry.value, goal)}</span>
        {editing?.entryId === entry.id ? <EditEntry goal={goal} draft={editing} setDraft={setDraft} busy={busy} save={saveEdit} fail={text => say(text, entry.id)}
          errorId={messageAt === entry.id && message ? `entry-${entry.id}-error` : undefined}
          firstControl={firstControl} cancel={() => { say(''); focusEntry.current = `edit ${entry.id}`; setDraft(null); }} />
          : <div className="entry-actions">
            <button type="button" ref={keep(`edit ${entry.id}`)} aria-label={`Edit ${what}`} onClick={() => startEdit(entry)}>Edit</button>
            <button type="button" ref={keep(`delete ${entry.id}`)} aria-label={`Delete ${what}`} onClick={() => { say(''); setAsking({ id: entry.id, what }); }}>Delete</button>
          </div>}
        {messageAt === entry.id && message ? <p id={`entry-${entry.id}-error`} role="alert" className="error">{message}</p> : null}
      </li>;
    })}</ul> : null}
    {!draft ? <div className="quick">
      {oneTap(goal) ? <>
        <button type="button" className="plus-one" data-keep-notice ref={openButton} disabled={fits < 1} onClick={() => save(1, true)}
          aria-label={`Add 1 ${oneOf(goal.unit)} to ${goal.name}${fits < 1 ? ' (day maximum reached)' : ''}`}>+1 {oneOf(goal.unit)}</button>
        <button type="button" disabled={fits < 1} onClick={open}>Other amount</button>
      </> : <button type="button" ref={openButton} disabled={full} onClick={open}
        aria-label={`Add an amount to ${goal.name}${full ? ' (day maximum reached)' : ''}`}>Add</button>}
    </div> : null}
    {checking ? <TypedAmount goal={goal} draft={checking} setDraft={setDraft} busy={busy} save={save} fail={text => say(text)} firstControl={firstControl}
      cancel={() => { say(''); refocus.current = true; setDraft(null); }} /> : null}
    <div role="status" className="notice" ref={statusBox} tabIndex={-1}>{notice?.goalId === goal.goalId ? <>{notice.text}
      {notice.entryId ? <> <button type="button" data-keep-notice disabled={busy} onClick={undo}>Undo</button></> : null}</> : null}</div>
    {message && messageAt === null ? <p role="alert" className="error">{message}</p> : null}
    {asking ? <DeleteAsk text={asking.what} busy={busy} onDelete={remove}
      onCancel={() => { focusEntry.current = `delete ${asking.id}`; setAsking(null); }} /> : null}
  </li>;
}

// F-13 section 6 in the day box: a number box, or hour and minute boxes for Time, filled with the stored value.
function EditEntry({ goal, draft, setDraft, busy, save, fail, errorId, firstControl, cancel }) {
  const invalid = { 'aria-invalid': errorId ? true : undefined, 'aria-describedby': errorId };
  const set = change => setDraft({ ...draft, ...change });
  function submit(event) {
    event.preventDefault();
    if (goal.kind === 'TIME') {
      const minutes = draft.minutes.trim();
      if (minutes !== '' && !(Number.isInteger(Number(minutes)) && Number(minutes) >= 0 && Number(minutes) <= 59)) { fail('Minutes must be 0 to 59.'); return; }
    }
    save(editedValue(draft, goal));
  }
  return <form className="entry-edit" noValidate onSubmit={submit}>
    {goal.kind === 'TIME' ? <fieldset><legend>New value</legend>
      <label>Hours<input ref={firstControl} {...invalid} type="number" min="0" step="1" inputMode="numeric" value={draft.hours} onChange={event => set({ hours: event.target.value })} /></label>
      <label>Minutes<input {...invalid} type="number" min="0" max="59" step="1" inputMode="numeric" value={draft.minutes} onChange={event => set({ minutes: event.target.value })} /></label>
    </fieldset>
      : <label>New value ({goal.unit})<input ref={firstControl} {...invalid} type="number" step="any" inputMode="decimal" value={draft.other} onChange={event => set({ other: event.target.value })} /></label>}
    <div className="entry-actions">
      <button type="submit" disabled={busy}>Save</button>
      <button type="button" disabled={busy} onClick={cancel}>Cancel</button>
    </div>
  </form>;
}

function TypedAmount({ goal, draft, setDraft, busy, save, fail, firstControl, cancel }) {
  const set = change => setDraft({ ...draft, ...change });
  const actions = <div className="check-actions">
    <button type="submit" disabled={busy}>Save</button>
    <button type="button" disabled={busy} onClick={cancel}>Cancel</button>
  </div>;
  return <div className="check-in">
    {goal.kind === 'TIME'
      ? <form className="typed" noValidate onSubmit={event => {
        event.preventDefault();
        const empty = draft.hours.trim() === '' && draft.minutes.trim() === '';
        const minutes = draft.minutes.trim();
        // Section 4: minutes are a whole number from 0 to 59; anything else is not sent.
        if (minutes !== '' && !(Number.isInteger(Number(minutes)) && Number(minutes) >= 0 && Number(minutes) <= 59)) { fail('Minutes must be 0 to 59.'); return; }
        save(empty ? undefined : (Number(draft.hours) || 0) * 60 + (Number(draft.minutes) || 0));
      }}>
        <fieldset><legend>Amount to add</legend>
          <label>Hours<input ref={firstControl} type="number" min="0" step="1" inputMode="numeric" value={draft.hours} onChange={event => set({ hours: event.target.value })} /></label>
          <label>Minutes<input type="number" min="0" max="59" step="1" inputMode="numeric" value={draft.minutes} onChange={event => set({ minutes: event.target.value })} /></label>
        </fieldset>
        <p className="range-hint">{range(goal)}</p>
        {actions}
      </form>
      : <form className="typed" noValidate onSubmit={event => { event.preventDefault(); save(draft.other.trim() === '' ? undefined : Number(draft.other)); }}>
        <label>Other amount<input ref={firstControl} type="number" step="any" inputMode="decimal" value={draft.other} onChange={event => set({ other: event.target.value })} /></label>
        <p className="range-hint">{range(goal)}</p>
        {actions}
      </form>}
  </div>;
}

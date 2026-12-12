import React, { useEffect, useRef, useState } from 'react';
import { api } from './api.js';
import { amountText, daysText, fullDate, minutesHint, periodDate, rangeHint, reminderRow, shortDate, shortDay, targetHint, totalOf } from './time-format.js';
import { GoalIcon } from './goal-icon.jsx';
import { DeleteAsk, EditEntryDialog, deleteEntry, editEntry } from './entry-edit.jsx';
import { GoalCard } from './calendar.jsx';
export function bangkokToday(instant = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(instant);
}
function follow(event, navigate, path) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault(); navigate(path);
}
// Entries come newest date first; consecutive entries of one date form that day (OP-08.10, OP-08.11).
function byDay(entries) {
  const days = [];
  for (const entry of entries) {
    if (days.at(-1)?.date === entry.entryDate) days.at(-1).entries.push(entry);
    else days.push({ date: entry.entryDate, entries: [entry] });
  }
  return days;
}
// Whole hundredths add exactly; values have at most 2 decimal places.
const dayTotal = entries => entries.reduce((sum, entry) => sum + Math.round(entry.value * 100), 0) / 100;
function EntryPanel({ goal, onUnauthenticated, onSaved }) {
  const [entries, setEntries] = useState(null);
  const [entryDate, setEntryDate] = useState(() => bangkokToday());
  const [value, setValue] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const valueRef = useRef(null);
  useEffect(() => {
    let active = true;
    api(`/api/goals/${goal.id}/entries`, {}, onUnauthenticated).then(body => { if (active) setEntries(body.entries); }).catch(error => { if (active) setMessage(error.message); });
    return () => { active = false; };
  }, [goal.id]);
  async function save(event) {
    event.preventDefault(); if (busy) return;
    setBusy(true); setMessage('');
    try {
      const body = await api(`/api/goals/${goal.id}/entries`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        entryDate, value: value.trim() === '' ? undefined : Number(value),
      }) }, onUnauthenticated);
      // Newest date first; the sort is stable, so the new entry stays first within its date (OP-08.10).
      setEntries(list => [body.entry, ...(list || [])].sort((x, y) => (x.entryDate === y.entryDate ? 0 : x.entryDate < y.entryDate ? 1 : -1)));
      setValue('');
      onSaved?.();
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  // ADR 0110: a rejection message goes when the person changes a field; a load error (no entries yet) stays.
  const change = set => event => { set(event.target.value); if (entries !== null) setMessage(''); };
  // F-13: the edited entry keeps its place (OP-13.2); a deleted one leaves the list.
  const replace = entry => setEntries(list => list.map(item => (item.id === entry.id ? entry : item)));
  const drop = id => setEntries(list => list.filter(item => item.id !== id));
  return <div className="entry-panel">
    <form className="entry-form" onSubmit={save} noValidate aria-label={`Entries for ${goal.template.name}`}>
      <label>Date<input name="entryDate" type="date" value={entryDate} onChange={change(setEntryDate)} /></label>
      <label>Value ({goal.template.unit})<input ref={valueRef} name="value" type="number" step="any" inputMode="decimal" value={value} onChange={change(setValue)} /></label>
      {goal.template.kind === 'TIME' ? <p className="time-hint">{minutesHint(value)}</p> : null}
      <button type="submit" disabled={busy}>Save entry</button>
      {message && <p role="alert" className="error">{message}</p>}
    </form>
    {entries === null && !message ? <p role="status">Loading…</p> : null}
    {entries?.length === 0 ? <p>No entries yet</p> : null}
    {entries?.length > 0 ? <ul className="entry-list">{byDay(entries).map(day => <li key={day.date}>
      <ul>{day.entries.map(entry => <EntryRow key={entry.id} goal={goal} entry={entry} onUnauthenticated={onUnauthenticated}
        onEdited={entry => { replace(entry); onSaved?.(); }} onDeleted={() => { drop(entry.id); valueRef.current?.focus(); onSaved?.(); }} />)}</ul>
      <p className="day-total">Day total: {amountText(dayTotal(day.entries), goal.template)}</p>
    </li>)}</ul> : null}
  </div>;
}
// F-13 section 6 on the goals page: "Edit" opens a number box in place; "Delete" asks first (ADR 0082).
function EntryRow({ goal, entry, onUnauthenticated, onEdited, onDeleted }) {
  const [editing, setEditing] = useState(false);
  const [asking, setAsking] = useState(false);
  const [value, setValue] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const editRef = useRef(null);
  const deleteRef = useRef(null);
  const inputRef = useRef(null);
  const refocus = useRef(null);
  useEffect(() => { if (editing) inputRef.current?.focus(); }, [editing]);
  useEffect(() => { if (refocus.current) { refocus.current.current?.focus(); refocus.current = null; } });
  const what = `${amountText(entry.value, goal.template)} on ${shortDate(entry.entryDate)}`;
  const inputId = `entry-${entry.id}-value`;
  function stop(focus = editRef) { setEditing(false); setMessage(''); refocus.current = focus; }
  async function save(event) {
    event.preventDefault(); if (busy) return;
    setBusy(true); setMessage('');
    try {
      const body = await editEntry(goal.id, entry.id, value.trim() === '' ? undefined : Number(value), onUnauthenticated);
      stop();
      onEdited(body.entry);
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (busy) return;
    setBusy(true); setMessage('');
    try {
      await deleteEntry(goal.id, entry.id, onUnauthenticated);
      setAsking(false);
      onDeleted();
    } catch (error) { setAsking(false); setMessage(error.message); refocus.current = deleteRef; setBusy(false); }
  }
  return <li className="entry-row">
    <span className="entry-text">{shortDate(entry.entryDate)}: {amountText(entry.value, goal.template)}</span>
    {editing ? <form className="entry-edit" onSubmit={save} noValidate>
      <label htmlFor={inputId}>New value ({goal.template.unit})</label>
      <input id={inputId} ref={inputRef} type="number" step="any" inputMode="decimal" value={value} onChange={event => { setValue(event.target.value); setMessage(''); }}
        aria-invalid={message ? true : undefined} aria-describedby={message ? `${inputId}-error` : undefined} />
      {goal.template.kind === 'TIME' ? <p className="time-hint">{minutesHint(value)}</p> : null}
      <div className="entry-actions">
        <button type="submit" disabled={busy}>Save</button>
        <button type="button" disabled={busy} onClick={() => stop()}>Cancel</button>
      </div>
    </form> : <div className="entry-actions">
      <button type="button" ref={editRef} aria-label={`Edit ${what}`} onClick={() => { setValue(String(entry.value)); setMessage(''); setEditing(true); }}>Edit</button>
      <button type="button" ref={deleteRef} aria-label={`Delete ${what}`} onClick={() => { setMessage(''); setAsking(true); }}>Delete</button>
    </div>}
    {message && <p id={`${inputId}-error`} role="alert" className="error">{message}</p>}
    {asking ? <DeleteAsk text={what} busy={busy} onDelete={remove} onCancel={() => { setAsking(false); refocus.current = deleteRef; }} /> : null}
  </li>;
}
// F-14 (ADR 0084): change the daily target in place on the goals page, for a goal that has not ended.
function TargetChange({ goal, onUnauthenticated, onSaved }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const buttonRef = useRef(null);
  const inputRef = useRef(null);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);
  function show() { setValue(String(goal.dailyTarget)); setMessage(''); setOpen(true); }
  function close() { setOpen(false); setMessage(''); buttonRef.current?.focus(); }
  async function save(event) {
    event.preventDefault(); if (busy) return;
    setBusy(true); setMessage('');
    try {
      await api(`/api/goals/${goal.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        dailyTarget: value.trim() === '' ? undefined : Number(value),
      }) }, onUnauthenticated);
      // Reload the list so the target and "N of M days met" are recomputed by the server.
      await onSaved?.();
      close();
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  const notStarted = goal.startDate > bangkokToday();
  const inputId = `target-${goal.id}`;
  return <div className="target-change">
    <button type="button" ref={buttonRef} aria-describedby={`goal-${goal.id}-name`} aria-expanded={open} aria-controls={open ? `${inputId}-form` : undefined} onClick={() => (open ? close() : show())}>Change target</button>
    {open ? <form id={`${inputId}-form`} className="target-form" onSubmit={save} noValidate aria-label={`Change target for ${goal.template.name}`}>
      <label htmlFor={inputId}>New daily target ({goal.template.unit})</label>
      <input id={inputId} ref={inputRef} name="dailyTarget" type="number" step="any" inputMode="decimal" value={value} onChange={event => setValue(event.target.value)} aria-invalid={message ? true : undefined} aria-describedby={[goal.template.kind === 'TIME' && minutesHint(value) ? `${inputId}-hint` : '', `${inputId}-note`, message ? `${inputId}-error` : ''].filter(Boolean).join(' ')} />
      {goal.template.kind === 'TIME' ? <p id={`${inputId}-hint`} className="time-hint">{minutesHint(value)}</p> : null}
      <p id={`${inputId}-note`}>{notStarted ? `Applies from ${periodDate(goal.startDate)}.` : 'Applies from today. Earlier days keep their target.'}</p>
      <div className="form-actions">
        <button type="submit" disabled={busy}>Save</button>
        <button type="button" onClick={close}>Cancel</button>
      </div>
      {message && <p id={`${inputId}-error`} role="alert" className="error">{message}</p>}
    </form> : null}
  </div>;
}
// F-17 stored reminder (ADR 0086 to ADR 0088): show, set, change and remove in place on the goals page. Nothing is sent (BR-14).
const WEEKDAYS = [['MON', 'Mon'], ['TUE', 'Tue'], ['WED', 'Wed'], ['THU', 'Thu'], ['FRI', 'Fri'], ['SAT', 'Sat'], ['SUN', 'Sun']];
export const reminderText = reminder => (reminder
  ? `Reminder: ${reminder.time} on ${WEEKDAYS.filter(([code]) => reminder.weekdays.includes(code)).map(([, name]) => name).join(', ')}`
  : 'No reminder');
function Reminder({ goal, onUnauthenticated, onChange }) {
  const [open, setOpen] = useState(false);
  const [time, setTime] = useState('');
  const [weekdays, setWeekdays] = useState([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const buttonRef = useRef(null);
  const timeRef = useRef(null);
  const lineRef = useRef(null);
  const focusButton = useRef(false);
  useEffect(() => { if (open) timeRef.current?.focus(); }, [open]);
  // After a save or a removal the button is re-rendered with a new name; focus goes back to it.
  // An ended goal has no such button, so focus goes to the reminder line instead (OP-17.7).
  useEffect(() => { if (focusButton.current) { focusButton.current = false; (buttonRef.current || lineRef.current)?.focus(); } });
  const canSet = goal.state === 'ACTIVE';
  function show() { setTime(goal.reminder?.time || ''); setWeekdays(goal.reminder?.weekdays || []); setMessage(''); setOpen(true); }
  function close() { setOpen(false); setMessage(''); buttonRef.current?.focus(); }
  function toggle(code, checked) { setWeekdays(list => (checked ? [...list, code] : list.filter(item => item !== code))); }
  async function save(event) {
    event.preventDefault(); if (busy) return;
    setBusy(true); setMessage('');
    try {
      const body = await api(`/api/goals/${goal.id}/reminder`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ time, weekdays }) }, onUnauthenticated);
      setOpen(false); focusButton.current = true;
      onChange(body.reminder);
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (busy) return;
    setBusy(true); setMessage('');
    try {
      await api(`/api/goals/${goal.id}/reminder`, { method: 'DELETE' }, onUnauthenticated);
      setOpen(false); focusButton.current = true;
      onChange(null);
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  const id = `reminder-${goal.id}`;
  // The weekday message (F-17 section 4 order 5) describes the Weekdays group; any other message describes the time box.
  const dayError = message === 'Choose at least one weekday, each only once.';
  const timeError = Boolean(message) && !dayError;
  return <div className="reminder">
    <p ref={lineRef} tabIndex={-1}>{reminderText(goal.reminder)}</p>
    {canSet ? <button type="button" ref={buttonRef} aria-describedby={`goal-${goal.id}-name`} aria-expanded={open} aria-controls={open ? `${id}-form` : undefined} onClick={() => (open ? close() : show())}>{goal.reminder ? 'Change reminder' : 'Set reminder'}</button> : null}
    {open ? <form id={`${id}-form`} className="reminder-form" onSubmit={save} noValidate aria-label={`Reminder for ${goal.template.name}`}>
      <label htmlFor={`${id}-time`}>Reminder time</label>
      <input id={`${id}-time`} ref={timeRef} name="time" type="text" placeholder="HH:MM" autoComplete="off" value={time} onChange={event => setTime(event.target.value)} aria-invalid={timeError ? true : undefined} aria-describedby={[`${id}-note`, timeError ? `${id}-error` : ''].filter(Boolean).join(' ')} />
      <fieldset className="weekdays" aria-describedby={dayError ? `${id}-error` : undefined}>
        <legend>Weekdays</legend>
        {WEEKDAYS.map(([code, name]) => <label key={code}><input type="checkbox" name="weekdays" value={code} checked={weekdays.includes(code)} onChange={event => toggle(code, event.target.checked)} />{name}</label>)}
      </fieldset>
      <p id={`${id}-note`}>The app only stores this. It sends nothing.</p>
      <div className="form-actions">
        <button type="submit" disabled={busy}>Save</button>
        <button type="button" disabled={busy} onClick={close}>Cancel</button>
      </div>
    </form> : null}
    {goal.reminder ? <button type="button" aria-describedby={`goal-${goal.id}-name`} disabled={busy} onClick={remove}>Remove reminder</button> : null}
    {message ? <p id={`${id}-error`} role="alert" className="error">{message}</p> : null}
  </div>;
}
export function GoalList({ navigate, onUnauthenticated }) {
  const [goals, setGoals] = useState(null);
  const [message, setMessage] = useState('');
  const active = useRef(true);
  const load = () => api('/api/goals', {}, onUnauthenticated).then(body => { if (active.current) setGoals(body.goals); }).catch(error => { if (active.current) setMessage(error.message); });
  useEffect(() => { active.current = true; load(); return () => { active.current = false; }; }, []);
  return <>
    <h1>Goals</h1>
    <p className="toolbar"><a className="button" href="/goals/new" onClick={event => follow(event, navigate, '/goals/new')}>+ New goal</a></p>
    {message && <p role="alert" className="error">{message}</p>}
    {goals === null && !message ? <p role="status">Loading…</p> : null}
    {goals?.length === 0 ? <p>No goals yet</p> : null}
    {goals?.length > 0 ? <ul className="goal-list">{goals.map(goal => <li key={goal.id}>
      <GoalIcon name={goal.template.name} />
      <h2 id={`goal-${goal.id}-name`}>{goal.template.name}</h2>
      <p>Daily target: {amountText(goal.dailyTarget, goal.template)}</p>
      {goal.state === 'ACTIVE' ? <TargetChange goal={goal} onUnauthenticated={onUnauthenticated} onSaved={load} /> : null}
      <p>{periodDate(goal.startDate)} – {periodDate(goal.endDate)}</p>
      <p>{goal.state === 'ACTIVE' ? 'Active' : 'Ended'}</p>
      <p>{goal.progress.daysMet} of {goal.progress.daysSoFar} days met</p>
      {goal.currentStreak !== null ? <p>Current streak: {daysText(goal.currentStreak)}</p> : null}
      <p><a href={`/goals/${goal.id}`} aria-label={`Details of ${goal.template.name}`} onClick={event => follow(event, navigate, `/goals/${goal.id}`)}>Details</a></p>
      <Reminder goal={goal} onUnauthenticated={onUnauthenticated} onChange={reminder => setGoals(list => list.map(item => (item.id === goal.id ? { ...item, reminder } : item)))} />
      <EntryPanel goal={goal} onUnauthenticated={onUnauthenticated} onSaved={load} />
    </li>)}</ul> : null}
  </>;
}
// ---- v3.2 goal page (Issue #259, ADR 0114 OQ-3 and OQ-6; AC-16.11) ----
const KIND_WORD = { COUNT: 'Count', TIME: 'Time' };
const FLAME = 'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z';
const CHEVRON = 'm9 18 6-6-6-6';
// The one line under the streak bar (AC-16.10). To beat a best of 5 from 3 takes 3 more days: 4, 5 (a tie), 6.
export function streakLine(current, best, todayMet) {
  if (current === 0) return "Meet today's target to start a streak.";
  if (current >= best) return todayMet ? 'New best. Keep it going tomorrow.' : `Meet today's target to set a new best of ${daysText(best + 1)}.`;
  return todayMet ? `${best - current + 1} more days to beat your best.` : `Meet today's target to make it ${daysText(current + 1)}.`;
}
const rate = progress => (progress.daysSoFar === 0 ? 0 : Math.round((progress.daysMet * 100) / progress.daysSoFar));
function useGoal(id, onUnauthenticated) {
  const [goal, setGoal] = useState(null);
  const [message, setMessage] = useState('');
  useEffect(() => {
    let active = true;
    api(`/api/goals/${encodeURIComponent(id)}`, {}, onUnauthenticated).then(body => { if (active) setGoal(body.goal); })
      .catch(error => { if (active) setMessage(error.message); });
    return () => { active = false; };
  }, [id]);
  return { goal, message };
}
function Back({ to, navigate, children }) {
  return <p><a className="back" href={to} onClick={event => follow(event, navigate, to)}>{children}</a></p>;
}
function GoalHead({ goal }) {
  return <div className="goal-head">
    <GoalIcon name={goal.template.name} className="hic lg" />
    <div><h1>{goal.template.name}</h1><p className="sub">{periodDate(goal.startDate)} – {periodDate(goal.endDate)} · {KIND_WORD[goal.template.kind]}</p></div>
  </div>;
}
function SettingRow({ href, label, value, navigate }) {
  const inner = <><span className="setlabel">{label}</span>{' '}<span className="v">{value}</span>
    {href ? <svg className="chev" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={CHEVRON} /></svg> : null}</>;
  return href ? <a className="setrow" href={href} onClick={event => follow(event, navigate, href)}>{inner}</a> : <div className="setrow">{inner}</div>;
}
export function GoalDetail({ id, navigate, onUnauthenticated }) {
  const [goal, setGoal] = useState(null);
  const [entries, setEntries] = useState(null);
  const [calendar, setCalendar] = useState(null);
  const [months, setMonths] = useState({});
  const [shown, setShown] = useState(5);
  const [message, setMessage] = useState('');
  const [draft, setDraft] = useState(null);
  const [notice, setNotice] = useState(null);
  const [editing, setEditing] = useState(null);
  const active = useRef(true);
  async function load() {
    try {
      const [goalBody, entryBody, month] = await Promise.all([
        api(`/api/goals/${encodeURIComponent(id)}`, {}, onUnauthenticated),
        api(`/api/goals/${encodeURIComponent(id)}/entries`, {}, onUnauthenticated),
        api('/api/calendar', {}, onUnauthenticated),
      ]);
      if (!active.current) return;
      setGoal(goalBody.goal); setEntries(entryBody.entries); setCalendar(month); setMonths({ [month.month]: month.days });
    } catch (error) { if (active.current) setMessage(error.message); }
  }
  useEffect(() => { active.current = true; load(); return () => { active.current = false; }; }, [id]);
  // Any click outside the one-tap button and Undo is the next action: Undo goes, the entry stays (AC-11.17).
  useEffect(() => {
    const next = event => { if (!event.target.closest?.('[data-keep-notice]')) setNotice(null); };
    document.addEventListener('click', next, true);
    return () => document.removeEventListener('click', next, true);
  }, []);
  const groups = entries ? byDay(entries) : [];
  const visible = groups.slice(0, shown);
  const needed = [...new Set(visible.map(group => group.date.slice(0, 7)))].filter(month => !months[month]);
  // The day's target and "met" come from the calendar of the day's month, so each past day is judged by its own target.
  useEffect(() => {
    for (const month of needed) {
      api(`/api/calendar?month=${month}`, {}, onUnauthenticated).then(body => { if (active.current) setMonths(known => ({ ...known, [month]: body.days })); }).catch(() => {});
    }
  }, [needed.join(',')]);
  if (message) return <div className="goal-detail"><Back to="/goals" navigate={navigate}>Goals</Back><p role="alert" className="error">{message}</p></div>;
  if (!goal || !entries || !calendar) return <div className="goal-detail"><Back to="/goals" navigate={navigate}>Goals</Back><p role="status">Loading…</p></div>;
  const today = calendar.today;
  const ended = goal.state === 'ENDED';
  const template = goal.template;
  const dayOf = date => months[date.slice(0, 7)]?.find(item => item.date === date)?.goals.find(card => card.goalId === goal.id);
  const todayCard = dayOf(today);
  const current = goal.currentStreak;
  const lit = current !== null && current > 0;
  const best = goal.bestStreak;
  return <div className="goal-detail">
    <Back to="/goals" navigate={navigate}>Goals</Back>
    <GoalHead goal={goal} />
    <section className="card raised pad today" aria-label="Today">
      {ended ? <p>This goal has ended.</p>
        : todayCard ? <ul className="goal-cards"><GoalCard compact goal={todayCard} date={today} today={today} draft={draft} setDraft={setDraft} whenSaved={then => then()}
          onSaved={load} onUnauthenticated={onUnauthenticated} notice={notice} setNotice={setNotice} /></ul>
          : <p>This goal starts on {periodDate(goal.startDate)}.</p>}
    </section>
    <section className="card stats" aria-label="Progress">
      <div className="stat"><span>Days met</span>{' '}<b className="num">{goal.progress.daysMet}</b>{' '}<small>of {goal.progress.daysSoFar}</small></div>
      <div className="stat"><span>Met rate</span>{' '}<b className="num">{rate(goal.progress)}</b>{' '}<small>%</small></div>
    </section>
    <section className="card pad streak-card" aria-label="Streak">
      <div className="streak-head">
        <svg className={`flame${lit ? ' on' : ''}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={FLAME} /></svg>
        <p className="streak-now">{current === null ? null : <><span className="eyebrow">Current streak</span>{' '}<b className="num">{current}</b>{' '}<span>{current === 1 ? 'day' : 'days'}</span></>}</p>
        <p className="streak-best">Best{' '}<b className="num">{best}</b>{' '}<span>{best === 1 ? 'day' : 'days'}</span></p>
      </div>
      {current === null ? null : <>
        <div className="streak-bar" role="progressbar" aria-label="Current streak compared with best" aria-valuemin={0} aria-valuemax={best} aria-valuenow={current}>
          <i style={{ width: `${best > 0 ? Math.min(100, (current / best) * 100) : 0}%` }} />
        </div>
        <p className="streak-line">{streakLine(current, best, Boolean(todayCard?.met))}</p>
      </>}
    </section>
    <nav className="card settings" aria-label="Settings">
      <SettingRow href={ended ? null : `/goals/${goal.id}/target`} label="Daily target" value={amountText(goal.dailyTarget, template)} navigate={navigate} />
      <SettingRow href={`/goals/${goal.id}/reminder`} label="Reminder" value={reminderRow(goal.reminder)} navigate={navigate} />
    </nav>
    <section className="card entries-card" aria-labelledby="entries-heading">
      <div className="entries-head">
        <h2 id="entries-heading">Entries</h2><span className="sub">Newest first</span>
        {ended ? null : <a className="button quiet" href={`/goals/${goal.id}/entry`} onClick={event => follow(event, navigate, `/goals/${goal.id}/entry`)}>Add for another day</a>}
      </div>
      {groups.length === 0 ? <p>No entries yet</p> : null}
      {visible.map(group => {
        const card = dayOf(group.date);
        const isToday = group.date === today;
        return <div className="dgroup" key={group.date}>
          <h3>{fullDate(group.date)}{card && !isToday ? <span className={`chip ${card.met ? 'chip-met' : 'chip-miss'}`}>{card.met ? '✓ met' : '✕ not met'}</span> : null}</h3>
          <p className="dt">Day total {card ? totalOf(card.total, card.target, template) : amountText(dayTotal(group.entries), template)}</p>
          <ul>{group.entries.map((entry, index) => <li key={entry.id}>
            <span className="entry-value">{amountText(entry.value, template)}</span>
            <button type="button" aria-label={`Edit ${shortDay(group.date)} entry ${index + 1}, ${amountText(entry.value, template)}`} onClick={() => setEditing({ entry, date: group.date })}>Edit</button>
          </li>)}</ul>
        </div>;
      })}
      {groups.length > shown ? <div className="more"><button type="button" onClick={() => setShown(count => count + 5)}>Show earlier days</button></div> : null}
    </section>
    {editing ? <EditEntryDialog goalId={goal.id} goal={{ name: template.name, kind: template.kind, unit: template.unit }} entry={editing.entry} date={editing.date}
      onUnauthenticated={onUnauthenticated} onClose={() => setEditing(null)} onSaved={load} onDeleted={load} /> : null}
  </div>;
}
// "Add for another day" (AC-08.22, OQ-6): the only form for a day other than today.
export function GoalEntryPage({ id, navigate, onUnauthenticated }) {
  const { goal, message: loadMessage } = useGoal(id, onUnauthenticated);
  const [entryDate, setEntryDate] = useState(() => bangkokToday());
  const [value, setValue] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  if (loadMessage) return <div className="goal-detail"><Back to="/goals" navigate={navigate}>Goals</Back><p role="alert" className="error">{loadMessage}</p></div>;
  if (!goal) return <div className="goal-detail"><Back to="/goals" navigate={navigate}>Goals</Back><p role="status">Loading…</p></div>;
  const template = goal.template;
  const back = `/goals/${goal.id}`;
  async function save(event) {
    event.preventDefault(); if (busy) return;
    setBusy(true); setMessage('');
    try {
      await api(`/api/goals/${goal.id}/entries`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        entryDate, value: value.trim() === '' ? undefined : Number(value),
      }) }, onUnauthenticated);
      navigate(back);
    } catch (error) { setMessage(error.message); setBusy(false); }
  }
  const hint = rangeHint(template);
  return <div className="goal-detail">
    <Back to={back} navigate={navigate}>{template.name}</Back>
    <h1 className="title">Add for another day</h1>
    <div className="card pad"><form className="page-form" onSubmit={save} noValidate>
      <label htmlFor="entry-day">Day</label>
      <input id="entry-day" name="entryDate" type="date" min={goal.startDate} max={bangkokToday()} value={entryDate} aria-describedby="entry-day-hint"
        onChange={event => { setEntryDate(event.target.value); setMessage(''); }} />
      <p id="entry-day-hint" className="hint">Today or earlier, from {periodDate(goal.startDate)}.</p>
      <label htmlFor="entry-amount">Amount ({template.unit})</label>
      <input id="entry-amount" name="value" type="number" step="any" inputMode="decimal" value={value} aria-describedby="entry-amount-hint"
        aria-invalid={message ? true : undefined} onChange={event => { setValue(event.target.value); setMessage(''); }} />
      {template.kind === 'TIME' ? <p className="time-hint">{minutesHint(value)}</p> : null}
      <p id="entry-amount-hint" className="hint">{hint}</p>
      {message ? <p role="alert" className="error">{message}</p> : null}
      <div className="form-actions">
        <button type="submit" disabled={busy}>Save</button>
        <a className="button secondary" href={back} onClick={event => follow(event, navigate, back)}>Cancel</a>
      </div>
    </form></div>
  </div>;
}
// "Daily target" row (AC-14.9, OQ-3): the change on its own page.
export function GoalTargetPage({ id, navigate, onUnauthenticated }) {
  const { goal, message: loadMessage } = useGoal(id, onUnauthenticated);
  const [value, setValue] = useState(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  if (loadMessage) return <div className="goal-detail"><Back to="/goals" navigate={navigate}>Goals</Back><p role="alert" className="error">{loadMessage}</p></div>;
  if (!goal) return <div className="goal-detail"><Back to="/goals" navigate={navigate}>Goals</Back><p role="status">Loading…</p></div>;
  const template = goal.template;
  const back = `/goals/${goal.id}`;
  const typed = value ?? String(goal.dailyTarget);
  async function save(event) {
    event.preventDefault(); if (busy) return;
    setBusy(true); setMessage('');
    try {
      await api(`/api/goals/${goal.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        dailyTarget: typed.trim() === '' ? undefined : Number(typed),
      }) }, onUnauthenticated);
      navigate(back);
    } catch (error) { setMessage(error.message); setBusy(false); }
  }
  const time = template.kind === 'TIME';
  return <div className="goal-detail">
    <Back to={back} navigate={navigate}>{template.name}</Back>
    <h1 className="title">Change target</h1>
    <div className="card pad"><form className="page-form" onSubmit={save} noValidate>
      <label htmlFor="target-box">Daily target ({template.unit})</label>
      <input id="target-box" name="dailyTarget" type="number" step="any" inputMode="decimal" autoFocus value={typed} onChange={event => setValue(event.target.value)}
        aria-invalid={message ? true : undefined}
        aria-describedby={['target-hint', time && minutesHint(typed) ? 'target-time' : '', 'target-note', message ? 'target-error' : ''].filter(Boolean).join(' ')} />
      {time ? <p id="target-time" className="time-hint">{minutesHint(typed)}</p> : null}
      <p id="target-hint" className="hint">{targetHint(template)}</p>
      <p id="target-note" className="note">The new target applies from today on. Earlier days keep the old target, so their colours do not change.</p>
      {message ? <p id="target-error" role="alert" className="error">{message}</p> : null}
      <div className="form-actions">
        <button type="submit" disabled={busy}>Save</button>
        <a className="button secondary" href={back} onClick={event => follow(event, navigate, back)}>Cancel</a>
      </div>
    </form></div>
  </div>;
}
// "Reminder" row (AC-17.8, OQ-3): On / Off, the time and the weekdays on their own page. The app only stores it (BR-14).
export function GoalReminderPage({ id, navigate, onUnauthenticated }) {
  const { goal, message: loadMessage } = useGoal(id, onUnauthenticated);
  const [draft, setDraft] = useState(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  if (loadMessage) return <div className="goal-detail"><Back to="/goals" navigate={navigate}>Goals</Back><p role="alert" className="error">{loadMessage}</p></div>;
  if (!goal) return <div className="goal-detail"><Back to="/goals" navigate={navigate}>Goals</Back><p role="status">Loading…</p></div>;
  const back = `/goals/${goal.id}`;
  const form = draft || { on: Boolean(goal.reminder), time: goal.reminder?.time || '', weekdays: goal.reminder?.weekdays || [] };
  const set = change => { setDraft({ ...form, ...change }); setMessage(''); };
  async function save(event) {
    event.preventDefault(); if (busy) return;
    setBusy(true); setMessage('');
    try {
      if (form.on) await api(`/api/goals/${goal.id}/reminder`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ time: form.time, weekdays: form.weekdays }) }, onUnauthenticated);
      else await api(`/api/goals/${goal.id}/reminder`, { method: 'DELETE' }, onUnauthenticated);
      navigate(back);
    } catch (error) { setMessage(error.message); setBusy(false); }
  }
  // The weekday message describes the Weekdays group; any other message describes the time box.
  const dayError = message === 'Choose at least one weekday, each only once.';
  const timeError = Boolean(message) && !dayError;
  return <div className="goal-detail">
    <Back to={back} navigate={navigate}>{goal.template.name}</Back>
    <h1 className="title">Reminder</h1>
    <div className="card pad"><form className="page-form" onSubmit={save} noValidate>
      <fieldset className="seg"><legend>Reminder</legend>
        <label><input type="radio" name="on" value="on" checked={form.on} onChange={() => set({ on: true })} />On</label>
        <label><input type="radio" name="on" value="off" checked={!form.on} onChange={() => set({ on: false })} />Off</label>
      </fieldset>
      <label htmlFor="reminder-time">Time</label>
      <input id="reminder-time" name="time" type="text" placeholder="HH:MM" autoComplete="off" disabled={!form.on} value={form.time} onChange={event => set({ time: event.target.value })}
        aria-invalid={timeError ? true : undefined} aria-describedby={timeError ? 'reminder-error' : undefined} />
      <fieldset className="weekdays" disabled={!form.on} aria-describedby={dayError ? 'reminder-error' : undefined}>
        <legend>Weekdays</legend>
        {WEEKDAYS.map(([code, name]) => <label key={code}><input type="checkbox" name="weekdays" value={code} checked={form.weekdays.includes(code)}
          onChange={event => set({ weekdays: event.target.checked ? [...form.weekdays, code] : form.weekdays.filter(item => item !== code) })} />{name}</label>)}
      </fieldset>
      <p className="note">The app stores and shows the reminder. It sends nothing.</p>
      {message ? <p id="reminder-error" role="alert" className="error">{message}</p> : null}
      <div className="form-actions">
        <button type="submit" disabled={busy}>Save</button>
        <a className="button secondary" href={back} onClick={event => follow(event, navigate, back)}>Cancel</a>
      </div>
    </form></div>
  </div>;
}
export function GoalForm({ navigate, onUnauthenticated }) {
  const [templates, setTemplates] = useState(null);
  const [templateId, setTemplateId] = useState('');
  const [dailyTarget, setDailyTarget] = useState('');
  const [startDate, setStartDate] = useState(() => bangkokToday());
  const [endDate, setEndDate] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const templateRef = useRef(null);
  useEffect(() => {
    let active = true;
    api('/api/templates', {}, onUnauthenticated).then(body => {
      if (active) { setTemplates(body.templates); templateRef.current?.focus(); }
    }).catch(error => { if (active) setMessage(error.message); });
    return () => { active = false; };
  }, []);
  const selected = templates?.find(template => String(template.id) === templateId);
  async function save(event) {
    event.preventDefault(); if (busy) return;
    setBusy(true); setMessage('');
    try {
      await api('/api/goals', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        templateId: templateId === '' ? undefined : Number(templateId), dailyTarget: dailyTarget.trim() === '' ? undefined : Number(dailyTarget), startDate, endDate,
      }) }, onUnauthenticated);
      navigate('/goals');
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  return <>
    <h1>New goal</h1>
    <form className="goal-form" onSubmit={save} noValidate>
      {message && <p role="alert" className="error">{message}</p>}
      {templates === null && !message ? <p role="status">Loading…</p> : null}
      <label htmlFor="goal-template">Template</label><select id="goal-template" ref={templateRef} name="templateId" value={templateId} onChange={event => setTemplateId(event.target.value)}>
        <option value="">Choose a template</option>
        {templates?.map(template => <option key={template.id} value={template.id}>{template.name}</option>)}
      </select>
      <label>Daily target<input name="dailyTarget" type="number" step="any" inputMode="decimal" value={dailyTarget} onChange={event => setDailyTarget(event.target.value)} aria-describedby="goal-unit" /></label>
      <p id="goal-unit" className="goal-unit">{selected?.unit || ''}</p>
      {selected?.kind === 'TIME' ? <p className="time-hint">{minutesHint(dailyTarget)}</p> : null}
      <label>Start date<input name="startDate" type="date" value={startDate} onChange={event => setStartDate(event.target.value)} /></label>
      <label>End date<input name="endDate" type="date" value={endDate} onChange={event => setEndDate(event.target.value)} /></label>
      <div className="form-actions">
        <button type="submit" disabled={busy}>Save</button>
        <a className="button" href="/goals" onClick={event => follow(event, navigate, '/goals')}>Cancel</a>
      </div>
      {busy ? <p role="status">Saving…</p> : null}
    </form>
  </>;
}

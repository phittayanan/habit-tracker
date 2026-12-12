// F-13 entry edit and delete (Issue #154; contract docs/sprints/sprint-2/F-13-entry-edit-delete.md, section 6).
// Shared by the goals page and the calendar day box.
import React, { useEffect, useId, useRef, useState } from 'react';
import { api } from './api.js';
import { amountText, fullDate } from './time-format.js';

const json = { 'Content-Type': 'application/json' };
export const editEntry = (goalId, entryId, value, onUnauthenticated) => api(`/api/goals/${goalId}/entries/${entryId}`,
  { method: 'PATCH', headers: json, body: JSON.stringify({ value }) }, onUnauthenticated);
export const deleteEntry = (goalId, entryId, onUnauthenticated) => api(`/api/goals/${goalId}/entries/${entryId}`,
  { method: 'DELETE' }, onUnauthenticated);

// The delete question (ADR 0082): focus moves to Cancel, Tab stays inside, Escape or a click outside cancels.
// While the delete runs both buttons are disabled, focus stays on the question, and nothing cancels it.
export function DeleteAsk({ text, busy, onCancel, onDelete }) {
  const id = useId();
  const cancel = useRef(null);
  const dialog = useRef(null);
  useEffect(() => { cancel.current?.focus(); }, []);
  useEffect(() => { if (busy) dialog.current?.focus(); }, [busy]);
  const stop = () => { if (!busy) onCancel(); };
  return <div className="backdrop top" onClick={event => { if (event.target === event.currentTarget) stop(); }}>
    <div role="alertdialog" aria-modal="true" aria-labelledby={id} aria-busy={busy || undefined} className="ask" ref={dialog} tabIndex={-1}
      onKeyDown={event => {
        // Kept from the day box behind, which would close on Escape or move focus on Tab.
        event.stopPropagation();
        if (event.key === 'Escape') { event.preventDefault(); stop(); return; }
        if (event.key !== 'Tab') return;
        const items = [...event.currentTarget.querySelectorAll('button:not(:disabled)')];
        if (items.length === 0) { event.preventDefault(); return; }
        const first = items[0]; const last = items.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }}>
      <p id={id}>Delete {text}?</p>
      <div className="ask-actions">
        <button type="button" ref={cancel} disabled={busy} onClick={stop}>Cancel</button>
        <button type="button" disabled={busy} onClick={onDelete}>Delete</button>
      </div>
    </div>
  </div>;
}

// v3.2 (ADR 0114, AC-13.8, AC-13.9): a question with a main and a safe button, shown over the Edit entry dialog.
// Focus starts on the safe button, Tab stays inside, Escape or a click outside takes the safe way, and focus goes back
// to where it was. While `busy` both buttons are disabled and nothing cancels it.
function Question({ title, text, safe, danger, busy, onSafe, onDanger }) {
  const id = useId();
  const dialog = useRef(null);
  const safeButton = useRef(null);
  const opener = useRef(document.activeElement);
  useEffect(() => {
    safeButton.current?.focus();
    return () => { if (opener.current?.isConnected) opener.current.focus(); };
  }, []);
  useEffect(() => { if (busy) dialog.current?.focus(); }, [busy]);
  const stop = () => { if (!busy) onSafe(); };
  return <div className="backdrop top over" onClick={event => { if (event.target === event.currentTarget) stop(); }}>
    <div role="alertdialog" aria-modal="true" aria-labelledby={id} aria-busy={busy || undefined} className="ask" ref={dialog} tabIndex={-1}
      onKeyDown={event => {
        event.stopPropagation();
        if (event.key === 'Escape') { event.preventDefault(); stop(); return; }
        if (event.key !== 'Tab') return;
        const items = [...event.currentTarget.querySelectorAll('button:not(:disabled)')];
        if (items.length === 0) { event.preventDefault(); return; }
        const first = items[0]; const last = items.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }}>
      <p id={id}>{title}</p>
      {text ? <p className="ask-text">{text}</p> : null}
      <div className="ask-actions">
        <button type="button" ref={safeButton} disabled={busy} onClick={stop}>{safe}</button>
        <button type="button" disabled={busy} onClick={onDanger}>{danger}</button>
      </div>
    </div>
  </div>;
}

const cents = number => Math.round(number * 100);
// The "Edit entry" dialog of the goal page and the day box: the amount, Save, Cancel and, at the foot, "Delete entry".
// `onSaved(entry)` and `onDeleted()` may read the page again; the dialog waits for them, then calls `onClose`.
export function EditEntryDialog({ goalId, goal, entry, date, onUnauthenticated, onClose, onSaved, onDeleted }) {
  const titleId = useId();
  const errorId = useId();
  const time = goal.kind === 'TIME';
  const [other, setOther] = useState(time ? '' : String(entry.value));
  const [hours, setHours] = useState(time ? String(Math.floor(entry.value / 60)) : '');
  const [minutes, setMinutes] = useState(time ? String(entry.value % 60) : '');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(null);
  const first = useRef(null);
  const dialog = useRef(null);
  const opener = useRef(document.activeElement);
  useEffect(() => {
    first.current?.focus();
    return () => { if (opener.current?.isConnected) opener.current.focus(); };
  }, []);
  // While a request runs the disabled button drops focus: keep it inside the dialog, so Escape and Tab still reach it.
  useEffect(() => { if (busy && step === null) dialog.current?.focus(); }, [busy]);
  const typed = () => {
    if (time) return hours.trim() === '' && minutes.trim() === '' ? undefined : (Number(hours) || 0) * 60 + (Number(minutes) || 0);
    return other.trim() === '' ? undefined : Number(other);
  };
  const value = typed();
  const unsaved = value !== undefined && Number.isFinite(value) && cents(value) !== cents(entry.value);
  const change = set => event => { set(event.target.value); setMessage(''); };
  function tryClose() {
    if (busy) return;
    if (unsaved) setStep('discard'); else onClose();
  }
  async function save(event) {
    event.preventDefault(); if (busy) return;
    if (time) {
      const typedMinutes = minutes.trim();
      if (typedMinutes !== '' && !(Number.isInteger(Number(typedMinutes)) && Number(typedMinutes) >= 0 && Number(typedMinutes) <= 59)) { setMessage('Minutes must be 0 to 59.'); return; }
    }
    setBusy(true); setMessage('');
    try {
      const body = await editEntry(goalId, entry.id, value, onUnauthenticated);
      await onSaved?.(body.entry);
      onClose();
    } catch (error) { setMessage(error.message); setBusy(false); first.current?.focus(); }
  }
  async function remove() {
    if (busy) return;
    setBusy(true); setMessage('');
    try {
      await deleteEntry(goalId, entry.id, onUnauthenticated);
      await onDeleted?.();
      onClose();
    } catch (error) { setStep(null); setMessage(error.message); setBusy(false); }
  }
  const invalid = { 'aria-invalid': message ? true : undefined, 'aria-describedby': message ? errorId : undefined };
  return <div className="backdrop top" onClick={event => { if (event.target === event.currentTarget) tryClose(); }}>
    <div role="dialog" aria-modal="true" aria-labelledby={titleId} aria-busy={busy || undefined} className="ask edit-dialog" ref={dialog} tabIndex={-1}
      onKeyDown={event => {
        // Kept from the day box behind, which would close on Escape or move focus on Tab.
        event.stopPropagation();
        if (event.key === 'Escape') { event.preventDefault(); tryClose(); return; }
        if (event.key !== 'Tab') return;
        const items = [...event.currentTarget.querySelectorAll('button:not(:disabled), input')];
        if (items.length === 0) { event.preventDefault(); return; }
        const firstItem = items[0]; const last = items.at(-1);
        if (event.shiftKey && document.activeElement === firstItem) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); firstItem.focus(); }
      }}>
      <h2 id={titleId}>Edit entry</h2>
      <p className="dialog-sub">{goal.name} · {fullDate(date)}</p>
      <form noValidate onSubmit={save}>
        {time ? <fieldset className="time-boxes"><legend>New value</legend>
          <label>Hours<input ref={first} {...invalid} type="number" min="0" step="1" inputMode="numeric" value={hours} onChange={change(setHours)} /></label>
          <label>Minutes<input {...invalid} type="number" min="0" max="59" step="1" inputMode="numeric" value={minutes} onChange={change(setMinutes)} /></label>
        </fieldset>
          : <label>New value ({goal.unit})<input ref={first} {...invalid} type="number" step="any" inputMode="decimal" value={other} onChange={change(setOther)} /></label>}
        {message ? <p id={errorId} role="alert" className="error">{message}</p> : null}
        <div className="ask-actions">
          <button type="submit" disabled={busy}>Save</button>
          <button type="button" disabled={busy} onClick={tryClose}>Cancel</button>
        </div>
      </form>
      <div className="dialog-foot"><button type="button" className="danger" disabled={busy} onClick={() => setStep('delete')}>Delete entry</button></div>
    </div>
    {step === 'delete' ? <Question title="Delete this entry?" safe="Keep entry" danger="Delete entry" busy={busy} onSafe={() => setStep(null)} onDanger={remove}
      text={`${amountText(entry.value, goal)} on ${fullDate(date)} will be removed from ${goal.name}. The day total, the colour and the streak are worked out again.`} /> : null}
    {step === 'discard' ? <Question title={`Discard the edit to ${amountText(value, goal)}?`} safe="Keep editing" danger="Discard" onSafe={() => setStep(null)} onDanger={onClose} /> : null}
  </div>;
}

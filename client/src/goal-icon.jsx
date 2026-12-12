// v3.2 goal icon component (Issue #260, AC-07.15): an inline SVG (Lucide shapes, ISC) or the first letter; hidden from screen readers.
import React from 'react';
import { ICONS, iconFor } from './goal-icon.js';

export function GoalIcon({ name, className }) {
  const { icon, letter } = iconFor(name);
  return <span className={className ? `goal-icon ${className}` : 'goal-icon'} aria-hidden="true">
    {icon ? <svg data-icon={icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" focusable="false">
      {ICONS[icon].map(d => <path key={d} d={d} />)}
    </svg> : letter}
  </span>;
}

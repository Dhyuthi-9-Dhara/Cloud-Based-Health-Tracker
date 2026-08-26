import React from 'react';
import { Calendar as CalendarIcon } from 'lucide-react';

export default function Header({ title }) {
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <header className="navbar">
      <div>
        <h2 className="navbar-title">{title}</h2>
      </div>

      <div className="navbar-actions">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-muted)', background: 'var(--bg-main)', padding: '8px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <CalendarIcon size={14} />
          <span>{currentDate}</span>
        </div>
      </div>
    </header>
  );
}

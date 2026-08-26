import React from 'react';

export default function VitalCard({ title, value, unit, icon: Icon, type = 'default', date }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon-wrapper ${type}`}>
        {Icon && <Icon size={22} />}
      </div>
      <div className="stat-info">
        <span className="stat-label">{title}</span>
        <span className="stat-value">
          {value !== undefined && value !== null ? value : '—'}{' '}
          {value !== undefined && value !== null && unit && (
            <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-muted)' }}>{unit}</span>
          )}
        </span>
        {date && (
          <span style={{ fontSize: '11px', color: 'var(--text-light)', marginTop: '4px' }}>
            Logged: {new Date(date).toLocaleDateString()}
          </span>
        )}
      </div>
    </div>
  );
}

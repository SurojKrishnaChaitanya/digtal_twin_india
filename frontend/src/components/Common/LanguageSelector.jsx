import React from 'react';

export default function LanguageSelector({ language, onLanguageChange }) {
  return (
    <div style={{ background: '#0b1329', padding: '16px', borderRadius: '8px', border: '1px solid #1e293b', display: 'flex', alignItems: 'center', gap: '12px' }}>
      <label style={{ color: '#94a3b8', fontSize: '11px', fontWeight: 'bold', letterSpacing: '1px', textTransform: 'uppercase' }}>
        LANG:
      </label>
      <select
        value={language}
        onChange={(e) => onLanguageChange(e.target.value)}
        style={{
          flexGrow: 1,
          background: '#0f172a',
          color: '#f8fafc',
          border: '1px solid #1e293b',
          borderRadius: '4px',
          padding: '6px 10px',
          fontSize: '12px',
          outline: 'none',
          cursor: 'pointer'
        }}
      >
        <option value="en">English</option>
        <option value="hi">Hindi (हिंदी)</option>
        <option value="mp-local">Bundeli / Malvi</option>
      </select>
    </div>
  );
}
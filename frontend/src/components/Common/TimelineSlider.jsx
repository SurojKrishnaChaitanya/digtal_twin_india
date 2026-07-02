import React from 'react';

export default function TimelineSlider({ selectedMonthIdx, onMonthChange, monthMetadata }) {
  return (
    <div style={{ background: 'rgba(11, 19, 41, 0.9)', backdropFilter: 'blur(8px)', padding: '16px', borderRadius: '12px', border: '1px solid #1e293b' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', alignItems: 'center' }}>
        <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Temporal Horizon Controller
        </span>
        <span style={{ fontSize: '13px', color: '#00b4d8', fontWeight: '800', textTransform: 'uppercase' }}>
          {monthMetadata[selectedMonthIdx].label}
        </span>
      </div>
      
      <input 
        type="range" 
        min="0" 
        max={monthMetadata.length - 1} 
        step="1" 
        value={selectedMonthIdx} 
        onChange={(e) => onMonthChange(parseInt(e.target.value, 10))}
        style={{ width: '100%', accentColor: '#00b4d8', cursor: 'pointer', margin: '4px 0' }}
      />
      
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#475569', marginTop: '4px', fontFamily: 'monospace', fontWeight: 'bold' }}>
        {monthMetadata.map((m) => (
          <span key={m.value} style={{ color: selectedMonthIdx === m.value ? '#00b4d8' : '#475569' }}>
            {m.label.split(' ')[0].toUpperCase()}
          </span>
        ))}
      </div>
    </div>
  );
}
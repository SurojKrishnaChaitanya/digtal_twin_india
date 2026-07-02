import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function DailyChart({ data, selectedDay, onDayClick, metric }) {
  if (!data || data.length === 0) {
    return (
      <div style={{ height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', background: 'rgba(11, 19, 41, 0.9)', backdropFilter: 'blur(8px)', borderRadius: '12px', border: '1px solid #1e293b' }}>
        Select active tracking node to populate monthly trends.
      </div>
    );
  }

  const formatXAxis = (dateString) => {
    if (!dateString) return '';
    const [, month, day] = dateString.split('-');
    const monthNames = { '06': 'Jun', '07': 'Jul', '08': 'Aug', '09': 'Sep' };
    return `${monthNames[month] || ''} ${parseInt(day, 10)}`;
  };

  return (
    <div style={{ background: 'rgba(11, 19, 41, 0.9)', backdropFilter: 'blur(8px)', padding: '16px', borderRadius: '12px', border: '1px solid #1e293b' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <h5 style={{ color: '#94a3b8', fontSize: '11px', letterSpacing: '1px', textTransform: 'uppercase', margin: 0 }}>
          Macro Monthly Timeline ({metric})
        </h5>
        {selectedDay && (
          <span style={{ fontSize: '10px', color: '#00b4d8', background: 'rgba(0, 180, 216, 0.15)', padding: '2px 6px', borderRadius: '4px', fontFamily: 'monospace', fontWeight: 'bold' }}>
            Selected: {formatXAxis(selectedDay)}
          </span>
        )}
      </div>

      <ResponsiveContainer width="100%" height={150}>
        <LineChart 
          data={data} 
          margin={{ top: 5, right: 5, left: -25, bottom: 5 }}
          onClick={(nextState) => {
            if (nextState && nextState.activeTooltipIndex !== undefined && data[nextState.activeTooltipIndex]) {
              onDayClick(data[nextState.activeTooltipIndex].date);
            }
          }}
          style={{ cursor: 'pointer' }}
        >
          <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tickFormatter={formatXAxis} stroke="#475569" style={{ fontSize: '10px' }} dy={10} />
          <YAxis stroke="#475569" style={{ fontSize: '10px' }} />
          <Tooltip 
            contentStyle={{ background: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
            labelFormatter={(label) => `Date: ${formatXAxis(label)}`}
            cursor={{ stroke: '#1e293b', strokeWidth: 1 }}
          />
          <Line 
            type="monotone" 
            dataKey="avgValue" 
            stroke="#00b4d8" 
            strokeWidth={2.5} 
            dot={{ r: 1.5, fill: '#014f73', stroke: '#00b4d8' }}
            activeDot={{ r: 5, fill: '#f8fafc', stroke: '#00b4d8', strokeWidth: 2 }} 
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
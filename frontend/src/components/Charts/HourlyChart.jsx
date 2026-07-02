import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

// Repurposed: the source data is daily (the hourly reanalysis file was unusable), so instead of a
// fake diurnal cycle this panel shows the trained model's 7-day forecast issued from the selected day.
export default function HourlyChart({ data, selectedDay, metric }) {
  const formatSubtitleDate = (str) => {
    if (!str) return 'selected day';
    const [, m, d] = str.split('-');
    const names = { '06': 'Jun', '07': 'Jul', '08': 'Aug', '09': 'Sep' };
    return `${names[m] || ''} ${parseInt(d, 10)}`;
  };

  const forecastable = metric === 'MaxTemp' || metric === 'MinTemp' || metric === 'Rainfall';

  if (!forecastable) {
    return (
      <div style={{ minHeight: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: '#64748b', background: '#0b1329', borderRadius: '8px', border: '1px solid #1e293b', padding: '16px', fontSize: '12px' }}>
        7-day forecast is available for Max Temp, Min Temp, and Rainfall.<br />
        Wind (850 hPa) is shown as observed data only.
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', background: '#0b1329', borderRadius: '8px', border: '1px solid #1e293b' }}>
        Select a day on the timeline to issue a forecast.
      </div>
    );
  }

  return (
    <div style={{ background: '#0b1329', padding: '16px', borderRadius: '8px', border: '1px solid #1e293b' }}>
      <h5 style={{ color: '#94a3b8', fontSize: '11px', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '4px', marginTop: 0 }}>
        7-Day Model Forecast &mdash; issued from <span style={{ color: '#00b4d8' }}>{formatSubtitleDate(selectedDay)}</span>
      </h5>
      <div style={{ color: '#475569', fontSize: '10px', marginBottom: '12px' }}>
        LightGBM forecaster &middot; lead times +1 to +7 days
      </div>
      <ResponsiveContainer width="100%" height={160}>
        <LineChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
          <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="time" stroke="#475569" style={{ fontSize: '10px' }} dy={10} />
          <YAxis stroke="#475569" style={{ fontSize: '10px' }} />
          <Tooltip contentStyle={{ background: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#f43f5e"
            strokeWidth={2}
            strokeDasharray="4 4"
            dot={{ r: 3, fill: '#fff', stroke: '#f43f5e', strokeWidth: 1.5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

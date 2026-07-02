import React from 'react';

export default function MetricLayer({ currentMetric, onMetricChange, aggregateValue }) {
  const metrics = [
    { id: 'MaxTemp', label: 'Max Temp', unit: '°C' },
    { id: 'MinTemp', label: 'Min Temp', unit: '°C' },
    { id: 'Rainfall', label: 'Rainfall', unit: ' mm' },
    { id: 'Wind850', label: 'Wind (850 hPa)', unit: ' m/s' }
  ];

  const activeMetricObj = metrics.find(m => m.id === currentMetric) || metrics[0];

  return (
    <div style={{ background: '#0b1329', padding: '20px', borderRadius: '8px', border: '1px solid #1e293b' }}>
      {/* Dynamic Aggregate Readout */}
      <div style={{ marginBottom: '24px' }}>
        <h5 style={{ color: '#94a3b8', fontSize: '11px', letterSpacing: '1px', textTransform: 'uppercase', margin: '0 0 8px 0' }}>
          Regional Monthly Aggregates
        </h5>
        <div style={{ color: '#64748b', fontSize: '11px', textTransform: 'uppercase', marginBottom: '4px' }}>
          Avg {activeMetricObj.label}
        </div>
        <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#00b4d8' }}>
          {aggregateValue !== null && aggregateValue !== undefined 
            ? `${aggregateValue.toFixed(1)}${activeMetricObj.unit}`
            : `-- ${activeMetricObj.unit}`
          }
        </div>
      </div>

      <hr style={{ borderColor: '#1e293b', borderStyle: 'solid', borderWidth: '1px', margin: '0 0 20px 0' }} />

      {/* Selector Grid Buttons */}
      <h5 style={{ color: '#94a3b8', fontSize: '11px', letterSpacing: '1px', textTransform: 'uppercase', margin: '0 0 12px 0' }}>
        Climate Metric Layer Selector
      </h5>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
        {metrics.map((metric) => {
          const isActive = currentMetric === metric.id;
          return (
            <button
              key={metric.id}
              onClick={() => onMetricChange(metric.id)}
              style={{
                padding: '10px 6px',
                background: isActive ? '#00b4d8' : '#0f172a',
                color: isActive ? '#0b1329' : '#94a3b8',
                border: '1px solid #1e293b',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: isActive ? '700' : '500',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.2s ease'
              }}
            >
              {metric.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
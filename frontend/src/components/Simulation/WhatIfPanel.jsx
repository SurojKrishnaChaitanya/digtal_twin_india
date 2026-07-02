import React, { useState, useEffect } from 'react';
import { API_BASE } from '../../config.js';

export default function WhatIfPanel({ simConfig, setSimConfig, onRunSimulation, disabled }) {
  const [activeOverlay, setActiveOverlay] = useState(null);
  const [aiTemplates, setAiTemplates] = useState([]);

  // Fetch proposals dynamically from the server endpoint on mount
  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/climate/templates`);
        const result = await response.json();
        if (result.success) {
          setAiTemplates(result.templates);
        }
      } catch (err) {
        console.error("Failed to load AI suggestions from server:", err);
      }
    };
    loadTemplates();
  }, []);

  return (
    <div style={{ background: '#0b1329', padding: '20px', borderRadius: '8px', border: '1px solid #1e293b', position: 'relative' }}>
      <h4 style={{ color: '#94a3b8', fontSize: '12px', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '16px', marginTop: 0 }}>
        What-If Simulation Engine
      </h4>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
        
        {/* ROW 1: Sliders Trigger */}
        <button 
          onClick={() => setActiveOverlay('sliders')}
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '16px', background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#f8fafc', cursor: 'pointer', textAlign: 'left' }}
        >
          <span style={{ fontSize: '13px', fontWeight: '600' }}>1. Modify Climate Sliders</span>
          <span style={{ fontSize: '11px', color: '#00b4d8', fontFamily: 'monospace' }}>
            Δ T: {simConfig.tempSlider}°C | Δ R: {simConfig.rainfallSlider}%
          </span>
        </button>

        {/* ROW 2: Custom Text Query Trigger */}
        <button 
          onClick={() => setActiveOverlay('custom')}
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '16px', background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#f8fafc', cursor: 'pointer', textAlign: 'left' }}
        >
          <span style={{ fontSize: '13px', fontWeight: '600' }}>2. Input Custom Scenario</span>
          <span style={{ fontSize: '11px', color: '#64748b', maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {simConfig.customQuery ? simConfig.customQuery : 'Empty prompt'}
          </span>
        </button>

        {/* ROW 3: AI Proposals Trigger */}
        <button 
          onClick={() => setActiveOverlay('proposals')}
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '16px', background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#f8fafc', cursor: 'pointer', textAlign: 'left' }}
        >
          <span style={{ fontSize: '13px', fontWeight: '600' }}>3. Review Model Proposals</span>
          <span style={{ fontSize: '11px', background: 'rgba(0, 180, 216, 0.15)', color: '#00b4d8', padding: '4px 8px', borderRadius: '4px', fontWeight: 'bold' }}>
            AI suggestions
          </span>
        </button>
      </div>

      {/* EXECUTION BUTTON */}
      <button
        disabled={disabled}
        onClick={onRunSimulation}
        style={{
          width: '100%', padding: '14px',
          background: disabled ? '#1e293b' : 'linear-gradient(90deg, #00b4d8 0%, #2563eb 100%)',
          color: disabled ? '#64748b' : '#ffffff',
          border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '700',
          textTransform: 'uppercase', letterSpacing: '0.5px',
          cursor: disabled ? 'not-allowed' : 'pointer'
        }}
      >
        Run Scenario Projection
      </button>

      {/* Sliders Popup */}
      {activeOverlay === 'sliders' && (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: '#0b1329', border: '1px solid #00b4d8', borderRadius: '8px', padding: '20px', zIndex: 10, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h5 style={{ color: '#00b4d8', margin: 0, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Modify Climate Sliders</h5>
            <span onClick={() => setActiveOverlay(null)} style={{ color: '#64748b', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}>DONE ×</span>
          </div>
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '11px', marginBottom: '6px' }}>
              <span>THERMAL DELTA MODIFIER</span>
              <span style={{ color: '#00b4d8', fontWeight: 'bold' }}>{simConfig.tempSlider > 0 ? `+${simConfig.tempSlider}` : simConfig.tempSlider} °C</span>
            </div>
            <input type="range" min="-5" max="5" step="0.5" value={simConfig.tempSlider} onChange={(e) => setSimConfig({ ...simConfig, tempSlider: parseFloat(e.target.value) })} style={{ width: '100%', accentColor: '#00b4d8' }} />
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '11px', marginBottom: '6px' }}>
              <span>PRECIPITATION VARIANCE</span>
              <span style={{ color: '#2563eb', fontWeight: 'bold' }}>{simConfig.rainfallSlider > 0 ? `+${simConfig.rainfallSlider}` : simConfig.rainfallSlider} %</span>
            </div>
            <input type="range" min="-50" max="50" step="5" value={simConfig.rainfallSlider} onChange={(e) => setSimConfig({ ...simConfig, rainfallSlider: parseInt(e.target.value, 10) })} style={{ width: '100%', accentColor: '#2563eb' }} />
          </div>
        </div>
      )}

      {/* Custom Text Prompt View */}
      {activeOverlay === 'custom' && (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: '#0b1329', border: '1px solid #00b4d8', borderRadius: '8px', padding: '20px', zIndex: 10, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h5 style={{ color: '#00b4d8', margin: 0, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Input Custom Scenario</h5>
            <span onClick={() => setActiveOverlay(null)} style={{ color: '#64748b', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}>DONE ×</span>
          </div>
          <p style={{ color: '#64748b', fontSize: '10px', marginTop: 0, marginBottom: '12px' }}>ENTER FREE-TEXT PROMPTS TO PASS WEIGHTS DIRECTLY INTO THE SCENARIO PROCESSOR MATRIX:</p>
          <textarea
            value={simConfig.customQuery}
            onChange={(e) => setSimConfig({ ...simConfig, customQuery: e.target.value })}
            placeholder="e.g., Analyze rapid urban expansion and deforestation impacts near the regional core grid..."
            style={{ width: '100%', flexGrow: 1, background: '#0f172a', border: '1px solid #1e293b', borderRadius: '6px', color: '#f8fafc', padding: '12px', fontSize: '12px', resize: 'none', fontFamily: 'inherit' }}
          />
        </div>
      )}

      {/* Server-Driven AI Suggestions View */}
      {activeOverlay === 'proposals' && (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: '#0b1329', border: '1px solid #00b4d8', borderRadius: '8px', padding: '20px', zIndex: 10, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h5 style={{ color: '#00b4d8', margin: 0, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Review Model Proposals</h5>
            <span onClick={() => setActiveOverlay(null)} style={{ color: '#64748b', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}>DONE ×</span>
          </div>
          <p style={{ color: '#64748b', fontSize: '10px', marginTop: 0, marginBottom: '12px' }}>CLICK ANY EXPERT AI SCENARIO TEMPLATE BELOW TO LOAD IT INTO YOUR CONFIGURATION PROMPT SPACE:</p>
          <div style={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', paddingRight: '4px' }}>
            {aiTemplates.length === 0 ? (
              <div style={{ color: '#64748b', fontSize: '11px', textAlign: 'center', padding: '20px' }}>Loading templates...</div>
            ) : (
              aiTemplates.map((template, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setSimConfig({ ...simConfig, customQuery: template });
                    setActiveOverlay(null);
                  }}
                  style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '6px', padding: '12px', fontSize: '11px', color: '#94a3b8', cursor: 'pointer', transition: 'border-color 0.2s' }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = '#00b4d8'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = '#1e293b'}
                >
                  💡 {template}
                </div>
              ))
            )}
          </div>
        </div>
      )}

    </div>
  );
}
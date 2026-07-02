import React from 'react';

export default function ScopeAlertModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
      backgroundColor: 'rgba(2, 6, 23, 0.85)', backdropFilter: 'blur(8px)',
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      zIndex: 9999, padding: '20px'
    }}>
      <div style={{
        maxWidth: '520px', width: '100%', background: '#0b1329',
        border: '1px solid #1e293b', borderRadius: '12px', padding: '32px',
        textAlign: 'center', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)'
      }}>
        <div style={{
          width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(0, 180, 216, 0.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px auto'
        }}>
          <span style={{ color: '#00b4d8', fontSize: '24px', fontWeight: 'bold', fontFamily: 'serif' }}>i</span>
        </div>
        
        <h3 style={{ color: '#f8fafc', fontSize: '20px', fontWeight: '700', letterSpacing: '0.5px', textTransform: 'uppercase', margin: '0 0 12px 0' }}>
          Prototype Scope Alert
        </h3>
        
        <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: '1.6', marginBottom: '28px', padding: '0 10px' }}>
          The current Operational Digital Twin Framework tracks metrics across the entire country of India at a macro level. This high-resolution historical modeling matrix is focused on the <span style={{ color: '#00b4d8', fontWeight: '600' }}>Madhya Pradesh Pilot Zone</span>.
        </p>

        <button 
          onClick={onClose}
          style={{
            width: '100%', padding: '14px', background: 'linear-gradient(90deg, #00b4d8 0%, #2563eb 100%)',
            color: '#ffffff', border: 'none', borderRadius: '6px', fontSize: '13px', fontWeight: '600',
            textTransform: 'uppercase', letterSpacing: '0.5px', cursor: 'pointer', transition: 'opacity 0.2s'
          }}
          onMouseEnter={(e) => e.target.style.opacity = '0.9'}
          onMouseLeave={(e) => e.target.style.opacity = '1'}
        >
          Enter Madhya Pradesh Pilot Zone
        </button>
      </div>
    </div>
  );
}
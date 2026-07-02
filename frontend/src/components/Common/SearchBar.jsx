import React, { useState } from 'react';
import { isInsideMP, snapToGridId } from '../../utils/gridHelpers.js';

export default function SearchBar({ onSearchLocation }) {
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);

    if (isNaN(latitude) || isNaN(longitude)) {
      setFeedback('⚠️ Please enter numeric inputs.');
      return;
    }

    // Verify coordinates fall inside Madhya Pradesh boundaries
    if (!isInsideMP(latitude, longitude)) {
      setFeedback('❌ Point outside MP pilot boundaries (21°N-27°N, 74°E-83.1°E).');
      return;
    }

    setFeedback('');
    const gridId = snapToGridId(latitude, longitude);
    onSearchLocation([latitude, longitude], gridId);
  };

  return (
    <div style={{ background: '#0b1329', padding: '16px', borderRadius: '8px', border: '1px solid #1e293b' }}>
      <h5 style={{ color: '#94a3b8', fontSize: '11px', letterSpacing: '1px', textTransform: 'uppercase', margin: '0 0 12px 0' }}>
        Geospatial Target Input Focus
      </h5>
      
      <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <input
          type="number"
          step="0.0001"
          placeholder="Latitude (e.g. 23.25)"
          value={lat}
          onChange={(e) => setLat(e.target.value)}
          style={{ flex: 1, minWidth: '110px', background: '#0f172a', border: '1px solid #1e293b', borderRadius: '4px', padding: '8px', color: '#f8fafc', fontSize: '12px' }}
        />
        <input
          type="number"
          step="0.0001"
          placeholder="Longitude (e.g. 77.41)"
          value={lng}
          onChange={(e) => setLng(e.target.value)}
          style={{ flex: 1, minWidth: '110px', background: '#0f172a', border: '1px solid #1e293b', borderRadius: '4px', padding: '8px', color: '#f8fafc', fontSize: '12px' }}
        />
        <button
          type="submit"
          style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', padding: '8px 14px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
        >
          Locate
        </button>
      </form>

      {feedback && (
        <div style={{ fontSize: '11px', marginTop: '8px', color: feedback.includes('❌') || feedback.includes('⚠️') ? '#f43f5e' : '#10b981' }}>
          {feedback}
        </div>
      )}
    </div>
  );
}
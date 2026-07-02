import React from 'react';
import { MapContainer, TileLayer, Rectangle, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

export default function ClimateMap({ selectedGrid, onSelectGrid, targetCoords, currentMetric }) {
  // Center map on the geographic heart of Madhya Pradesh
  const defaultPosition = [23.5, 78.5]; 

  const step = 0.25; 
  const grids = [];

  // Macro geospatial boundaries of Madhya Pradesh
  const minLat = 21.0;
  const maxLat = 27.0;
  const minLng = 74.0;
  const maxLng = 83.0;

  // Dynamically generate flush grid nodes across the whole state boundary box
  for (let lat = minLat; lat <= maxLat; lat += step) {
    for (let lng = minLng; lng <= maxLng; lng += step) {
      grids.push({
        id: `${lat.toFixed(2)}_${lng.toFixed(2)}`,
        bounds: [
          [lat - step / 2, lng - step / 2],
          [lat + step / 2, lng + step / 2]
        ],
        center: [lat, lng]
      });
    }
  }

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'absolute', top: 0, left: 0, zIndex: 1 }}>
      <MapContainer 
        center={defaultPosition} 
        zoom={7} // Pulled back slightly so the full width of MP fits cleanly
        zoomControl={false}
        style={{ width: '100%', height: '100%', background: '#020617' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {grids.map((grid) => {
          const isSelected = selectedGrid === grid.id;
          
          return (
            <Rectangle
              key={grid.id}
              bounds={grid.bounds}
              pathOptions={{
                fillColor: isSelected ? '#00b4d8' : '#0f172a',
                fillOpacity: isSelected ? 0.45 : 0.08,
                color: isSelected ? '#00b4d8' : '#1e293b', 
                weight: isSelected ? 2.5 : 0.5
              }}
              eventHandlers={{
                click: () => onSelectGrid(grid.id),
                mouseover: (e) => {
                  if (!isSelected) e.target.setStyle({ fillOpacity: 0.25, fillColor: '#00b4d8' });
                },
                mouseout: (e) => {
                  if (!isSelected) e.target.setStyle({ fillOpacity: 0.08, fillColor: '#0f172a' });
                }
              }}
            >
              <Popup>
                <div style={{ color: '#0f172a', fontSize: '11px', fontFamily: 'monospace' }}>
                  <strong>0.25° Weather Grid Cell</strong><br />
                  Cell ID: {grid.id}<br />
                  Lat: {grid.center[0].toFixed(2)}°N | Lng: {grid.center[1].toFixed(2)}°E
                </div>
              </Popup>
            </Rectangle>
          );
        })}

        {targetCoords && (
          <Marker position={targetCoords}>
            <Popup>
              <div style={{ color: '#0f172a', fontSize: '12px' }}>
                Reticle Focus Coords:<br />
                {targetCoords[0].toFixed(4)}°N, {targetCoords[1].toFixed(4)}°E
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
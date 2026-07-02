import React, { useMemo } from 'react';
import { Polygon } from 'react-leaflet';
import { generateMPGridCells } from '../../utils/gridHelpers.js';

export default function GridOverlay({ selectedGrid, onSelectGrid }) {
  // Memoize grid geometry generation so it doesn't recalculate on every slider click
  const gridCells = useMemo(() => generateMPGridCells(), []);

  return (
    <>
      {gridCells.map((cell) => {
        const isSelected = selectedGrid === cell.id;

        return (
          <Polygon
            key={cell.id}
            positions={cell.bounds}
            eventHandlers={{
              click: () => {
                onSelectGrid(cell.id);
              }
            }}
            pathOptions={{
              color: isSelected ? '#dc2626' : '#2563eb', // Red if selected, blue baseline
              weight: isSelected ? 2.5 : 0.4,
              fillColor: isSelected ? '#ef4444' : 'transparent',
              fillOpacity: isSelected ? 0.3 : 0.0,
              className: 'mp-grid-cell'
            }}
          />
        );
      })}
    </>
  );
}
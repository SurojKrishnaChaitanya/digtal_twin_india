/**
 * Approximates if a given coordinate falls inside Madhya Pradesh boundaries
 */
export function isInsideMP(lat, lng) {
  return lat >= 21.0 && lat <= 27.0 && lng >= 74.0 && lng <= 83.1;
}

/**
 * Snaps any raw float latitude/longitude to the bottom-left anchor of its 0.25 grid cell.
 * @returns {string} ID string in format "lat_lng"
 */
export function snapToGridId(lat, lng) {
  const gridLat = Math.floor(lat * 4) / 4;
  const gridLng = Math.floor(lng * 4) / 4;
  return `${gridLat.toFixed(2)}_${gridLng.toFixed(2)}`;
}

/**
 * Generates all valid 0.25x0.25 grid cells overlapping MP for rendering bounding layers.
 */
export function generateMPGridCells() {
  const cells = [];
  // Approximate bounding increments covering the state polygon space
  for (let lat = 21.0; lat <= 26.75; lat += 0.25) {
    for (let lng = 74.0; lng <= 82.75; lng += 0.25) {
      const id = `${lat.toFixed(2)}_${lng.toFixed(2)}`;
      
      // Calculate 4 corners of the polygon cell box
      const bounds = [
        [lat, lng],
        [lat + 0.25, lng],
        [lat + 0.25, lng + 0.25],
        [lat, lng + 0.25]
      ];

      // Center point for map panning references
      const center = [lat + 0.125, lng + 0.125];

      cells.push({ id, bounds, center });
    }
  }
  return cells;
}
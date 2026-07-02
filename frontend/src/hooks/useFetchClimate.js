import { useState } from 'react';
import { API_BASE } from '../config.js';

export const useFetchClimate = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchGridMetrics = async (gridId, metric, simulationConfig = null) => {
    if (!gridId) return null;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/api/climate/climate-data`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gridId,
          metric,
          simulationConfig // passed only when running what-if scenarios
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const result = await response.json();
      return result;
    } catch (err) {
      console.error("Failed to fetch climate metrics:", err);
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { fetchGridMetrics, loading, error };
};
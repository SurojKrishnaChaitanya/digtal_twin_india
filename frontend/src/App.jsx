import React, { useState, useEffect, useMemo } from 'react';
import ClimateMap from './components/Map/ClimateMap.jsx';
import DailyChart from './components/Charts/DailyChart.jsx';
import HourlyChart from './components/Charts/HourlyChart.jsx';
import ScopeAlertModal from './components/Common/ScopeAlertModal.jsx';
import WhatIfPanel from './components/Simulation/WhatIfPanel.jsx';
import MetricLayer from './components/Simulation/MetricLayer.jsx';
import LanguageSelector from './components/Common/LanguageSelector.jsx';
import SearchBar from './components/Common/SearchBar.jsx';
import TimelineSlider from './components/Common/TimelineSlider.jsx';

import { useFetchClimate } from './hooks/useFetchClimate.js';

export default function App() {
  const [showScopeAlert, setShowScopeAlert] = useState(true);
  const [selectedGrid, setSelectedGrid] = useState('23.25_77.25'); 
  const [targetCoords, setTargetCoords] = useState([23.2599, 77.4126]); 
  const [currentMetric, setCurrentMetric] = useState('MaxTemp');
  const [language, setLanguage] = useState('en');
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(0);

  const [simConfig, setSimConfig] = useState({
    tempSlider: 0,
    rainfallSlider: 0,
    customQuery: ''
  });

  const [allTimelineRecords, setAllTimelineRecords] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);
  const [hourlyData, setHourlyData] = useState([]);

  const { fetchGridMetrics, loading } = useFetchClimate();

  const monthMetadata = [
    { value: 0, label: 'June 2020', code: '06' },
    { value: 1, label: 'July 2020', code: '07' },
    { value: 2, label: 'August 2020', code: '08' },
    { value: 3, label: 'September 2020', code: '09' }
  ];

  const activeMonthRecords = useMemo(() => {
    const targetCode = monthMetadata[selectedMonthIdx].code;
    return allTimelineRecords.filter(r => r.monthLabel === targetCode);
  }, [allTimelineRecords, selectedMonthIdx]);

  const dynamicMonthlyAggregate = useMemo(() => {
    if (!activeMonthRecords.length) return null;
    const values = activeMonthRecords.map(r => r.avgValue);
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    return { mean };
  }, [activeMonthRecords]);

  const syncDashboardData = async (configOverride = null) => {
    const response = await fetchGridMetrics(selectedGrid, currentMetric, configOverride);
    if (response && response.success) {
      setAllTimelineRecords(response.data);
      const targetCode = monthMetadata[selectedMonthIdx].code;
      const initialMonthDay = response.data.find(r => r.monthLabel === targetCode);
      
      if (initialMonthDay) {
        setSelectedDay(initialMonthDay.date);
        setHourlyData(initialMonthDay.hourly);
      }
    }
  };

  useEffect(() => {
    syncDashboardData(null);
  }, [selectedGrid, currentMetric]);

  useEffect(() => {
    if (activeMonthRecords.length) {
      const firstDayStr = activeMonthRecords[0].date;
      setSelectedDay(firstDayStr);
      setHourlyData(activeMonthRecords[0].hourly);
    }
  }, [selectedMonthIdx, allTimelineRecords]);

  const handleDaySelection = (dateStr) => {
    setSelectedDay(dateStr);
    const selectedRecord = activeMonthRecords.find(r => r.date === dateStr);
    if (selectedRecord) {
      setHourlyData(selectedRecord.hourly);
    }
  };

  const handleGeospatialFocus = (coords, calculatedGridId) => {
    setTargetCoords(coords);
    setSelectedGrid(calculatedGridId);
  };

  const executeSimulationProjection = () => {
    syncDashboardData(simConfig);
  };

  const dismissAlertAndPan = () => {
    setShowScopeAlert(false);
    setTargetCoords([23.47, 77.95]); 
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh', height: '100vh', backgroundColor: '#020617', color: '#f8fafc', fontFamily: 'system-ui, sans-serif', overflow: 'hidden', boxSizing: 'border-box' }}>
      
      {/* IMMERSIVE BACKDROP MAP */}
      <ClimateMap 
        selectedGrid={selectedGrid}
        onSelectGrid={setSelectedGrid}
        targetCoords={targetCoords}
        currentMetric={currentMetric}
      />

      <ScopeAlertModal isOpen={showScopeAlert} onClose={dismissAlertAndPan} />

      {/* OVERLAY HUD CONTROLS PANELS */}
      <div style={{ position: 'relative', zIndex: 10, padding: '24px', boxSizing: 'border-box', display: 'grid', gridTemplateColumns: '320px 1fr 420px', gap: '24px', height: '100vh', pointerEvents: 'none' }}>
        
        {/* LEFT COLUMN METRICS CONTROLS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', pointerEvents: 'auto' }}>
          <div style={{ background: 'rgba(11, 19, 41, 0.85)', backdropFilter: 'blur(8px)', borderRadius: '12px', border: '1px solid #1e293b', padding: '4px' }}>
            <LanguageSelector language={language} onLanguageChange={setLanguage} />
          </div>
          <MetricLayer 
            currentMetric={currentMetric} 
            onMetricChange={setCurrentMetric} 
            aggregateValue={dynamicMonthlyAggregate ? dynamicMonthlyAggregate.mean : null}
          />
          <SearchBar onSearchLocation={handleGeospatialFocus} />
        </div>

        {/* MIDDLE COLUMN - TOPS AND BOTTOM PINS */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
          {/* Top Header Bar */}
          <div style={{ background: 'rgba(11, 19, 41, 0.85)', backdropFilter: 'blur(10px)', border: '1px solid #1e293b', padding: '16px 20px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'auto' }}>
            <h2 style={{ margin: 0, fontSize: '14px', fontWeight: '800', letterSpacing: '0.7px', textTransform: 'uppercase', color: '#f8fafc' }}>
              Climate Digital Twin Framework-India
            </h2>
            {loading && <span style={{ color: '#00b4d8', fontSize: '11px', fontWeight: 'bold' }}>🔄 SYNCING...</span>}
          </div>

          {/* Timeline Slider - Anchored back at the bottom of the visible screen */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', pointerEvents: 'auto' }}>
            <TimelineSlider 
              selectedMonthIdx={selectedMonthIdx}
              onMonthChange={setSelectedMonthIdx}
              monthMetadata={monthMetadata}
            />
            <div style={{ background: 'rgba(11, 19, 41, 0.9)', backdropFilter: 'blur(8px)', border: '1px solid #1e293b', padding: '12px 16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 'bold' }}>Active Target Cell Matrix Node:</span>
              <span style={{ fontSize: '12px', fontFamily: 'monospace', color: '#00b4d8', fontWeight: 'bold' }}>GRID_ID: {selectedGrid}</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN - SCROLLABLE CHASSIS */}
        <div className="right-panel-scroll" style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '16px', 
          pointerEvents: 'auto', 
          maxHeight: 'calc(100vh - 48px)', 
          overflowY: 'auto',
          paddingRight: '6px'
        }}>
          <DailyChart 
            data={activeMonthRecords} 
            selectedDay={selectedDay} 
            onDayClick={handleDaySelection}
            metric={currentMetric}
          />
          
          <HourlyChart 
            data={hourlyData} 
            selectedDay={selectedDay}
            metric={currentMetric}
          />

          <WhatIfPanel 
            simConfig={simConfig}
            setSimConfig={setSimConfig}
            onRunSimulation={executeSimulationProjection}
            disabled={loading}
          />
        </div>

      </div>

      {/* Global CSS Styles for the layout scrollbar wrapper */}
      <style>{`
        .right-panel-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .right-panel-scroll::-webkit-scrollbar-track {
          background: rgba(15, 23, 42, 0.2);
          border-radius: 8px;
        }
        .right-panel-scroll::-webkit-scrollbar-thumb {
          background: #1e293b;
          border-radius: 8px;
        }
        .right-panel-scroll::-webkit-scrollbar-thumb:hover {
          background: #00b4d8;
        }
      `}</style>
    </div>
  );
}
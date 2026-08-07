'use client';

import React, { useEffect, useState } from 'react';
import { useGridState } from '../hooks/useGridState';

export default function Header() {
  const { metrics, autoMode, toggleAutoMode } = useGridState();
  const [timeStr, setTimeStr] = useState('00:00:00.000');

  // HMI dynamic clock loop (33ms ticks for sub-second precision)
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const hrs = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      const secs = String(now.getSeconds()).padStart(2, '0');
      const ms = String(now.getMilliseconds()).padStart(3, '0');
      setTimeStr(`${hrs}:${mins}:${secs}.${ms}`);
    }, 33);
    return () => clearInterval(interval);
  }, []);

  // Compute color based on imbalance severity
  const getImbalanceColor = (imb: number) => {
    if (imb > 25.0) return 'text-status-alarm';
    if (imb > 12.0) return 'text-status-warn';
    return 'text-status-ok';
  };

  const getNeutralColor = (iN: number) => {
    return iN > 20.0 ? 'text-status-alarm' : 'text-status-flow';
  };

  return (
    <header className="h-[48px] bg-bg-surface border border-border-thin flex items-center justify-between px-md flex-shrink-0">
      
      {/* Title Segment */}
      <div className="flex flex-col justify-center border-r border-border-thin pr-lg h-full min-w-[250px]">
        <h1 className="text-[15px] font-bold tracking-[0.5px] text-text-primary uppercase">
          Distributed Edge Intelligence
        </h1>
        <span className="text-[9px] text-text-muted font-semibold tracking-[1px]">
          SELF-HEALING LV DISTRIBUTION FEEDER
        </span>
      </div>

      {/* Feeder Identifier */}
      <div className="flex flex-col justify-center border-r border-border-thin pr-lg h-full">
        <span className="text-[9px] text-text-muted font-semibold uppercase">FEEDER ID</span>
        <span className="text-[15px] font-bold font-mono">LV-TR-04-F1</span>
      </div>

      {/* Total Active Feeder Load */}
      <div className="flex flex-col justify-center border-r border-border-thin pr-lg h-full">
        <span className="text-[9px] text-text-muted font-semibold uppercase">TOTAL LOAD</span>
        <span className="text-[15px] font-bold font-mono text-status-flow">
          {metrics.totalKw.toFixed(1)} kW
        </span>
      </div>

      {/* System Phase Imbalance */}
      <div className="flex flex-col justify-center border-r border-border-thin pr-lg h-full">
        <span className="text-[9px] text-text-muted font-semibold uppercase">IMBALANCE INDEX</span>
        <span className={`text-[15px] font-bold font-mono ${getImbalanceColor(metrics.imbalancePct)}`}>
          {metrics.imbalancePct.toFixed(1)}%
        </span>
      </div>

      {/* Return Neutral Current */}
      <div className="flex flex-col justify-center border-r border-border-thin pr-lg h-full">
        <span className="text-[9px] text-text-muted font-semibold uppercase">NEUTRAL CURRENT</span>
        <span className={`text-[15px] font-bold font-mono ${getNeutralColor(metrics.iN)}`}>
          {metrics.iN.toFixed(1)} A
        </span>
      </div>

      {/* Auto Balancing Mode */}
      <div className="flex flex-col justify-center border-r border-border-thin pr-lg h-full">
        <span className="text-[9px] text-text-muted font-semibold uppercase">AUTO-BALANCE</span>
        <span className={`text-[15px] font-bold font-mono ${autoMode ? 'text-status-ok' : 'text-status-warn'}`}>
          {autoMode ? 'ACTIVE' : 'BYPASS'}
        </span>
      </div>

      {/* High-Resolution System Clock */}
      <div className="flex flex-col justify-center text-right min-w-[120px] h-full">
        <span className="text-[9px] text-text-muted font-semibold uppercase">SYSTEM TIME</span>
        <span className="text-[15px] font-bold font-mono text-text-primary">
          {timeStr}
        </span>
      </div>

    </header>
  );
}

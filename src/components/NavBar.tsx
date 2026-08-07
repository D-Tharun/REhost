'use client';

import React, { useEffect, useState } from 'react';
import { useGridState } from '../hooks/useGridState';

export default function NavBar() {
  const { metrics, alarms } = useGridState();
  const [timeStr, setTimeStr] = useState('00:00:00');

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('en-GB', { hour12: false }));
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  const healthScore = Math.max(0, Math.min(100, Math.round(100 - metrics.imbalancePct)));
  const hasUnacked = alarms.some(a => !a.acknowledged && (a.level === 'CRIT' || a.level === 'WARN'));

  const getStrokeColor = () => {
    if (healthScore >= 80) return '#00E68A';
    if (healthScore >= 50) return '#FF9F1C';
    return '#FF4757';
  };

  const getStatusText = () => {
    if (healthScore >= 80) return 'All Systems Normal';
    if (healthScore >= 50) return 'Imbalance Detected';
    return 'Critical Imbalance';
  };

  const getStatusClasses = () => {
    if (healthScore >= 80) return 'bg-energy-green/10 text-energy-green border-energy-green/20';
    if (healthScore >= 50) return 'bg-warning-amber/10 text-warning-amber border-warning-amber/20';
    return 'bg-critical-red/10 text-critical-red border-critical-red/20';
  };

  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (healthScore / 100) * circumference;

  return (
    <nav className="h-[56px] bg-bg-card/80 backdrop-blur-xl border-b border-border-subtle flex items-center justify-between px-16 md:px-32 lg:px-40 flex-shrink-0">

      {/* Left: Brand */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00D4FF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
          </svg>
        </div>
        <div>
          <h1 className="text-[16px] font-bold tracking-tight text-text-primary leading-none">
            RE<span className="text-accent">host</span>
          </h1>
          <span className="text-[9px] text-text-tertiary font-medium tracking-[0.08em] uppercase">
            Edge Intelligence
          </span>
        </div>
      </div>

      {/* Center: Health + Status */}
      <div className="flex items-center gap-4">
        <div className="relative w-8 h-8 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="2.5" />
            <circle cx="18" cy="18" r={radius} fill="none" stroke={getStrokeColor()} strokeWidth="2.5"
              strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={dashOffset}
              className="transition-all duration-700 ease-out" />
          </svg>
          <span className="absolute text-[9px] font-bold" style={{ color: getStrokeColor() }}>
            {healthScore}
          </span>
        </div>

        <div className={`px-3 py-1 rounded-full border text-[10px] font-semibold tracking-wide ${getStatusClasses()}`}>
          {hasUnacked && <span className="inline-block w-1.5 h-1.5 rounded-full bg-current mr-1.5 animate-pulse" />}
          {getStatusText()}
        </div>
      </div>

      {/* Right: Feeder + Time */}
      <div className="flex items-center gap-6">
        <div className="text-right">
          <div className="text-[9px] text-text-tertiary font-medium tracking-wider uppercase">Feeder</div>
          <div className="text-[12px] font-mono font-medium text-text-secondary">LV-TR-04-F1</div>
        </div>
        <div className="w-px h-6 bg-border-subtle" />
        <div className="text-right">
          <div className="text-[9px] text-text-tertiary font-medium tracking-wider uppercase">System Time</div>
          <div className="text-[12px] font-mono font-medium text-text-secondary">{timeStr}</div>
        </div>
      </div>
    </nav>
  );
}

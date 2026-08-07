'use client';

import React from 'react';
import { useGridState } from '../../hooks/useGridState';

export default function TransformerHealth() {
  const { metrics } = useGridState();

  const load = metrics.transLoadPct;
  const getColor = () => {
    if (load > 80) return '#FF4757';
    if (load > 60) return '#FF9F1C';
    return '#00E68A';
  };

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (Math.min(load, 100) / 100) * circumference;

  return (
    <div className="rehost-card p-6 flex-1">
      <h3 className="text-[14px] font-bold text-text-primary tracking-tight mb-5">Transformer</h3>

      <div className="flex items-center gap-5">
        <div className="relative w-[80px] h-[80px] flex-shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r={radius} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="6" />
            <circle cx="40" cy="40" r={radius} fill="none" stroke={getColor()} strokeWidth="6"
              strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={dashOffset}
              className="transition-all duration-700 ease-out" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[18px] font-extrabold font-mono" style={{ color: getColor() }}>
              {load.toFixed(0)}%
            </span>
            <span className="text-[7px] text-text-tertiary font-semibold tracking-wider">LOAD</span>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 flex-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-text-tertiary font-medium">Oil Temp</span>
            <span className="text-[12px] font-mono font-bold text-text-secondary">{metrics.tempOil.toFixed(0)}°C</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-text-tertiary font-medium">Winding</span>
            <span className="text-[12px] font-mono font-bold text-text-secondary">{metrics.tempWind.toFixed(0)}°C</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-text-tertiary font-medium">Cu Losses</span>
            <span className="text-[12px] font-mono font-bold text-text-secondary">{metrics.copperLossesKw.toFixed(2)} kW</span>
          </div>
        </div>
      </div>
    </div>
  );
}

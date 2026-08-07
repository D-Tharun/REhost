'use client';

import React from 'react';
import { useGridState } from '../../hooks/useGridState';

export default function CumulativeImpact() {
  const { savedLossesKwh, savedCo2Kg, transLifetimeExtPct } = useGridState();

  return (
    <div className="rehost-card p-6 flex-1">
      <h3 className="text-[14px] font-bold text-text-primary tracking-tight mb-5">Impact</h3>

      <div className="flex flex-col gap-4">
        {/* Energy Saved */}
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-energy-green/10 border border-energy-green/15 flex items-center justify-center flex-shrink-0">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#00E68A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
          </div>
          <div>
            <div className="text-[20px] font-extrabold font-mono text-energy-green leading-none">
              {savedLossesKwh.toFixed(1)}
              <span className="text-[11px] text-text-secondary font-semibold ml-1">kWh</span>
            </div>
            <div className="text-[10px] text-text-tertiary font-medium mt-0.5">Energy Saved</div>
          </div>
        </div>

        {/* CO2 */}
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-energy-green/10 border border-energy-green/15 flex items-center justify-center flex-shrink-0">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00E68A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22c4-4 8-7.5 8-12a8 8 0 1 0-16 0c0 4.5 4 8 8 12z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          </div>
          <div>
            <div className="text-[20px] font-extrabold font-mono text-energy-green leading-none">
              {savedCo2Kg.toFixed(1)}
              <span className="text-[11px] text-text-secondary font-semibold ml-1">kg</span>
            </div>
            <div className="text-[10px] text-text-tertiary font-medium mt-0.5">CO₂ Offset</div>
          </div>
        </div>

        {/* Transformer lifetime */}
        <div className="pt-3 border-t border-border-subtle flex items-center justify-between">
          <span className="text-[11px] text-text-tertiary font-medium">Asset Life Extension</span>
          <span className="text-[13px] font-mono font-bold text-energy-green">+{transLifetimeExtPct.toFixed(1)}%</span>
        </div>
      </div>
    </div>
  );
}

'use client';

import React from 'react';
import { useGridState } from '../../hooks/useGridState';

export default function ImpactMatrix() {
  const { savedLossesKwh, savedCo2Kg, transLifetimeExtPct, reHostingCapPct } = useGridState();

  return (
    <div className="w-[320px] bg-bg-surface border border-border-thin flex flex-col flex-shrink-0">
      
      {/* Title */}
      <div className="h-[22px] bg-bg-interactive border-b border-border-thin text-[10px] font-bold flex items-center px-md text-text-muted font-mono uppercase tracking-[0.5px]">
        OPTIMIZATION IMPACT MATRIX
      </div>

      {/* Grid cells */}
      <div className="flex-1 flex p-md font-mono text-[10px] select-none">
        
        {/* Cumulative savings Column */}
        <div className="flex-1 flex flex-col gap-sm">
          <span className="font-bold text-[9px] text-text-muted mb-[2px] uppercase">
            ACCUMULATED IMPACTS
          </span>
          <div className="font-semibold">
            SAVED LOSSES: <span className="text-status-ok">{savedLossesKwh.toFixed(2)} kWh</span>
          </div>
          <div className="font-semibold">
            CO2 OFFSET:   <span className="text-status-ok">{savedCo2Kg.toFixed(2)} kg</span>
          </div>
        </div>

        {/* Transformer and hosting Column */}
        <div className="flex-1 flex flex-col gap-sm border-l border-border-thin pl-md">
          <span className="font-bold text-[9px] text-text-muted mb-[2px] uppercase">
            ASSET LIFETIME
          </span>
          <div className="font-semibold">
            TRANSFORMER EXT: <span className="text-status-ok">+{transLifetimeExtPct.toFixed(1)}%</span>
          </div>
          <div className="font-semibold">
            RE HOST CAPACITY: <span className="text-status-ok">+{reHostingCapPct.toFixed(1)}%</span>
          </div>
        </div>

      </div>

    </div>
  );
}

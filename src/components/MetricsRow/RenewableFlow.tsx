'use client';

import React from 'react';
import { useGridState } from '../../hooks/useGridState';

export default function RenewableFlow() {
  const { nodes, reHostingCapPct } = useGridState();

  const totalPv = nodes.reduce((sum, n) => sum + n.pvGenKw, 0);
  const totalLoad = nodes.reduce((sum, n) => sum + n.baseKw, 0);
  const renewablePct = totalLoad > 0 ? (totalPv / totalLoad) * 100 : 0;

  return (
    <div className="rehost-card-green p-6 flex-1">
      <h3 className="text-[14px] font-bold text-text-primary tracking-tight mb-5">Renewable Energy</h3>

      <div className="flex items-center gap-3.5 mb-5">
        <div className="w-12 h-12 rounded-xl bg-solar-gold/12 border border-solar-gold/15 flex items-center justify-center text-[22px]">
          ☀️
        </div>
        <div>
          <div className="text-[26px] font-extrabold font-mono text-solar-gold leading-none">
            {totalPv.toFixed(1)}
            <span className="text-[12px] text-text-secondary font-semibold ml-1">kW</span>
          </div>
          <div className="text-[10px] text-text-tertiary font-medium mt-1">Active Solar Generation</div>
        </div>
      </div>

      <div className="space-y-2.5 pt-3 border-t border-energy-green/10">
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-text-tertiary font-medium">RE Penetration</span>
          <span className="text-[13px] font-mono font-bold text-solar-gold">{renewablePct.toFixed(0)}%</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-text-tertiary font-medium">Hosting Capacity</span>
          <span className="text-[13px] font-mono font-bold text-energy-green">+{reHostingCapPct.toFixed(1)}%</span>
        </div>
      </div>
    </div>
  );
}

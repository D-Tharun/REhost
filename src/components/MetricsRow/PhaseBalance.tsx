'use client';

import React from 'react';
import { useGridState } from '../../hooks/useGridState';

export default function PhaseBalance() {
  const { metrics } = useGridState();
  const maxCurrent = Math.max(metrics.iA, metrics.iB, metrics.iC, 1);

  const phases = [
    { label: 'L1 (A)', current: metrics.iA, voltage: metrics.vA, color: '#FF4757', bg: 'rgba(255,71,87,0.15)' },
    { label: 'L2 (B)', current: metrics.iB, voltage: metrics.vB, color: '#FFB800', bg: 'rgba(255,184,0,0.15)' },
    { label: 'L3 (C)', current: metrics.iC, voltage: metrics.vC, color: '#3B82F6', bg: 'rgba(59,130,246,0.15)' },
  ];

  const imbalanceColor = metrics.imbalancePct > 25 ? 'text-critical-red' : metrics.imbalancePct > 12 ? 'text-warning-amber' : 'text-energy-green';

  return (
    <div className="rehost-card p-6 flex-1">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-[14px] font-bold text-text-primary tracking-tight">Phase Balance</h3>
        <span className={`text-[13px] font-extrabold font-mono ${imbalanceColor}`}>
          {metrics.imbalancePct.toFixed(1)}%
        </span>
      </div>

      <div className="flex flex-col gap-3.5">
        {phases.map(ph => (
          <div key={ph.label}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold" style={{ color: ph.color }}>{ph.label}</span>
              <span className="text-[12px] font-mono font-bold text-text-primary">
                {Math.round(ph.current)}A
                <span className="text-text-tertiary font-medium ml-1.5">{ph.voltage.toFixed(0)}V</span>
              </span>
            </div>
            <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)' }}>
              <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{ width: `${(ph.current / maxCurrent) * 100}%`, background: ph.bg, boxShadow: `0 0 8px ${ph.bg}` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

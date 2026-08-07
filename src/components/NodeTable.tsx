'use client';

import React from 'react';
import { useGridState } from '../hooks/useGridState';

const ICONS: Record<string, string> = {
  COMMERCIAL: '🏢',
  RESIDENTIAL: '🏠',
  PROSUMER: '☀️',
  INDUSTRIAL: '🏭',
};

const LABELS: Record<string, string> = {
  COMMERCIAL: 'Commercial',
  RESIDENTIAL: 'Residential',
  PROSUMER: 'Prosumer',
  INDUSTRIAL: 'Industrial',
};

const PHASE_COLORS: Record<string, string> = {
  PH_A: 'bg-phase-a',
  PH_B: 'bg-phase-b',
  PH_C: 'bg-phase-c',
};

export default function NodeTable() {
  const { nodes, metrics, selectedNodeId, setSelectedNodeId } = useGridState();

  return (
    <div className="flex-1 rehost-card overflow-hidden flex flex-col min-w-0">
      <div className="px-6 pt-5 pb-3">
        <h3 className="text-[14px] font-bold text-text-primary tracking-tight">Node Details</h3>
        <p className="text-[11px] text-text-tertiary mt-1">Click to select for optimization</p>
      </div>

      <div className="flex-1 overflow-auto px-3 pb-3">
        <table className="w-full">
          <thead>
            <tr className="text-left text-[9px] text-text-tertiary font-semibold uppercase tracking-widest">
              <th className="px-3 py-2.5">Node</th>
              <th className="px-3 py-2.5">Type</th>
              <th className="px-3 py-2.5">Phase</th>
              <th className="px-3 py-2.5">Load</th>
              <th className="px-3 py-2.5">Voltage</th>
              <th className="px-3 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody>
            {nodes.map(node => {
              const isSelected = selectedNodeId === node.id;
              const netKw = node.baseKw - node.pvGenKw;
              const vNode = node.phase === 'PH_A' ? metrics.vA : node.phase === 'PH_B' ? metrics.vB : metrics.vC;

              return (
                <tr key={node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`cursor-pointer transition-all duration-150
                    ${isSelected
                      ? 'bg-accent/8'
                      : 'hover:bg-bg-elevated/60'
                    }`}>
                  <td className="px-3 py-3.5 text-[13px] font-bold text-text-primary font-mono">{node.id}</td>
                  <td className="px-3 py-3.5">
                    <span className="text-[14px] mr-1.5">{ICONS[node.classification]}</span>
                    <span className="text-[12px] text-text-secondary">{LABELS[node.classification]}</span>
                  </td>
                  <td className="px-3 py-3.5">
                    <span className="flex items-center gap-2">
                      <span className={`inline-block w-2.5 h-2.5 rounded-full ${PHASE_COLORS[node.phase]}`} />
                      <span className="text-[12px] font-mono font-semibold text-text-primary">{node.phase.replace('PH_', '')}</span>
                    </span>
                  </td>
                  <td className="px-3 py-3.5">
                    <span className={`text-[13px] font-mono font-bold ${
                      netKw < 0 ? 'text-solar-gold' : 'text-text-primary'
                    }`}>
                      {netKw < 0 ? `−${Math.abs(netKw).toFixed(1)}` : netKw.toFixed(1)} kW
                    </span>
                  </td>
                  <td className="px-3 py-3.5 text-[12px] font-mono font-semibold text-text-secondary">
                    {vNode.toFixed(1)} V
                  </td>
                  <td className="px-3 py-3.5">
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block w-2 h-2 rounded-full bg-energy-green" />
                      <span className="text-[11px] text-text-secondary font-medium">Online</span>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

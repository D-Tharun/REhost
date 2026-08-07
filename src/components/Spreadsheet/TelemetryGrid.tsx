'use client';

import React from 'react';
import { useGridState } from '../../hooks/useGridState';

export default function TelemetryGrid() {
  const { nodes, metrics, selectedNodeId, setSelectedNodeId } = useGridState();

  const getPhaseColorClass = (phase: string) => {
    if (phase === 'PH_A') return 'text-phase-a';
    if (phase === 'PH_B') return 'text-phase-b';
    return 'text-phase-c';
  };

  return (
    <div className="bg-bg-surface border border-border-thin h-[150px] flex flex-col flex-shrink-0">
      
      {/* Title */}
      <div className="h-[22px] bg-bg-interactive border-b border-border-thin text-[10px] font-bold flex items-center px-md text-text-muted font-mono uppercase tracking-[0.5px]">
        LIVE TELEMETRY DATASHEET (EIU DEPLOYMENTS)
      </div>

      {/* Spreadsheet grid scroll wrapper */}
      <div className="flex-1 overflow-y-auto">
        <table className="w-full border-collapse font-mono text-[11px]">
          <thead>
            <tr className="bg-[#111827] sticky top-0 text-left text-text-muted text-[9px] font-semibold border-b border-border-thin z-10">
              <th className="p-sm px-md">NODE ID</th>
              <th className="p-sm px-md">DEVICE CLASSIFICATION</th>
              <th className="p-sm px-md">PHASE CONNECTION</th>
              <th className="p-sm px-md">VOLTAGE (V)</th>
              <th className="p-sm px-md">CURRENT (A)</th>
              <th className="p-sm px-md">ACTIVE LOAD (kW)</th>
              <th className="p-sm px-md">RE GEN INJECTION (kW)</th>
              <th className="p-sm px-md">POWER FACTOR</th>
              <th className="p-sm px-md">RELAY STATUS</th>
              <th className="p-sm px-md">COMM LINK</th>
            </tr>
          </thead>
          <tbody>
            {nodes.map(node => {
              const netKw = node.baseKw - node.pvGenKw;
              const vNode = node.phase === 'PH_A' ? metrics.vA : node.phase === 'PH_B' ? metrics.vB : metrics.vC;
              const iNode = Math.max(0, Math.abs(netKw * 1000) / (vNode * node.pf));

              const isSelected = selectedNodeId === node.id;

              return (
                <tr
                  key={node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`border-b border-border-thin/40 transition-colors duration-75 cursor-pointer hover:bg-bg-interactive ${
                    isSelected ? 'bg-status-warn/15 outline outline-1 outline-status-warn' : ''
                  }`}
                >
                  <td className="p-sm px-md font-bold">{node.id}</td>
                  <td className="p-sm px-md">{node.classification}</td>
                  <td className={`p-sm px-md font-bold ${getPhaseColorClass(node.phase)}`}>
                    {node.phase.split('_')[1]}
                  </td>
                  <td className="p-sm px-md">{vNode.toFixed(1)} V</td>
                  <td className="p-sm px-md">{iNode.toFixed(1)} A</td>
                  <td className="p-sm px-md">
                    {netKw >= 0 ? `${netKw.toFixed(2)} kW` : '0.00 kW'}
                  </td>
                  <td className="p-sm px-md text-status-flow">
                    {node.pvGenKw > 0 ? `-${node.pvGenKw.toFixed(1)} kW` : '0.0 kW'}
                  </td>
                  <td className="p-sm px-md">{node.pf.toFixed(2)}</td>
                  <td className="p-sm px-md text-status-ok">{node.relayStatus}</td>
                  <td className="p-sm px-md text-status-ok">{node.commLink}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

    </div>
  );
}

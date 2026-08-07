'use client';

import React from 'react';
import { GridNode } from '../../types/grid';

interface ConsumerNodeProps {
  node: GridNode;
  x: number;
  y: number;
  selected: boolean;
  onClick: () => void;
}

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

export default function ConsumerNode({ node, x, y, selected, onClick }: ConsumerNodeProps) {
  const w = 130;
  const h = 80;
  const rx = x - w / 2;
  const netKw = node.baseKw - node.pvGenKw;
  const isProsumer = node.pvGenKw > 0;

  const getPhaseColor = () => {
    if (node.phase === 'PH_A') return '#FF4757';
    if (node.phase === 'PH_B') return '#FFB800';
    return '#3B82F6';
  };

  return (
    <g className="cursor-pointer" onClick={onClick}>
      {/* Card background */}
      <rect
        x={rx} y={y} width={w} height={h} rx="12"
        fill={selected ? '#1C3048' : '#122033'}
        stroke={selected ? 'rgba(0,212,255,0.25)' : 'rgba(255,255,255,0.05)'}
        strokeWidth={selected ? 1.5 : 1}
        className="transition-all duration-200"
      />

      {/* Icon */}
      <text x={rx + 14} y={y + 24} className="text-[16px]">
        {ICONS[node.classification]}
      </text>

      {/* Label */}
      <text x={rx + 36} y={y + 20} className="text-[11px] font-semibold" fill="#EDF2F7">
        {LABELS[node.classification]}
      </text>

      {/* Node ID */}
      <text x={rx + 36} y={y + 33} className="text-[9px] font-mono" fill="#4A6078">
        {node.id}
      </text>

      {/* Load Value */}
      <text x={rx + 14} y={y + 57} className="text-[17px] font-bold font-mono" fill="#EDF2F7">
        {isProsumer && netKw < 0 ? `−${Math.abs(netKw).toFixed(1)}` : netKw.toFixed(1)}
        <tspan className="text-[10px] font-medium" fill="#8B9DB8"> kW</tspan>
      </text>

      {/* Solar badge for prosumers */}
      {isProsumer && (
        <g>
          <rect x={rx + w - 38} y={y + h - 22} width="28" height="14" rx="4" fill="rgba(255,184,0,0.12)" />
          <text x={rx + w - 24} y={y + h - 12} textAnchor="middle" className="text-[8px] font-semibold" fill="#FFB800">PV</text>
        </g>
      )}

      {/* Phase dot */}
      <circle cx={rx + w - 14} cy={y + 18} r="4" fill={getPhaseColor()} />

      {/* Status dot */}
      <circle cx={rx + 14} cy={y + h - 12} r="2.5" fill="#00E68A" />
      <text x={rx + 22} y={y + h - 9} className="text-[8px] font-medium" fill="#4A6078">Online</text>
    </g>
  );
}

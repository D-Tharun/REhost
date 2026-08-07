'use client';

import React from 'react';
import { GridNode } from '../../types/grid';

interface LoadNodeProps {
  node: GridNode;
  x: number;
  y: number;
  selected: boolean;
  onClick: () => void;
}

export default function LoadNode({ node, x, y, selected, onClick }: LoadNodeProps) {
  const boxWidth = 100;
  const boxHeight = 65;
  const rx = x - boxWidth / 2;

  const netKw = node.baseKw - node.pvGenKw;

  return (
    <g transform={`translate(${rx}, ${y})`} className="cursor-pointer" onClick={onClick}>
      
      {/* Background outline */}
      <rect
        x={0}
        y={0}
        width={boxWidth}
        height={boxHeight}
        className={`fill-[#111827] transition-colors duration-100 ${
          selected 
            ? 'stroke-status-warn stroke-[1.5px]' 
            : 'stroke-border-thin stroke-[1px] hover:stroke-text-muted'
        }`}
      />

      {/* Asset ID & Classification */}
      <text
        x={8}
        y={16}
        className="fill-text-primary font-sans text-[9px] font-bold"
      >
        {node.id} [{node.classification}]
      </text>

      {/* Numerical Loading (kW / PV generation) */}
      <text
        x={8}
        y={34}
        className={`font-mono text-[9px] font-medium ${
          netKw < 0 ? 'fill-status-flow' : 'fill-text-primary'
        }`}
      >
        {netKw >= 0 ? `${netKw.toFixed(1)} kW` : `PV: ${Math.abs(netKw).toFixed(1)}kW`}
      </text>

      {/* Active Phase Connection Label */}
      <text
        x={8}
        y={50}
        className="fill-text-muted font-mono text-[8px]"
      >
        CONN: {node.phase.split('_')[1]}
      </text>

    </g>
  );
}

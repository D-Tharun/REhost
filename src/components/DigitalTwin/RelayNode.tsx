'use client';

import React from 'react';
import { Phase } from '../../types/grid';

interface RelayNodeProps {
  x: number;
  y: number;
  phase: Phase;
  activePhase: Phase;
  onClick: () => void;
}

export default function RelayNode({ x, y, phase, activePhase, onClick }: RelayNodeProps) {
  const isClosed = phase === activePhase;
  
  const getPhaseColor = () => {
    if (phase === 'PH_A') return 'var(--color-phase-a)';
    if (phase === 'PH_B') return 'var(--color-phase-b)';
    return 'var(--color-phase-c)';
  };

  const activeColor = getPhaseColor();
  const strokeColor = isClosed ? activeColor : 'var(--color-text-muted)';
  
  // Anchor at bottom terminal (x, y + 6)
  const xStart = x;
  const yStart = y + 6;
  
  // Closed connects to top (x, y - 6). Open tilts off-axis to (x - 6, y - 1)
  const xEnd = isClosed ? x : x - 7;
  const yEnd = isClosed ? y - 6 : y - 1;

  return (
    <g className="cursor-pointer" onClick={onClick}>
      {/* Expanded invisible click targets to maintain touch target minimum (Rule 66) */}
      <circle cx={x} cy={y} r={10} className="fill-transparent stroke-none" />

      {/* IEC 60617 Terminal Contacts */}
      <circle cx={x} cy={y - 6} r={1.2} className="fill-bg-base stroke-text-muted stroke-[1px]" />
      <circle cx={x} cy={y + 6} r={1.2} className="fill-bg-base stroke-text-muted stroke-[1px]" />

      {/* Disconnector mechanical contact blade */}
      <line
        x1={xStart}
        y1={yStart}
        x2={xEnd}
        y2={yEnd}
        stroke={strokeColor}
        strokeWidth={1.8}
        strokeLinecap="round"
        className="transition-all duration-150 ease-out"
      />
    </g>
  );
}

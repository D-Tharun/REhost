'use client';

import React from 'react';
import { Phase } from '../../types/grid';

interface DropLineProps {
  x: number;
  yStart: number;
  yEnd: number;
  phase: Phase;
}

export default function DropLine({ x, yStart, yEnd, phase }: DropLineProps) {
  const getPhaseClass = () => {
    if (phase === 'PH_A') return 'stroke-phase-a stroke-dasharray-none';
    if (phase === 'PH_B') return 'stroke-phase-b stroke-dasharray-none';
    if (phase === 'PH_C') return 'stroke-phase-c stroke-dasharray-none';
    return 'stroke-neutral-line stroke-dasharray-[2,2]';
  };

  return (
    <path
      d={`M ${x},${yStart} L ${x},${yEnd}`}
      className={`fill-none stroke-[1px] transition-all duration-300 ${getPhaseClass()}`}
    />
  );
}

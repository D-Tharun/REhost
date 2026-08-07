'use client';

import React from 'react';
import { useGridState } from '../../hooks/useGridState';

export default function PhasorChart() {
  const { metrics } = useGridState();

  const cx = 80;
  const cy = 80;
  const maxRadius = 65;

  // Angles in radians
  const angA = 0;
  const angB = -120 * (Math.PI / 180);
  const angC = 120 * (Math.PI / 180);

  // Scale length (Voltages max scale 250V)
  const lenVa = (metrics.vA / 250) * maxRadius;
  const lenVb = (metrics.vB / 250) * maxRadius;
  const lenVc = (metrics.vC / 250) * maxRadius;

  // Neutral Current scale mapping (limit to 35A scale for UI)
  const maxInScale = 35.0;
  const lenIn = Math.min(metrics.iN, maxInScale) / maxInScale * maxRadius;

  // Vector summation math in polar canvas
  const iax = metrics.iA;
  const iay = 0;
  const ibx = metrics.iB * -0.5;
  const iby = metrics.iB * -0.866;
  const icx = metrics.iC * -0.5;
  const icy = metrics.iC * 0.866;

  const inx = iax + ibx + icx;
  const iny = iay + iby + icy;
  const angleInRad = Math.atan2(iny, inx);

  const getCoordinates = (length: number, angleRad: number) => {
    return {
      x2: cx + length * Math.cos(angleRad),
      y2: cy - length * Math.sin(angleRad)
    };
  };

  const ptVa = getCoordinates(lenVa, angA);
  const ptVb = getCoordinates(lenVb, angB);
  const ptVc = getCoordinates(lenVc, angC);
  const ptIn = getCoordinates(lenIn, angleInRad);

  return (
    <div className="w-full flex-1 bg-bg-surface border border-border-thin flex flex-col min-h-0">
      
      <div className="h-[26px] bg-bg-interactive border-b border-border-thin text-[11px] font-bold tracking-[0.5px] flex items-center pl-md text-text-primary">
        PHASE METRICS & VECTOR ANALYSIS
      </div>

      <div className="flex-1 overflow-y-auto p-md flex flex-col min-h-0">
        
        {/* Table values */}
        <table className="w-full border-collapse mb-lg font-mono text-[12px]">
          <thead>
            <tr className="border-b border-border-thin text-[9px] font-semibold text-text-muted text-left">
              <th className="pb-sm">PHASE</th>
              <th>VOLT (V)</th>
              <th>CURR (A)</th>
              <th>ANGLE</th>
            </tr>
          </thead>
          <tbody>
            <tr className="text-phase-a">
              <td className="py-sm font-semibold">● L1 (A)</td>
              <td>{metrics.vA.toFixed(1)}</td>
              <td>{Math.round(metrics.iA)}</td>
              <td className="text-text-muted">0.0°</td>
            </tr>
            <tr className="text-phase-b">
              <td className="py-sm font-semibold">● L2 (B)</td>
              <td>{metrics.vB.toFixed(1)}</td>
              <td>{Math.round(metrics.iB)}</td>
              <td className="text-text-muted">-120.0°</td>
            </tr>
            <tr className="text-phase-c">
              <td className="py-sm font-semibold">● L3 (C)</td>
              <td>{metrics.vC.toFixed(1)}</td>
              <td>{Math.round(metrics.iC)}</td>
              <td className="text-text-muted">120.0°</td>
            </tr>
            <tr className="text-neutral-line">
              <td className="py-sm font-semibold">● N (Neut)</td>
              <td>1.2</td>
              <td>{metrics.iN.toFixed(1)}</td>
              <td className="text-text-muted">{(angleInRad * (180 / Math.PI)).toFixed(1)}°</td>
            </tr>
          </tbody>
        </table>

        {/* Vector Polar Plot */}
        <div className="relative w-[160px] h-[160px] mx-auto mb-lg flex-shrink-0">
          <svg id="phasor-svg" viewBox="0 0 160 160" className="w-full h-full bg-bg-base border border-border-thin">
            {/* Grid references */}
            <circle cx="80" cy="80" r="70" className="fill-none stroke-border-thin/40 stroke-[1px]" />
            <circle cx="80" cy="80" r="35" className="fill-none stroke-border-thin/40 stroke-[1px]" />
            <line x1="80" y1="10" x2="80" y2="150" className="stroke-border-thin/60 stroke-[1px]" />
            <line x1="10" y1="80" x2="150" y2="80" className="stroke-border-thin/60 stroke-[1px]" />
            
            {/* Dynamic phase vector lines */}
            <line x1={cx} y1={cy} x2={ptVa.x2} y2={ptVa.y2} className="stroke-phase-a stroke-[2.5px] stroke-linecap-round" />
            <line x1={cx} y1={cy} x2={ptVb.x2} y2={ptVb.y2} className="stroke-phase-b stroke-[2.5px] stroke-linecap-round" />
            <line x1={cx} y1={cy} x2={ptVc.x2} y2={ptVc.y2} className="stroke-phase-c stroke-[2.5px] stroke-linecap-round" />
            <line x1={cx} y1={cy} x2={ptIn.x2} y2={ptIn.y2} className="stroke-neutral-line stroke-[1.5px] stroke-linecap-round" />
          </svg>
          {/* Degree labels */}
          <div className="absolute text-[8px] font-mono text-text-muted top-[2px] left-[50%] -translate-x-[50%]">90°</div>
          <div className="absolute text-[8px] font-mono text-text-muted right-[4px] top-[50%] -translate-y-[50%]">0°</div>
          <div className="absolute text-[8px] font-mono text-text-muted bottom-[2px] left-[50%] -translate-x-[50%]">270°</div>
          <div className="absolute text-[8px] font-mono text-text-muted left-[4px] top-[50%] -translate-y-[50%]">180°</div>
        </div>



      </div>

    </div>
  );
}

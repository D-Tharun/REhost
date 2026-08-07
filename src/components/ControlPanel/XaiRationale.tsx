'use client';

import React from 'react';
import { useGridState } from '../../hooks/useGridState';

export default function XaiRationale() {
  const { metrics, autoMode } = useGridState();

  const getAdvice = () => {
    if (!autoMode) {
      return (
        <span className="text-status-warn">
          [MANUAL OVERRIDE DETECTED] AI auto-balance controls bypassed. The system is awaiting manual operator relay switching instructions.
        </span>
      );
    }

    if (metrics.imbalancePct > 12.0) {
      return (
        <>
          <span className="text-status-alarm font-bold">[ALERT IMBALANCE TRIGGERED]</span> Current unbalance is{' '}
          <span className="text-status-alarm font-bold">{metrics.imbalancePct.toFixed(1)}%</span> causing high neutral returning current ({metrics.iN.toFixed(1)}A).
          <br /><br />
          <span className="text-status-ok font-bold">PROPOSAL:</span> Transfer Node <span className="text-status-flow font-bold">N_04</span> (15.6 kW load) from Phase C to Phase B.
          <br /><br />
          <span className="text-status-ok font-bold">PROJECTED EFFECT:</span> Restores Phase C voltage sag, reduces neutral current by 85% to <span className="text-status-ok font-bold">~4.2A</span>, and reclaims 12% transformer capacity.
        </>
      );
    }

    return (
      <span className="text-status-ok">
        [OPTIMAL CONFIGURATION] Low-voltage feeder load is balanced. Phase imbalance index is within nominal bounds (&lt; 12%). No immediate action required.
      </span>
    );
  };

  return (
    <div className="bg-[#111827] border border-border-thin p-md flex flex-col">
      <div className="text-[10px] font-bold text-text-muted border-b border-border-thin pb-[2px] mb-md uppercase tracking-[0.5px]">
        OPTIMIZER SYSTEM STATEMENT
      </div>
      <div className="h-[95px] bg-bg-base border border-border-thin p-md text-[11px] leading-[1.5] text-text-primary overflow-y-auto font-sans">
        {getAdvice()}
      </div>
    </div>
  );
}

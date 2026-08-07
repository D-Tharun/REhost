'use client';

import React from 'react';
import { useGridState } from '../hooks/useGridState';

export default function EventTimeline() {
  const { alarms, ackAlarm } = useGridState();

  const getDotColor = (level: string) => {
    if (level === 'CRIT') return 'bg-critical-red';
    if (level === 'WARN') return 'bg-warning-amber';
    return 'bg-energy-green';
  };

  const humanize = (desc: string) => {
    return desc
      .replace(/ALM_IMB_CRIT \| /g, '')
      .replace(/ALM_IMB_WARN \| /g, '')
      .replace(/ALM_VSAG_C \| /g, '')
      .replace(/ALM_IN_HIGH \| /g, '')
      .replace(/EVT_[A-Z0-9]+ \| /g, '')
      .replace('CRITICAL CURRENT IMBALANCE', 'Critical imbalance detected')
      .replace('HEAVY FEEDER UNBALANCE DETECTED', 'Imbalance detected')
      .replace('EXCESSIVE NEUTRAL RETURNING CURRENT', 'High neutral current')
      .replace('VOLTAGE SAG PHASE L3 (C)', 'Voltage sag on Phase C')
      .replace('ALL GRID SENSOR UNITS COMM LINK ONLINE. TELEMETRY ACTIVE.', 'All sensors online — telemetry active')
      .replace('AI AUTOMATIC FEEDER LOOP BYPASSED. OPERATOR CONTROL ENGAGED.', 'Manual override enabled')
      .replace('AI AUTOMATIC GRID OPTIMIZER LOADED.', 'AI auto-balance enabled')
      .replace(/SAFETY INTERLOCK (DE-)?ARMED.*/, (m) => m.includes('DE-') ? 'Safety interlock disarmed' : 'Safety interlock armed')
      .replace(/MIGRATION SUCCESS: NODE (\w+) ROUTING TRANSFERRED FROM PHASE (\w) TO (\w)/, 'Migration complete — $1 moved from Phase $2 to Phase $3');
  };

  return (
    <div className="w-[360px] flex-shrink-0 rehost-card overflow-hidden flex flex-col">
      <div className="px-6 pt-5 pb-3">
        <h3 className="text-[14px] font-bold text-text-primary tracking-tight">Events</h3>
        <p className="text-[11px] text-text-tertiary mt-1">System activity log</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {alarms.length === 0 ? (
          <div className="text-[12px] text-text-tertiary text-center py-10">
            No events recorded
          </div>
        ) : (
          <div className="flex flex-col gap-0.5">
            {alarms.slice(0, 20).map((alarm) => (
              <div
                key={alarm.code}
                onClick={() => !alarm.acknowledged && ackAlarm(alarm.code)}
                className={`flex items-start gap-3 py-2.5 px-3 rounded-lg transition-all duration-150
                  ${!alarm.acknowledged ? 'cursor-pointer hover:bg-bg-elevated/60' : ''}`}
              >
                {/* Timeline dot + line */}
                <div className="flex flex-col items-center pt-1.5 flex-shrink-0">
                  <span className={`w-2 h-2 rounded-full ${getDotColor(alarm.level)}
                    ${!alarm.acknowledged ? 'animate-pulse' : 'opacity-40'}`} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className={`text-[12px] leading-relaxed ${
                    alarm.acknowledged ? 'text-text-tertiary' : 'text-text-secondary'
                  }`}>
                    {humanize(alarm.desc)}
                  </p>
                  <span className="text-[9px] text-text-tertiary font-mono tracking-wide">{alarm.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

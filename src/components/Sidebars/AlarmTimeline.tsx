'use client';

import React from 'react';
import { useGridState } from '../../hooks/useGridState';

export default function AlarmTimeline() {
  const { alarms, ackAlarm } = useGridState();

  const getBorderColor = (level: string) => {
    if (level === 'CRIT') return 'border-l-status-alarm';
    if (level === 'WARN') return 'border-l-status-warn';
    return 'border-l-phase-c';
  };

  return (
    <div className="flex-1 min-h-0 bg-bg-surface border border-border-thin flex flex-col">
      
      {/* Title */}
      <div className="h-[22px] bg-bg-interactive border-b border-border-thin text-[10px] font-bold flex items-center px-md text-text-muted font-mono uppercase tracking-[0.5px]">
        ALARM CONSOLE & EVENTS (SOE LOG)
      </div>

      {/* Timeline Scroll Area */}
      <div className="flex-1 overflow-y-auto p-sm flex flex-col gap-[2px]">
        {alarms.length === 0 ? (
          <div className="text-[10px] text-text-muted font-mono p-md text-center">
            NO ACTIVE ALARM EVENTS REGISTERED
          </div>
        ) : (
          alarms.map((alarm) => (
            <div
              key={alarm.code}
              onClick={() => !alarm.acknowledged && ackAlarm(alarm.code)}
              className={`font-mono text-[10px] py-[2px] px-md border-l-[3px] transition-colors duration-100 ${getBorderColor(alarm.level)} ${
                !alarm.acknowledged 
                  ? 'unack-alarm cursor-pointer' 
                  : 'bg-bg-base/30 text-text-primary border-opacity-65'
              }`}
              title={!alarm.acknowledged ? "Click to Acknowledge alarm" : undefined}
            >
              <span className="text-text-muted mr-[4px]">[{alarm.timestamp}]</span>
              <span className="font-bold mr-[4px]">
                {alarm.level === 'CRIT' ? 'CRIT' : alarm.level === 'WARN' ? 'WARN' : 'INFO'}
              </span>
              — {alarm.desc}
              {!alarm.acknowledged && (
                <span className="ml-[6px] text-[8px] bg-bg-base px-[3px] py-[1px] font-sans font-bold">
                  UNACK
                </span>
              )}
            </div>
          ))
        )}
      </div>

    </div>
  );
}

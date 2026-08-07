'use client';

import React from 'react';
import XaiRationale from './XaiRationale';
import InterlockDesk from './InterlockDesk';

export default function ControlPanel() {
  return (
    <aside className="w-[320px] flex-shrink-0 bg-bg-surface border border-border-thin flex flex-col min-h-0">
      <div className="h-[26px] bg-bg-interactive border-b border-border-thin text-[11px] font-bold tracking-[0.5px] flex items-center pl-md text-text-primary">
        AI DECISION ENGINE & INTERLOCK
      </div>
      <div className="flex-1 overflow-y-auto p-md flex flex-col gap-md min-h-0">
        <XaiRationale />
        <InterlockDesk />
      </div>
    </aside>
  );
}

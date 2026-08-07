import React, { useState } from 'react';
import { Activity, Search } from 'lucide-react';
import { GridEvent } from '../types';
import ElectricBorder from './ElectricBorder';

interface EventsSectionProps {
  events: GridEvent[];
}

export const EventsSection: React.FC<EventsSectionProps> = ({ events }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'CRITICAL' | 'WARNING' | 'SELF_HEALING' | 'INFO'>('ALL');

  const filteredEvents = events.filter((evt) => {
    const matchesSearch =
      evt.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evt.source.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeverity = severityFilter === 'ALL' || evt.severity === severityFilter;
    return matchesSearch && matchesSeverity;
  });

  return (
    <div className="pt-8 pb-16 px-4 md:px-8 max-w-7xl mx-auto flex flex-col gap-8">
      
      {/* Header */}
      <ElectricBorder color="#FFDE42" borderRadius={4}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1B0C0C] pb-6 bg-[#FFFFFF] p-6 rounded-sm border">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 rounded-sm bg-[#FFDE42] text-[#1B0C0C] border border-[#1B0C0C]">
                <Activity className="w-4 h-4 stroke-[2.5]" />
              </span>
              <span className="text-xs font-mono font-bold text-[#313E17] uppercase tracking-wider">
                Section F • Event Log
              </span>
            </div>
            <h2 className="font-display text-2xl md:text-3xl font-extrabold text-[#1B0C0C]">
              Grid Events & Self-Healing Action Log
            </h2>
            <p className="text-xs md:text-sm text-[#313E17] font-medium mt-1">
              Millisecond-accurate audit trail of edge inferencing triggers, relay transitions, and phase rebalancing.
            </p>
          </div>

          {/* Filter Controls */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Search Box */}
            <div className="relative">
              <Search className="w-4 h-4 text-[#1B0C0C] absolute left-3 top-1/2 -translate-y-1/2 stroke-[2.5]" />
              <input
                type="text"
                placeholder="Search event logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-2 rounded-sm bg-[#F5F6F0] border border-[#1B0C0C] text-xs font-bold text-[#1B0C0C] placeholder-[#313E17] focus:outline-none w-48 sm:w-64"
              />
            </div>

            {/* Severity Dropdown */}
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as any)}
              className="px-3 py-2 rounded-sm bg-[#F5F6F0] border border-[#1B0C0C] text-xs text-[#1B0C0C] font-mono font-bold focus:outline-none"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical</option>
              <option value="WARNING">Warning</option>
              <option value="SELF_HEALING">Self Healing</option>
              <option value="INFO">Info</option>
            </select>
          </div>
        </div>
      </ElectricBorder>

      {/* Events Timeline List */}
      <div className="flex flex-col gap-3">
        {filteredEvents.map((evt) => {
          return (
            <ElectricBorder key={evt.id} color="#FFDE42" borderRadius={4}>
              <div className="bg-[#FFFFFF] rounded-sm p-4 border border-[#1B0C0C] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3">
                  <div className="p-2 rounded-full font-mono text-xs font-extrabold bg-[#1B0C0C] text-[#FFDE42] border border-[#1B0C0C]">
                    {evt.severity}
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-bold text-[#313E17]">{evt.timestamp}</span>
                      <span className="text-[#1B0C0C]">•</span>
                      <span className="font-display font-extrabold text-xs text-[#1B0C0C]">{evt.source}</span>
                      {evt.phase && (
                        <span className="px-1.5 py-0.2 rounded-full bg-[#FFDE42] font-mono text-[10px] text-[#1B0C0C] font-bold border border-[#1B0C0C]">
                          {evt.phase}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#313E17] font-medium">{evt.message}</p>
                  </div>
                </div>

                {evt.actionTaken && (
                  <div className="px-3 py-1.5 rounded-sm bg-[#4C5C2D] border border-[#1B0C0C] text-[11px] font-mono font-bold text-[#FFFFFF] self-start sm:self-center">
                    Action: {evt.actionTaken}
                  </div>
                )}
              </div>
            </ElectricBorder>
          );
        })}
      </div>

    </div>
  );
};


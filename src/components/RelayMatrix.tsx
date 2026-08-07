import React from 'react';
import { ArrowRightLeft } from 'lucide-react';
import { RelayState } from '../types';
import ElectricBorder from './ElectricBorder';

interface RelayMatrixProps {
  relays: RelayState[];
  isBalancing: boolean;
}

export const RelayMatrix: React.FC<RelayMatrixProps> = ({ relays, isBalancing }) => {
  const getPhaseColor = (phase: string) => {
    if (phase === 'A') return '#FFDE42';
    if (phase === 'B') return '#4C5C2D';
    return '#313E17';
  };

  const getPhaseTextColor = (phase: string) => {
    if (phase === 'A') return '#1B0C0C';
    return '#FFFFFF';
  };

  return (
    <ElectricBorder color="#FFDE42" borderRadius={4}>
      <div className="bg-[#FFFFFF] rounded-sm p-6 border border-[#1B0C0C] shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#1B0C0C] mb-5">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#FFDE42] border border-[#1B0C0C] rounded-sm">
              <ArrowRightLeft className="w-4 h-4 text-[#1B0C0C] stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-display font-extrabold text-sm text-[#1B0C0C]">
                Relay Switching Matrix
              </h3>
              <p className="text-[11px] text-[#313E17] font-mono font-bold">
                SPDT Relays • GPIO 25/26/27
              </p>
            </div>
          </div>
          {isBalancing && (
            <span className="px-2.5 py-1 text-[10px] font-mono font-extrabold bg-[#FFDE42] text-[#1B0C0C] border border-[#1B0C0C] rounded-full animate-pulse">
              SWITCHING...
            </span>
          )}
        </div>

        {/* Relay Cards */}
        <div className="grid grid-cols-3 gap-3">
          {relays.map((relay) => (
            <div
              key={relay.id}
              className={`p-4 rounded-sm border-2 transition-all duration-300 flex flex-col items-center gap-3 ${
                isBalancing
                  ? 'border-[#FFDE42] bg-[#FFDE42]/10 shadow-[0_0_12px_rgba(255,222,66,0.3)]'
                  : relay.isEnergized
                  ? 'border-[#4C5C2D] bg-[#F5F6F0]'
                  : 'border-[#1B0C0C] bg-[#F5F6F0]'
              }`}
            >
              {/* Relay Name */}
              <span className="text-[10px] font-mono font-bold text-[#313E17] uppercase tracking-wider">
                {relay.id}
              </span>

              {/* Big Phase Letter */}
              <div
                className="w-14 h-14 rounded-sm flex items-center justify-center border-2 border-[#1B0C0C] transition-all duration-500"
                style={{ backgroundColor: getPhaseColor(relay.currentPhase) }}
              >
                <span
                  className="text-2xl font-mono font-extrabold"
                  style={{ color: getPhaseTextColor(relay.currentPhase) }}
                >
                  {relay.currentPhase}
                </span>
              </div>

              {/* Load Label */}
              <span className="text-xs font-display font-bold text-[#1B0C0C]">
                {relay.loadName}
              </span>

              {/* GPIO Info */}
              <div className="text-[9px] font-mono font-bold text-[#313E17] flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${relay.isEnergized ? 'bg-[#4C5C2D]' : 'bg-[#1B0C0C]'}`} />
                <span>GPIO {relay.gpioPin}</span>
                <span>•</span>
                <span>{relay.isEnergized ? 'ON' : 'OFF'}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Info Text */}
        <p className="text-[11px] text-[#313E17] font-medium leading-relaxed mt-4 pt-3 border-t border-[#1B0C0C]">
          The relay switching matrix physically redistributes loads between phases. Each relay is a
          Single Pole Double Throw (SPDT) switch — when energized, it disconnects the load from the
          overloaded phase and connects it to an underloaded phase.
        </p>
      </div>
    </ElectricBorder>
  );
};

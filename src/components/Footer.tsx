import React from 'react';
import { Zap } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#1B0C0C] bg-[#F5F6F0] py-12 px-4 md:px-8 mt-20">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 text-xs text-[#313E17]">
        
        {/* Left Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-sm bg-[#FFDE42] border border-[#1B0C0C] flex items-center justify-center text-[#1B0C0C] font-bold font-display">
            <Zap className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-[#1B0C0C] text-sm">REhost Platform</span>
              <span className="text-[10px] font-mono bg-[#1B0C0C] text-[#FFDE42] px-1.5 py-0.5 rounded-sm border border-[#1B0C0C]">
                SIH
              </span>
            </div>
            <p className="text-[11px] font-medium mt-0.5">Distributed Edge Intelligence Platform for Self-Healing Distribution Feeders</p>
          </div>
        </div>

        {/* Center IEEE / IEC Standards Compliance Badges */}
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] font-bold">
          <span className="px-2.5 py-1 rounded-sm bg-[#FFFFFF] border border-[#1B0C0C] text-[#1B0C0C]">
            IEEE 112-2004
          </span>
          <span className="px-2.5 py-1 rounded-sm bg-[#FFFFFF] border border-[#1B0C0C] text-[#1B0C0C]">
            IEC 61850 Substation Protocol
          </span>
          <span className="px-2.5 py-1 rounded-sm bg-[#FFFFFF] border border-[#1B0C0C] text-[#1B0C0C]">
            ESP32 Micro-Inferencing
          </span>
        </div>

        {/* Right Details */}
        <div className="text-right font-mono text-[11px] font-bold text-[#1B0C0C]">
          <div>Team ReHost — KSEBL Kerala</div>
          <div className="text-[#313E17]">Smart India Hackathon</div>
        </div>

      </div>
    </footer>
  );
};

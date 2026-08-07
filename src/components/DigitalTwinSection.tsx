import React from 'react';
import { Radio, Server, Activity, ArrowRight, BatteryCharging } from 'lucide-react';
import { PhaseData, ConsumerNode, GridMetrics } from '../types';
import ElectricBorder from './ElectricBorder';

interface DigitalTwinSectionProps {
  phases: Record<string, PhaseData>;
  nodes: ConsumerNode[];
  metrics: GridMetrics;
}

export const DigitalTwinSection: React.FC<DigitalTwinSectionProps> = ({
  phases,
  nodes,
  metrics,
}) => {
  const getPhaseColor = (phaseId: string) => {
    if (phaseId === 'A') return '#FF4757'; // Red
    if (phaseId === 'B') return '#00B8D9'; // Teal
    return '#FFB800'; // Yellow
  };

  const calculateBarWidth = (voltage: number) => {
    // 0-9V mapped to 0-100%
    return Math.min(100, Math.max(0, (voltage / 9.0) * 100));
  };

  return (
    <div className="pt-10 pb-16 px-4 md:px-8 max-w-7xl mx-auto flex flex-col gap-8">
      {/* Section Title Header */}
      <ElectricBorder color="#FFDE42" borderRadius={4}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1B0C0C] bg-[#FFFFFF] p-6 rounded-sm border">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 rounded-sm bg-[#FFDE42] text-[#1B0C0C] border border-[#1B0C0C]">
                <Radio className="w-4 h-4 stroke-[2.5]" />
              </span>
              <span className="text-xs font-mono font-bold text-[#313E17] uppercase tracking-wider">
                Section A & H • Hardware Prototype
              </span>
            </div>
            <h2 className="font-display text-2xl md:text-3xl font-extrabold text-[#1B0C0C]">
              Live Phase Voltages & Feeder Diagram
            </h2>
            <p className="text-xs md:text-sm text-[#313E17] font-medium mt-1">
              Real-time telemetry stream from the 9V battery prototype demonstrating distribution lines.
            </p>
          </div>
        </div>
      </ElectricBorder>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Phase Voltage Bars (Section A) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <ElectricBorder color="#FFDE42" borderRadius={4} className="h-full">
            <div className="bg-[#FFFFFF] rounded-sm p-6 border border-[#1B0C0C] shadow-sm relative h-full flex flex-col justify-between">
              
              <div className="flex items-center justify-between pb-4 border-b border-[#1B0C0C] mb-6 text-xs font-mono">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#4C5C2D] animate-pulse"></span>
                  <span className="text-[#1B0C0C] font-bold">ADC Readings (ESP32)</span>
                </div>
                <div className="text-[#313E17] font-bold">
                  Scale: <strong className="text-[#1B0C0C]">0–9V DC</strong>
                </div>
              </div>

              {/* Phase Bars */}
              <div className="flex flex-col gap-6 flex-grow justify-center">
                {(['A', 'B', 'C'] as const).map((phaseId) => {
                  const pData = phases[phaseId];
                  const color = getPhaseColor(phaseId);
                  const isLow = pData.voltage < 5.0; // Prototype low voltage threshold
                  
                  return (
                    <div key={phaseId} className="flex flex-col gap-2">
                      <div className="flex items-center justify-between font-mono font-bold">
                        <span className="text-sm text-[#1B0C0C]">Phase {phaseId}</span>
                        <span className={`text-xl ${isLow ? 'text-[#FF4757] animate-pulse' : 'text-[#1B0C0C]'}`}>
                          {pData.voltage.toFixed(2)} V
                        </span>
                      </div>
                      <div className="w-full h-8 bg-[#F5F6F0] border-2 border-[#1B0C0C] rounded-sm overflow-hidden relative">
                        <div
                          className="h-full transition-all duration-300 relative border-r-2 border-[#1B0C0C]"
                          style={{
                            width: `${calculateBarWidth(pData.voltage)}%`,
                            backgroundColor: color,
                          }}
                        >
                          {/* Inner hatch pattern for texture */}
                          <div
                            className="absolute inset-0 opacity-20"
                            style={{
                              backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, #1B0C0C 10px, #1B0C0C 12px)'
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Explanation Box */}
              <div className="mt-6 p-4 bg-[#F5F6F0] border border-[#1B0C0C] rounded-sm text-[11px] text-[#313E17] leading-relaxed">
                <span className="font-bold text-[#1B0C0C] block mb-1 font-mono">Voltage Divider Array</span>
                Because the ESP32 can only read 0–3.3V, a 33kΩ/10kΩ resistor divider scales the 9V phase voltages down by a factor of 4.3 before they hit the ADC pins. 
                <br /><br />
                When loads (LEDs) pull current through the 100Ω series source resistors, the voltage drops proportionally (V = IR drop).
              </div>
            </div>
          </ElectricBorder>
        </div>

        {/* Right: Feeder Diagram (Section H) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <ElectricBorder color="#FFDE42" borderRadius={4} className="h-full">
            <div className="bg-[#FFFFFF] rounded-sm p-6 border border-[#1B0C0C] shadow-sm relative h-full flex flex-col justify-between">
              
              <div className="flex items-center gap-2 pb-4 border-b border-[#1B0C0C] mb-6">
                <Server className="w-4 h-4 text-[#1B0C0C]" />
                <h3 className="font-display font-extrabold text-sm text-[#1B0C0C]">
                  Physical Setup Diagram
                </h3>
              </div>

              {/* Simple Diagram */}
              <div className="flex-grow flex flex-col items-center justify-center py-4">
                
                {/* 3x 9V Batteries (Source) */}
                <div className="p-3 bg-[#1B0C0C] text-[#FFDE42] border-2 border-[#FFDE42] rounded-sm text-center font-mono font-bold w-48 mb-6 relative">
                  <div className="flex justify-center mb-2">
                    <BatteryCharging className="w-6 h-6" />
                  </div>
                  <div className="text-xs">3× 9V Battery Array</div>
                  <div className="text-[9px] text-gray-400">Simulating 3-Phase Source</div>
                  
                  {/* Lines coming out */}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 w-[2px] h-6 bg-[#1B0C0C]"></div>
                </div>

                {/* Feeder Line */}
                <div className="w-48 h-12 border-x-2 border-t-2 border-[#1B0C0C] border-dashed mb-6 relative">
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#FFFFFF] px-2 text-[10px] font-mono font-bold text-[#313E17]">
                    100Ω Series Line Impedance
                  </div>
                </div>

                {/* Poles / Consumer Nodes */}
                <div className="flex justify-between w-full max-w-[280px]">
                  {nodes.map(node => (
                    <div key={node.id} className="flex flex-col items-center gap-2">
                      <div className="w-[2px] h-4 bg-[#1B0C0C]"></div>
                      <div className="p-2 bg-[#F5F6F0] border-2 border-[#1B0C0C] rounded-full w-12 h-12 flex items-center justify-center text-[10px] font-mono font-extrabold"
                           style={{ borderColor: getPhaseColor(node.currentPhase) }}>
                        LED {node.id.split('-')[1].replace('0', '')}
                      </div>
                      <div className="text-[10px] font-mono font-bold text-[#1B0C0C] text-center">
                        <span className="px-1.5 py-0.5 rounded-sm" style={{ backgroundColor: getPhaseColor(node.currentPhase) + '40' }}>
                          Phase {node.currentPhase}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

              </div>

              {/* Status Alert */}
              <div className="mt-6 pt-4 border-t border-[#1B0C0C] flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${metrics.vuPercent < 2 ? 'bg-[#4C5C2D]' : 'bg-[#FF4757] animate-pulse'}`}></div>
                <div className="font-mono text-xs font-bold text-[#1B0C0C]">
                  {metrics.vuPercent < 2 ? 'Feeder State: OPTIMAL' : 'Feeder State: UNBALANCED'}
                </div>
              </div>
            </div>
          </ElectricBorder>
        </div>
      </div>
    </div>
  );
};

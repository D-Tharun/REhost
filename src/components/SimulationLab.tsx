import React, { useState } from 'react';
import { SlidersHorizontal, Play, Zap, Flame } from 'lucide-react';
import { ConsumerNode } from '../types';
import ElectricBorder from './ElectricBorder';

interface SimulationLabProps {
  nodes: ConsumerNode[];
  onApplyPreset: (presetName: string) => void;
  onUpdateNodeLoad: (nodeId: string, newLoadKw: number) => void;
  onTriggerSelfHealing: () => void;
  isHealed: boolean;
}

export const SimulationLab: React.FC<SimulationLabProps> = ({
  nodes,
  onApplyPreset,
  onUpdateNodeLoad,
  onTriggerSelfHealing,
  isHealed,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(nodes[0].id);
  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || nodes[0];

  const presets = [
    {
      id: 'EV_SURGE',
      title: 'EV Fast-Charging Surge on L1',
      description: 'Simulates 3 commercial EVs initiating 50kW fast charge on Phase L1. Forces neutral current above 40A.',
      severity: 'CRITICAL',
    },
    {
      id: 'SOLAR_DROP',
      title: 'Solar PV Cloud Cover Drop on L3',
      description: 'Simulates sudden cloud cover causing -25kW solar drop on Phase L3, introducing voltage drop.',
      severity: 'WARNING',
    },
    {
      id: 'BALANCED',
      title: 'Post-AI Balanced Equilibrium',
      description: 'Optimal state post-rebalance with neutral conductor current near 0 Amps.',
      severity: 'OPTIMAL',
    },
  ];

  return (
    <div className="pt-8 pb-16 px-4 md:px-8 max-w-7xl mx-auto flex flex-col gap-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1B0C0C] pb-6 bg-[#FFFFFF] p-6 rounded-sm border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-sm bg-[#FFDE42] text-[#1B0C0C] border border-[#1B0C0C]">
              <SlidersHorizontal className="w-4 h-4 stroke-[2.5]" />
            </span>
            <span className="text-xs font-mono font-bold text-[#313E17] uppercase tracking-wider">
              Autonomous Test Environment
            </span>
          </div>
          <h2 className="font-display text-2xl md:text-3xl font-extrabold text-[#1B0C0C]">
            Feeder Stress Test & Simulation Playground
          </h2>
          <p className="text-xs md:text-sm text-[#313E17] font-medium mt-1">
            Induce phase faults, solar cloud drops, or EV charging spikes to verify autonomous edge AI reaction.
          </p>
        </div>

        <button
          onClick={onTriggerSelfHealing}
          className="flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#FFDE42] hover:bg-[#F0CF30] text-[#1B0C0C] font-display font-bold text-xs border border-[#1B0C0C] transition-all cursor-pointer shadow-sm"
        >
          <Zap className="w-4 h-4 text-[#1B0C0C]" />
          <span>Execute Self-Healing AI</span>
        </button>
      </div>

      {/* Preset Scenarios Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {presets.map((preset) => (
          <ElectricBorder key={preset.id} color="#FFDE42" borderRadius={4}>
            <div
              onClick={() => onApplyPreset(preset.id)}
              className="bg-[#FFFFFF] rounded-sm p-5 border border-[#1B0C0C] hover:bg-[#FFDE42]/10 transition-all cursor-pointer group flex flex-col justify-between shadow-sm h-full"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-extrabold bg-[#313E17] text-[#FFDE42] border border-[#1B0C0C]">
                    {preset.severity}
                  </span>
                  <Play className="w-4 h-4 text-[#1B0C0C] group-hover:translate-x-1 transition-all" />
                </div>
                <h3 className="font-display font-extrabold text-sm text-[#1B0C0C] mb-2">{preset.title}</h3>
                <p className="text-xs text-[#313E17] font-medium leading-relaxed">{preset.description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#1B0C0C] text-[11px] font-mono font-bold text-[#1B0C0C]">
                Run Simulation →
              </div>
            </div>
          </ElectricBorder>
        ))}
      </div>

      {/* Custom Node Load Controller */}
      <ElectricBorder color="#FFDE42" borderRadius={4}>
        <div className="bg-[#FFFFFF] rounded-sm p-6 border border-[#1B0C0C] shadow-sm">
          <h3 className="font-display font-extrabold text-base text-[#1B0C0C] mb-4 flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#1B0C0C]" />
            <span>Manual Node Demand Injector</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            
            {/* Node Selector */}
            <div className="md:col-span-4 flex flex-col gap-2">
              <label className="text-xs text-[#313E17] font-mono font-bold">Select Consumer Node:</label>
              <select
                value={selectedNodeId}
                onChange={(e) => setSelectedNodeId(e.target.value)}
                className="p-3 rounded-sm bg-[#F5F6F0] text-[#1B0C0C] border border-[#1B0C0C] font-mono text-xs font-bold focus:outline-none"
              >
                {nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.name} ({n.currentPhase})
                  </option>
                ))}
              </select>
            </div>

            {/* Load Slider */}
            <div className="md:col-span-8 flex flex-col gap-3">
              <div className="flex justify-between items-center text-xs font-mono font-bold text-[#1B0C0C]">
                <span>Active Load Demand for {selectedNode.name}:</span>
                <span className="text-[#4C5C2D] text-base">{selectedNode.loadKw} kW</span>
              </div>

              <input
                type="range"
                min="5"
                max="80"
                step="1"
                value={selectedNode.loadKw}
                onChange={(e) => onUpdateNodeLoad(selectedNode.id, parseFloat(e.target.value))}
                className="w-full accent-[#1B0C0C] cursor-pointer h-2 bg-[#F5F6F0] border border-[#1B0C0C] rounded-none"
              />

              <div className="flex justify-between text-[10px] font-mono font-bold text-[#313E17]">
                <span>5 kW (Base)</span>
                <span>40 kW (Heavy)</span>
                <span>80 kW (Extreme Spike)</span>
              </div>
            </div>

          </div>
        </div>
      </ElectricBorder>

    </div>
  );
};


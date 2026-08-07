import React from 'react';
import { Cpu, Zap, ArrowRight, CheckCircle2, AlertTriangle, GitBranch } from 'lucide-react';
import { AIRecommendation, GridMetrics } from '../types';
import ElectricBorder from './ElectricBorder';

interface AiRecommendationPanelProps {
  recommendation: AIRecommendation;
  metrics: GridMetrics;
  isExecuting: boolean;
  isHealed: boolean;
}

export const AiRecommendationPanel: React.FC<AiRecommendationPanelProps> = ({
  recommendation,
  metrics,
  isExecuting,
  isHealed,
}) => {
  return (
    <div className="pt-8 pb-16 px-4 md:px-8 max-w-7xl mx-auto">
      <ElectricBorder color="#FFDE42" borderRadius={4}>
        <div className="bg-[#FFFFFF] rounded-sm p-6 md:p-8 border border-[#1B0C0C] shadow-sm relative">
          
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#1B0C0C]">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-sm bg-[#FFDE42] text-[#1B0C0C] border border-[#1B0C0C]">
                <Cpu className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-xl md:text-2xl font-extrabold text-[#1B0C0C]">
                    Section E • AI Decision Engine
                  </h2>
                  <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold bg-[#4C5C2D] text-[#FFFFFF] border border-[#1B0C0C] rounded-full">
                    Active Real-Time
                  </span>
                </div>
                <p className="text-xs md:text-sm text-[#313E17] font-medium mt-0.5">
                  Brute-force optimization algorithm evaluating all possible relay configurations in microseconds.
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-mono font-bold text-[#313E17] uppercase tracking-wider mb-1">Status</div>
              <div className="flex items-center gap-2">
                {isExecuting ? (
                  <>
                    <Zap className="w-4 h-4 text-[#FFDE42] animate-pulse" />
                    <span className="font-display font-bold text-[#1B0C0C]">EVALUATING CONFIGS</span>
                  </>
                ) : isHealed ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#4C5C2D]" />
                    <span className="font-display font-bold text-[#4C5C2D]">OPTIMAL STATE</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 text-[#FF4757]" />
                    <span className="font-display font-bold text-[#FF4757]">ACTION REQUIRED</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 my-6">
            
            {/* Algorithm Info */}
            <div className="lg:col-span-5 p-5 rounded-sm bg-[#F5F6F0] border border-[#1B0C0C]">
              <div className="flex items-center gap-2 mb-3 text-[#1B0C0C] font-display font-extrabold text-sm">
                <GitBranch className="w-4 h-4 text-[#1B0C0C]" />
                <span>Optimization Logic</span>
              </div>
              <p className="text-xs text-[#313E17] font-medium leading-relaxed mb-4">
                The ESP32 runs a brute-force approach. For 3 relays, there are 2³ = 8 possible states. It simulates connecting loads according to each state, computes the theoretical IEEE 112 VU% for each, and selects the one closest to 0%.
              </p>
              
              <div className="flex flex-col gap-2">
                <div className="p-3 rounded-sm bg-[#FFFFFF] border border-[#1B0C0C] text-[11px] font-mono flex justify-between items-center">
                  <span className="text-[#313E17] font-bold">Highest Phase:</span>
                  <strong className="text-[#FF4757] text-sm">{recommendation.highestVoltagePhase} ({recommendation.highestVoltage}V)</strong>
                </div>
                <div className="p-3 rounded-sm bg-[#FFFFFF] border border-[#1B0C0C] text-[11px] font-mono flex justify-between items-center">
                  <span className="text-[#313E17] font-bold">Lowest Phase:</span>
                  <strong className="text-[#FFB800] text-sm">{recommendation.lowestVoltagePhase} ({recommendation.lowestVoltage}V)</strong>
                </div>
              </div>
            </div>

            {/* AI Autonomous Proposed Solution */}
            <div className="lg:col-span-7 p-5 rounded-sm bg-[#F5F6F0] border border-[#1B0C0C] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-[#1B0C0C] font-display font-extrabold text-sm">
                    <Zap className="w-4 h-4 text-[#1B0C0C]" />
                    <span>Algorithm Execution</span>
                  </div>
                  <span className="text-[10px] font-mono text-[#313E17] font-bold">Brute-Force + IEEE 112</span>
                </div>

                {/* Progress Bar for configs */}
                <div className="mb-4">
                  <div className="flex justify-between text-[10px] font-mono font-bold text-[#1B0C0C] mb-1">
                    <span>Configurations Tested: {isExecuting ? '7' : recommendation.configurationsTested}/8</span>
                    <span>{isExecuting ? '87%' : '100%'}</span>
                  </div>
                  <div className="w-full h-2 bg-[#FFFFFF] border border-[#1B0C0C] rounded-none overflow-hidden relative">
                    <div 
                      className={`h-full bg-[#1B0C0C] ${isExecuting ? 'w-[87%] animate-pulse' : 'w-full'}`}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Migration Phase Flow Graphic */}
              <div className="flex items-center justify-center gap-4 py-4 bg-[#FFFFFF] rounded-sm border border-[#1B0C0C] mt-2 font-mono text-sm font-bold">
                <div className="flex items-center gap-2 text-[#1B0C0C]">
                  <span className="w-8 h-8 rounded-sm bg-[#FFDE42] border-2 border-[#1B0C0C] flex items-center justify-center text-lg">
                    {recommendation.fromPhase}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[#1B0C0C]">
                  <ArrowRight className="w-5 h-5 stroke-[2.5]" />
                  <span className="text-[10px] uppercase font-extrabold text-[#4C5C2D] tracking-wider px-2 py-1 bg-[#F5F6F0] rounded-sm border border-[#1B0C0C]">
                    Shift Load
                  </span>
                  <ArrowRight className="w-5 h-5 stroke-[2.5]" />
                </div>

                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-sm bg-[#313E17] text-[#FFFFFF] border-2 border-[#1B0C0C] flex items-center justify-center text-lg">
                    {recommendation.toPhase}
                  </span>
                </div>
              </div>
              
              <div className="mt-3 text-center">
                <span className="text-[11px] font-mono font-bold text-[#4C5C2D]">
                  Best VU% Found: {recommendation.bestVuFound}% (Config 6)
                </span>
              </div>
            </div>

          </div>

        </div>
      </ElectricBorder>
    </div>
  );
};

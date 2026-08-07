import React from 'react';
import { Zap, AlertTriangle, Loader2 } from 'lucide-react';
import { BeforeAfterSnapshot } from '../types';
import ElectricBorder from './ElectricBorder';

interface ControlPanelProps {
  onCreateUnbalance: () => void;
  onAutoBalance: () => void;
  isBalancing: boolean;
  isBalanced: boolean;
  beforeAfter: BeforeAfterSnapshot | null;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  onCreateUnbalance,
  onAutoBalance,
  isBalancing,
  isBalanced,
  beforeAfter,
}) => {
  return (
    <ElectricBorder color="#FFDE42" borderRadius={4}>
      <div className="bg-[#FFFFFF] rounded-sm p-6 border border-[#1B0C0C] shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#1B0C0C] mb-5">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#FFDE42] border border-[#1B0C0C] rounded-sm">
              <Zap className="w-4 h-4 text-[#1B0C0C] stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-display font-extrabold text-sm text-[#1B0C0C]">
                Interactive Control Panel
              </h3>
              <p className="text-[11px] text-[#313E17] font-mono font-bold">
                Demo Controls • ESP32 Phase Balancer
              </p>
            </div>
          </div>
        </div>

        {/* Two Buttons */}
        <div className="grid grid-cols-2 gap-4 mb-5">
          {/* Create Unbalance Button */}
          <button
            onClick={onCreateUnbalance}
            disabled={isBalancing}
            className={`flex flex-col items-center justify-center gap-3 p-5 rounded-sm border-2 transition-all cursor-pointer group ${
              isBalancing
                ? 'opacity-50 cursor-not-allowed border-[#1B0C0C] bg-[#F5F6F0]'
                : 'border-[#1B0C0C] bg-[#F5F6F0] hover:bg-[#FFDE42]/20 hover:border-[#FFDE42] active:scale-[0.98]'
            }`}
          >
            <div className="w-12 h-12 rounded-sm bg-[#1B0C0C] flex items-center justify-center group-hover:bg-[#313E17] transition-colors">
              <AlertTriangle className="w-6 h-6 text-[#FFDE42] stroke-[2.5]" />
            </div>
            <span className="text-sm font-display font-extrabold text-[#1B0C0C]">
              Create Unbalance
            </span>
            <span className="text-[10px] text-[#313E17] font-mono font-bold text-center">
              Move all loads → Phase A
            </span>
          </button>

          {/* Auto Balance Button */}
          <button
            onClick={onAutoBalance}
            disabled={isBalancing || isBalanced}
            className={`flex flex-col items-center justify-center gap-3 p-5 rounded-sm border-2 transition-all cursor-pointer group ${
              isBalancing
                ? 'border-[#FFDE42] bg-[#FFDE42]/20 animate-pulse cursor-wait'
                : isBalanced
                ? 'border-[#4C5C2D] bg-[#4C5C2D]/10 cursor-default'
                : 'border-[#1B0C0C] bg-[#F5F6F0] hover:bg-[#4C5C2D]/10 hover:border-[#4C5C2D] active:scale-[0.98]'
            }`}
          >
            <div className={`w-12 h-12 rounded-sm flex items-center justify-center transition-colors ${
              isBalanced ? 'bg-[#4C5C2D]' : 'bg-[#313E17] group-hover:bg-[#4C5C2D]'
            }`}>
              {isBalancing ? (
                <Loader2 className="w-6 h-6 text-[#FFDE42] animate-spin" />
              ) : (
                <Zap className="w-6 h-6 text-[#FFDE42] stroke-[2.5]" />
              )}
            </div>
            <span className="text-sm font-display font-extrabold text-[#1B0C0C]">
              {isBalancing ? 'Balancing...' : isBalanced ? 'Balanced ✓' : 'Auto Balance'}
            </span>
            <span className="text-[10px] text-[#313E17] font-mono font-bold text-center">
              {isBalancing
                ? 'Testing 8 configurations...'
                : isBalanced
                ? 'VU% within IEEE 112 limit'
                : 'Run brute-force optimizer'}
            </span>
          </button>
        </div>

        {/* Balancing Progress Indicator */}
        {isBalancing && (
          <div className="p-3 rounded-sm bg-[#FFDE42]/10 border border-[#FFDE42] mb-4 flex items-center gap-3">
            <Loader2 className="w-4 h-4 text-[#1B0C0C] animate-spin flex-shrink-0" />
            <div>
              <span className="text-xs font-display font-extrabold text-[#1B0C0C] block">
                Balancing in progress...
              </span>
              <span className="text-[10px] font-mono font-bold text-[#313E17]">
                Algorithm testing all 8 relay configurations
              </span>
            </div>
          </div>
        )}

        {/* Before/After Banner */}
        {beforeAfter && !isBalancing && (
          <div className="p-4 rounded-sm bg-[#4C5C2D]/10 border border-[#4C5C2D]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-display font-extrabold text-[#1B0C0C]">
                Balancing Result
              </span>
              <span className="text-[10px] font-mono font-bold text-[#4C5C2D]">
                {beforeAfter.reductionPercent.toFixed(1)}% reduction
              </span>
            </div>
            <div className="flex items-center justify-center gap-4 font-mono">
              <div className="text-center">
                <span className="text-[10px] text-[#313E17] font-bold block">Before</span>
                <span className="text-2xl font-extrabold text-[#1B0C0C]">
                  {beforeAfter.vuBefore.toFixed(1)}%
                </span>
              </div>
              <span className="text-xl text-[#1B0C0C] font-extrabold">→</span>
              <div className="text-center">
                <span className="text-[10px] text-[#4C5C2D] font-bold block">After</span>
                <span className="text-2xl font-extrabold text-[#4C5C2D]">
                  {beforeAfter.vuAfter.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Info Text */}
        <p className="text-[11px] text-[#313E17] font-medium leading-relaxed mt-4 pt-3 border-t border-[#1B0C0C]">
          'Create Unbalance' simulates a scenario where all loads concentrate on one phase — as
          happens when too many solar inverters connect to the same phase. 'Auto Balance' triggers
          the algorithm, which evaluates all configurations and applies the optimal load
          distribution.
        </p>
      </div>
    </ElectricBorder>
  );
};

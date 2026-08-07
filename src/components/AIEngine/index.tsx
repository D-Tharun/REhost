'use client';

import React from 'react';
import { useGridState } from '../../hooks/useGridState';
import { motion } from 'framer-motion';
import { Phase } from '../../types/grid';

export default function AIEngine() {
  const {
    metrics, nodes, autoMode, savedLossesKwh,
    selectedNodeId, armedPhase, isArmed, isHolding,
    setSelectedNodeId, setArmedPhase,
    toggleArm, startHoldExecute, abortHoldExecute, executeMigration, toggleAutoMode
  } = useGridState();

  const healthScore = Math.max(0, Math.min(100, Math.round(100 - metrics.imbalancePct)));
  const selectedNode = nodes.find(n => n.id === selectedNodeId);
  const hasImbalance = metrics.imbalancePct > 12;

  const getHealthColor = () => {
    if (healthScore >= 80) return '#00E68A';
    if (healthScore >= 50) return '#FF9F1C';
    return '#FF4757';
  };

  const getHealthLabel = () => {
    if (healthScore >= 80) return 'Grid Balanced';
    if (healthScore >= 50) return 'Imbalance Detected';
    return 'Critical Imbalance';
  };

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (healthScore / 100) * circumference;

  const phaseOptions: Phase[] = ['PH_A', 'PH_B', 'PH_C'];
  const phaseColors: Record<string, string> = {
    PH_A: 'border-phase-a/40 text-phase-a bg-phase-a/10',
    PH_B: 'border-phase-b/40 text-phase-b bg-phase-b/10',
    PH_C: 'border-phase-c/40 text-phase-c bg-phase-c/10',
  };
  const phaseInactive = 'border-border-subtle text-text-tertiary bg-transparent hover:border-border-active';

  return (
    <div className="w-[360px] flex-shrink-0 flex flex-col gap-3 stagger-children">

      {/* ── 1. Grid Health (Premium circular status) ── */}
      <div className="rehost-card p-6 flex flex-col items-center animate-shimmer">
        <div className="relative w-[120px] h-[120px] mb-4">
          {/* Outer pulse ring */}
          <div className="absolute inset-[-6px] rounded-full border-2 opacity-20 animate-ring-pulse"
            style={{ borderColor: getHealthColor() }} />
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="7" />
            <circle cx="60" cy="60" r={radius} fill="none" stroke={getHealthColor()} strokeWidth="7"
              strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={dashOffset}
              className="transition-all duration-700 ease-out" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[32px] font-extrabold leading-none" style={{ color: getHealthColor() }}>
              {healthScore}
            </span>
            <span className="text-[9px] text-text-tertiary font-semibold tracking-widest mt-0.5">HEALTH</span>
          </div>
        </div>
        <span className="text-[14px] font-bold tracking-tight" style={{ color: getHealthColor() }}>
          {getHealthLabel()}
        </span>
        <div className="flex items-center gap-4 mt-2">
          <span className="text-[11px] text-text-tertiary">
            Imbalance <span className="font-mono font-semibold text-text-secondary">{metrics.imbalancePct.toFixed(1)}%</span>
          </span>
          <span className="w-px h-3 bg-border-subtle" />
          <span className="text-[11px] text-text-tertiary">
            Neutral <span className="font-mono font-semibold text-text-secondary">{metrics.iN.toFixed(1)}A</span>
          </span>
        </div>
      </div>

      {/* ── 2. AI Analysis (Scannable, not paragraphs) ── */}
      <div className="rehost-card-glow p-5">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-7 h-7 rounded-lg bg-accent/10 flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#00D4FF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a7 7 0 0 1 7 7c0 2.38-1.19 4.47-3 5.74V17a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1v-2.26C6.19 13.47 5 11.38 5 9a7 7 0 0 1 7-7z" />
              <line x1="9" y1="21" x2="15" y2="21" />
            </svg>
          </div>
          <h3 className="text-[14px] font-bold text-text-primary tracking-tight">AI Analysis</h3>
          {hasImbalance && (
            <span className="ml-auto px-2 py-0.5 rounded-md text-[9px] font-bold bg-warning-amber/12 text-warning-amber border border-warning-amber/20">
              ACTION NEEDED
            </span>
          )}
        </div>

        {hasImbalance && autoMode ? (
          <div className="space-y-3">
            {/* Key metrics - scannable rows */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-bg-elevated/50 rounded-lg px-3 py-2">
                <div className="text-[9px] text-text-tertiary font-medium mb-0.5">Overloaded</div>
                <div className="text-[13px] font-bold text-phase-c font-mono">Phase C • {Math.round(metrics.iC)}A</div>
              </div>
              <div className="bg-bg-elevated/50 rounded-lg px-3 py-2">
                <div className="text-[9px] text-text-tertiary font-medium mb-0.5">Underloaded</div>
                <div className="text-[13px] font-bold text-phase-b font-mono">Phase B • {Math.round(metrics.iB)}A</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-bg-elevated/50 rounded-lg px-3 py-2">
                <div className="text-[9px] text-text-tertiary font-medium mb-0.5">Recommended</div>
                <div className="text-[13px] font-bold text-accent">Move N_04 → B</div>
              </div>
              <div className="bg-bg-elevated/50 rounded-lg px-3 py-2">
                <div className="text-[9px] text-text-tertiary font-medium mb-0.5">Expected Result</div>
                <div className="text-[13px] font-bold text-energy-green">&lt; 8% imbalance</div>
              </div>
            </div>

            {/* Explanation */}
            <p className="text-[11px] text-text-tertiary leading-relaxed pt-1 border-t border-border-subtle">
              Industrial load ({nodes.find(n => n.id === 'N_04')?.baseKw.toFixed(1)} kW) on Phase C is causing {metrics.imbalancePct.toFixed(0)}% imbalance.
              Moving it to Phase B would save {metrics.copperLossesKw.toFixed(2)} kW in copper losses.
            </p>
          </div>
        ) : !autoMode ? (
          <div className="flex items-center gap-3 py-2">
            <div className="w-2 h-2 rounded-full bg-warning-amber animate-pulse" />
            <p className="text-[12px] text-text-secondary">Manual override active. AI recommendations bypassed.</p>
          </div>
        ) : (
          <div className="flex items-center gap-3 py-2">
            <div className="w-2 h-2 rounded-full bg-energy-green" />
            <p className="text-[12px] text-text-secondary">All phases balanced. No action required.</p>
          </div>
        )}
      </div>

      {/* ── 3. Relay Control (Apply Recommendation) ── */}
      <div className="rehost-card p-5 flex flex-col gap-3">
        <h3 className="text-[13px] font-bold text-text-primary tracking-tight">Optimization Control</h3>

        {/* Target */}
        <div className="flex items-center justify-between py-1">
          <span className="text-[11px] text-text-tertiary font-medium">Target Node</span>
          <span className="text-[12px] font-mono font-semibold text-text-primary">
            {selectedNode ? `${selectedNode.id} · ${selectedNode.classification.charAt(0) + selectedNode.classification.slice(1).toLowerCase()}` : 'Select a node'}
          </span>
        </div>

        {/* Current Phase */}
        <div className="flex items-center justify-between py-1">
          <span className="text-[11px] text-text-tertiary font-medium">Current Phase</span>
          <span className="text-[12px] font-mono font-semibold text-text-primary">
            {selectedNode ? selectedNode.phase.replace('PH_', 'Phase ') : '—'}
          </span>
        </div>

        {/* Phase pills */}
        <div className="flex items-center justify-between py-1">
          <span className="text-[11px] text-text-tertiary font-medium">Target Phase</span>
          <div className="flex gap-2">
            {phaseOptions.map(ph => {
              const isDisabled = !selectedNode || selectedNode.phase === ph;
              const isActive = armedPhase === ph;
              return (
                <button key={ph} type="button" disabled={isDisabled}
                  onClick={() => setArmedPhase(ph)}
                  className={`px-3 py-1 rounded-lg border text-[11px] font-bold transition-all duration-150
                    disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer
                    ${isActive ? phaseColors[ph] : phaseInactive}`}>
                  {ph.replace('PH_', '')}
                </button>
              );
            })}
          </div>
        </div>

        {/* Execute / Apply Button */}
        <button
          type="button"
          disabled={!isArmed && (!selectedNodeId || !armedPhase)}
          onClick={isArmed ? undefined : toggleArm}
          onMouseDown={isArmed ? startHoldExecute : undefined}
          onMouseUp={isArmed ? abortHoldExecute : undefined}
          onMouseLeave={isArmed ? abortHoldExecute : undefined}
          onTouchStart={isArmed ? startHoldExecute : undefined}
          onTouchEnd={isArmed ? abortHoldExecute : undefined}
          className={`relative w-full py-3 mt-1 rounded-xl text-[13px] font-bold transition-all duration-200 overflow-hidden
            disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer
            ${isArmed
              ? 'bg-warning-amber/12 border border-warning-amber/30 text-warning-amber'
              : 'bg-accent/12 border border-accent/25 text-accent hover:bg-accent/18 hover:border-accent/40'
            }`}
        >
          <span className="relative z-10">
            {isArmed ? (isHolding ? 'Optimizing...' : 'Hold to Confirm') : 'Optimize Grid'}
          </span>
          {isHolding && (
            <motion.div
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 1.5, ease: 'linear' }}
              className="absolute left-0 top-0 bottom-0 bg-energy-green/20 z-0 rounded-xl"
            />
          )}
        </button>

        {/* Auto / Manual */}
        <button type="button" onClick={toggleAutoMode}
          className="w-full py-2 rounded-lg border border-border-subtle text-[10px] font-semibold text-text-tertiary
            hover:border-border-active hover:text-text-secondary transition-all duration-150 cursor-pointer tracking-wide uppercase">
          {autoMode ? 'Switch to Manual' : 'Enable AI Auto-Balance'}
        </button>
      </div>

    </div>
  );
}

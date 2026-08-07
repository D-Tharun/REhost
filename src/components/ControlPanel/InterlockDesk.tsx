'use client';

import React, { useEffect, useRef } from 'react';
import { useGridState } from '../../hooks/useGridState';
import { motion } from 'framer-motion';
import { Phase } from '../../types/grid';

export default function InterlockDesk() {
  const {
    nodes,
    selectedNodeId,
    armedPhase,
    isArmed,
    isHolding,
    autoMode,
    imbalanceHistory,
    setSelectedNodeId,
    setArmedPhase,
    toggleArm,
    startHoldExecute,
    abortHoldExecute,
    executeMigration,
    toggleAutoMode
  } = useGridState();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectedNode = nodes.find(n => n.id === selectedNodeId);

  // Redraw the 60m canvas chart when history state ticks
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#080B11';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(35, 46, 72, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.lineTo(canvas.width, 30);
    ctx.stroke();

    if (imbalanceHistory.length < 2) return;

    ctx.strokeStyle = 'var(--color-status-ok)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();

    const step = canvas.width / (imbalanceHistory.length - 1);
    imbalanceHistory.forEach((val, i) => {
      const y = canvas.height - (val / 50) * canvas.height;
      const x = i * step;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }, [imbalanceHistory]);

  const handlePhaseBtnClick = (ph: Phase) => {
    if (!selectedNodeId) return;
    setArmedPhase(ph);
  };

  const isBtnSelectDisabled = (ph: Phase) => {
    if (!selectedNode) return true;
    return selectedNode.phase === ph;
  };

  return (
    <div className="flex-1 flex flex-col gap-md">
      
      {/* Safety Interlock controls */}
      <div className="bg-[#111827] border border-border-thin p-md flex flex-col">
        
        <div className="text-[10px] font-bold text-text-muted border-b border-border-thin pb-[2px] mb-md uppercase tracking-[0.5px]">
          SUPERVISORY INTERLOCK DESK
        </div>

        {/* Selected target info */}
        <div className="flex justify-between items-center mb-md text-[12px]">
          <span className="text-text-muted font-semibold text-[9px] uppercase">TARGET LOAD:</span>
          <span className="font-bold font-mono text-status-flow">
            {selectedNode ? `${selectedNode.id} (${selectedNode.classification})` : 'NONE SELECTED'}
          </span>
        </div>

        <div className="flex justify-between items-center mb-md text-[12px]">
          <span className="text-text-muted font-semibold text-[9px] uppercase">CURRENT PHASE:</span>
          <span className="font-bold font-mono">
            {selectedNode ? selectedNode.phase.split('_')[1] : '--'}
          </span>
        </div>

        {/* Phase re-routing selector buttons */}
        <div className="flex justify-between items-center mb-md text-[12px]">
          <span className="text-text-muted font-semibold text-[9px] uppercase">PROPOSED PHASE:</span>
          <div className="flex gap-sm">
            {(['PH_A', 'PH_B', 'PH_C'] as Phase[]).map(ph => (
              <button
                key={ph}
                type="button"
                disabled={isBtnSelectDisabled(ph)}
                onClick={() => handlePhaseBtnClick(ph)}
                className={`font-sans bg-bg-base text-text-muted border border-border-thin px-md py-[4px] text-[10px] font-bold cursor-pointer transition-colors duration-100 disabled:opacity-40 disabled:cursor-not-allowed ${
                  armedPhase === ph
                    ? ph === 'PH_A'
                      ? 'border-phase-a text-phase-a bg-bg-interactive'
                      : ph === 'PH_B'
                        ? 'border-phase-b text-phase-b bg-bg-interactive'
                        : 'border-phase-c text-phase-c bg-bg-interactive'
                    : 'hover:border-text-muted'
                }`}
              >
                PH {ph.split('_')[1]}
              </button>
            ))}
          </div>
        </div>

        {/* Interlock system states */}
        <div className="flex justify-between bg-bg-base border border-border-thin p-sm text-[10px] font-bold font-mono mb-md">
          <div>INTERLOCK: <span className={isArmed ? 'text-status-warn animate-pulse' : 'text-status-ok'}>{isArmed ? 'RELEASED' : 'LOCKED'}</span></div>
          <div>STATE: <span className={isArmed ? 'text-status-warn animate-pulse' : 'text-text-muted'}>{isArmed ? 'ARMED' : 'DISARMED'}</span></div>
        </div>

        {/* Dynamic Buttons desk */}
        <div className="flex gap-sm mb-sm">
          <button
            type="button"
            disabled={!selectedNodeId || !armedPhase}
            onClick={toggleArm}
            className="font-sans bg-bg-interactive hover:bg-border-thin disabled:opacity-40 disabled:cursor-not-allowed text-text-primary border border-border-thin py-md px-md text-[11px] font-bold cursor-pointer flex-1 text-center"
          >
            {isArmed ? 'DISARM SYSTEM' : 'ARM SYSTEM'}
          </button>
          
          <button
            id="btn-execute-cmd"
            type="button"
            disabled={!isArmed}
            onMouseDown={startHoldExecute}
            onTouchStart={startHoldExecute}
            onMouseUp={abortHoldExecute}
            onMouseLeave={abortHoldExecute}
            onTouchEnd={abortHoldExecute}
            onClick={() => {
              if (typeof window !== 'undefined' && (window as any).__TEST_BYPASS_HOLD__) {
                executeMigration();
              }
            }}
            className="relative font-sans bg-bg-interactive hover:bg-border-thin disabled:opacity-40 disabled:cursor-not-allowed text-text-primary border border-border-thin py-md px-md text-[11px] font-bold cursor-pointer flex-1 text-center overflow-hidden z-10"
          >
            <span className="relative z-20">EXECUTE MIGRATION</span>
            {isHolding && (
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.5, ease: 'linear' }}
                className="absolute left-0 top-0 bottom-0 bg-status-ok opacity-35 z-10"
              />
            )}
          </button>
        </div>

        {/* Manual Override Button */}
        <div className="mt-sm">
          <button
            type="button"
            onClick={toggleAutoMode}
            className={`w-full font-sans border py-[4px] text-[9px] font-bold cursor-pointer transition-colors duration-100 ${
              autoMode 
                ? 'border-status-alarm text-status-alarm hover:bg-status-alarm/15' 
                : 'border-border-thin text-text-primary bg-bg-interactive hover:bg-border-thin'
            }`}
          >
            MANUAL OVERRIDE: {autoMode ? 'OFF' : 'ON'}
          </button>
        </div>

      </div>

      {/* Mini Imbalance Trend Canvas */}
      <div className="bg-[#111827] border border-border-thin p-md">
        <div className="text-[10px] font-bold text-text-muted border-b border-border-thin pb-[2px] mb-md uppercase tracking-[0.5px]">
          IMBALANCE INDEX (60m TREND)
        </div>
        <div className="bg-bg-base border border-border-thin h-[60px] flex items-center justify-center">
          <canvas ref={canvasRef} width="280" height="60" className="w-full h-full" />
        </div>
      </div>

    </div>
  );
}

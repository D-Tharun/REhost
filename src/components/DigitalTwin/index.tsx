'use client';

import React, { useEffect, useRef } from 'react';
import { useGridState } from '../../hooks/useGridState';
import ConsumerNode from './ConsumerNode';
import { gsap } from 'gsap';

export default function DigitalTwin() {
  const { nodes, metrics, selectedNodeId, setSelectedNodeId, armedPhase, isArmed } = useGridState();

  const flowRefA = useRef<SVGPathElement | null>(null);
  const flowRefB = useRef<SVGPathElement | null>(null);
  const flowRefC = useRef<SVGPathElement | null>(null);
  const flowRefN = useRef<SVGPathElement | null>(null);
  const particlesRef = useRef<SVGGElement | null>(null);

  const NODE_X: Record<string, number> = { N_01: 300, N_02: 480, N_03: 660, N_04: 840 };
  const PHASE_Y: Record<string, number> = { PH_A: 105, PH_B: 145, PH_C: 185, PH_N: 215 };

  // Animate flow lines
  useEffect(() => {
    const animateLine = (el: SVGPathElement | null, amps: number) => {
      if (!el) return;
      gsap.killTweensOf(el);
      if (amps < 2) {
        gsap.set(el, { strokeDashoffset: 0, opacity: 0.06 });
        return;
      }
      const duration = Math.max(0.4, Math.min(2.5, 30 / amps));
      gsap.set(el, { opacity: 0.8 });
      gsap.to(el, { strokeDashoffset: -24, repeat: -1, ease: 'none', duration });
    };
    animateLine(flowRefA.current, metrics.iA);
    animateLine(flowRefB.current, metrics.iB);
    animateLine(flowRefC.current, metrics.iC);
    animateLine(flowRefN.current, metrics.iN);
  }, [metrics.iA, metrics.iB, metrics.iC, metrics.iN]);

  // Animate energy particles along the phase lines
  useEffect(() => {
    if (!particlesRef.current) return;
    const g = particlesRef.current;
    // Clear existing particles
    while (g.firstChild) g.removeChild(g.firstChild);

    const phases = [
      { y: 105, color: '#FF4757', amps: metrics.iA },
      { y: 145, color: '#FFB800', amps: metrics.iB },
      { y: 185, color: '#3B82F6', amps: metrics.iC },
    ];

    phases.forEach(ph => {
      if (ph.amps < 5) return;
      const count = Math.min(4, Math.floor(ph.amps / 15));
      for (let i = 0; i < count; i++) {
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cy', String(ph.y));
        circle.setAttribute('r', '2.5');
        circle.setAttribute('fill', ph.color);
        circle.setAttribute('opacity', '0');
        g.appendChild(circle);

        const speed = Math.max(1.5, 4 - ph.amps / 30);
        gsap.fromTo(circle,
          { attr: { cx: 195 }, opacity: 0 },
          {
            attr: { cx: 920 }, opacity: 0.7, duration: speed,
            repeat: -1, delay: i * (speed / count),
            ease: 'none',
            onRepeat: () => gsap.set(circle, { opacity: 0 }),
            onStart: () => gsap.to(circle, { opacity: 0.7, duration: 0.3 }),
          }
        );
      }
    });

    return () => { while (g.firstChild) g.removeChild(g.firstChild); };
  }, [metrics.iA, metrics.iB, metrics.iC]);

  return (
    <div className="flex-1 rehost-card-glow overflow-hidden flex flex-col min-w-0">
      {/* Section Header */}
      <div className="px-6 pt-5 pb-3 flex items-center justify-between">
        <div>
          <h2 className="text-[16px] font-bold text-text-primary tracking-tight">Digital Twin</h2>
          <p className="text-[11px] text-text-tertiary mt-1">Interactive feeder topology • Click nodes to inspect</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-energy-green/8 border border-energy-green/15">
          <span className="inline-block w-2 h-2 rounded-full bg-energy-green animate-pulse" />
          <span className="text-[10px] text-energy-green font-semibold tracking-wide">LIVE</span>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="flex-1 flex items-center justify-center px-4 pb-4 overflow-hidden">
        <svg viewBox="0 0 1000 340" className="w-full h-full max-h-full">
          <defs>
            {/* Glow filters */}
            <filter id="glow-a" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="glow-b" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="glow-c" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="node-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            {/* Subtle grid pattern */}
            <pattern id="grid-dots" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="12" cy="12" r="0.4" fill="rgba(255,255,255,0.04)" />
            </pattern>
          </defs>

          {/* Background */}
          <rect width="100%" height="100%" fill="#0D1A2A" rx="12" />
          <rect width="100%" height="100%" fill="url(#grid-dots)" rx="12" />

          {/* ── Transformer Block ── */}
          <g transform="translate(55, 70)">
            <rect x="0" y="0" width="125" height="160" rx="14"
              fill="#122033" stroke="rgba(0,212,255,0.1)" strokeWidth="1" />
            {/* Label */}
            <text x="62" y="26" textAnchor="middle" className="text-[10px] font-semibold" fill="#8B9DB8">
              TRANSFORMER
            </text>
            {/* Winding symbol */}
            <circle cx="50" cy="65" r="17" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />
            <circle cx="75" cy="65" r="17" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />
            {/* Load value */}
            <text x="62" y="115" textAnchor="middle" className="text-[24px] font-bold font-mono" fill="#EDF2F7">
              {metrics.transLoadPct.toFixed(0)}
              <tspan className="text-[12px]" fill="#8B9DB8">%</tspan>
            </text>
            <text x="62" y="132" textAnchor="middle" className="text-[8px] font-semibold" fill="#4A6078">LOAD</text>
            {/* Load bar */}
            <rect x="18" y="142" width="90" height="4" rx="2" fill="rgba(255,255,255,0.04)" />
            <rect x="18" y="142" width={Math.min(90, (metrics.transLoadPct / 100) * 90)} height="4" rx="2"
              fill={metrics.transLoadPct > 80 ? '#FF4757' : metrics.transLoadPct > 60 ? '#FF9F1C' : '#00E68A'}
              style={{ transition: 'width 0.6s ease' }} />
          </g>

          {/* ── Static Phase Lines (tracks) ── */}
          <line x1="190" y1="105" x2="920" y2="105" stroke="#FF4757" strokeWidth="1.5" opacity="0.06" />
          <line x1="190" y1="145" x2="920" y2="145" stroke="#FFB800" strokeWidth="1.5" opacity="0.06" />
          <line x1="190" y1="185" x2="920" y2="185" stroke="#3B82F6" strokeWidth="1.5" opacity="0.06" />
          <line x1="190" y1="215" x2="920" y2="215" stroke="#4A6078" strokeWidth="1" opacity="0.04" />

          {/* ── Animated Flow Lines ── */}
          <path ref={flowRefA} d="M 190,105 L 920,105" strokeDasharray="6,6" stroke="#FF4757" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0" filter="url(#glow-a)" />
          <path ref={flowRefB} d="M 190,145 L 920,145" strokeDasharray="6,6" stroke="#FFB800" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0" filter="url(#glow-b)" />
          <path ref={flowRefC} d="M 190,185 L 920,185" strokeDasharray="6,6" stroke="#3B82F6" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0" filter="url(#glow-c)" />
          <path ref={flowRefN} d="M 190,215 L 920,215" strokeDasharray="4,6" stroke="#4A6078" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0" />

          {/* ── Energy Particles (animated via GSAP) ── */}
          <g ref={particlesRef} />

          {/* ── Phase Labels ── */}
          <text x="198" y="101" className="text-[8px] font-bold font-mono" fill="#FF4757" opacity="0.7">L1</text>
          <text x="198" y="141" className="text-[8px] font-bold font-mono" fill="#FFB800" opacity="0.7">L2</text>
          <text x="198" y="181" className="text-[8px] font-bold font-mono" fill="#3B82F6" opacity="0.7">L3</text>
          <text x="198" y="211" className="text-[8px] font-mono" fill="#4A6078" opacity="0.5">N</text>

          {/* ── Consumer Nodes with Drop Lines ── */}
          {nodes.map(node => {
            const x = NODE_X[node.id];
            const isTarget = selectedNodeId === node.id;
            const drawPhase = (isTarget && isArmed && armedPhase) ? armedPhase : node.phase;
            const phaseY = PHASE_Y[drawPhase];
            const phaseColor = drawPhase === 'PH_A' ? '#FF4757' : drawPhase === 'PH_B' ? '#FFB800' : '#3B82F6';

            return (
              <g key={node.id}>
                {/* Drop line */}
                <line x1={x} y1={phaseY} x2={x} y2={245}
                  stroke={phaseColor} strokeWidth="1.5" opacity="0.35"
                  strokeDasharray={isTarget && isArmed ? '4,3' : 'none'}
                  className="transition-all duration-500" />
                {/* Connection node on busbar */}
                <circle cx={x} cy={phaseY} r="4" fill={phaseColor} opacity="0.9" className="transition-all duration-500" />
                {/* Selection glow */}
                {isTarget && (
                  <circle cx={x} cy={phaseY} r="8" fill="none" stroke={phaseColor} strokeWidth="1.5" opacity="0.3" filter="url(#node-glow)" />
                )}
                {/* Consumer card */}
                <ConsumerNode node={node} x={x} y={250} selected={isTarget} onClick={() => setSelectedNodeId(node.id)} />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

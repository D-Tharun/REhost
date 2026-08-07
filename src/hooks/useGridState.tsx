'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { GridNode, GridMetrics, AlarmEvent, Phase } from '../types/grid';
import { useTelemetryQuery } from './useTelemetryQuery';

interface GridStateContextProps {
  nodes: GridNode[];
  metrics: GridMetrics;
  alarms: AlarmEvent[];
  autoMode: boolean;
  selectedNodeId: string | null;
  armedPhase: Phase | null;
  isArmed: boolean;
  isHolding: boolean;
  savedLossesKwh: number;
  savedCo2Kg: number;
  transLifetimeExtPct: number;
  reHostingCapPct: number;
  imbalanceHistory: number[];
  setSelectedNodeId: (id: string | null) => void;
  setArmedPhase: (ph: Phase | null) => void;
  toggleArm: () => void;
  startHoldExecute: () => void;
  abortHoldExecute: () => void;
  executeMigration: () => void;
  toggleAutoMode: () => void;
  ackAlarm: (code: string) => void;
  logEvent: (level: 'WARN' | 'CRIT' | 'INFO', desc: string, triggerFlash?: boolean) => void;
}

const GridStateContext = createContext<GridStateContextProps | undefined>(undefined);

const R_OHM = 0.045; // Resistance
const V_NOMINAL = 230.0;
const Z_IMPEDANCE = 0.38;

export function GridStateProvider({ children }: { children: React.ReactNode }) {
  const { data: initialNodes, isLoading } = useTelemetryQuery();
  
  const [nodes, setNodes] = useState<GridNode[]>([]);
  const [autoMode, setAutoMode] = useState<boolean>(true);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [armedPhase, setArmedPhase] = useState<Phase | null>(null);
  const [isArmed, setIsArmed] = useState<boolean>(false);
  const [isHolding, setIsHolding] = useState<boolean>(false);
  
  // Historical impacts
  const [savedLossesKwh, setSavedLossesKwh] = useState(31.18);
  const [savedCo2Kg, setSavedCo2Kg] = useState(23.38);
  const [transLifetimeExtPct, setTransLifetimeExtPct] = useState(4.1);
  const [reHostingCapPct, setReHostingCapPct] = useState(18.0);
  
  const [imbalanceHistory, setImbalanceHistory] = useState<number[]>([21.4, 23.8, 26.2, 28.5, 29.8, 29.5]);
  const [alarms, setAlarms] = useState<AlarmEvent[]>([]);

  const holdTimerRef = useRef<NodeJS.Timeout | null>(null);
  const loggedAlarmCodesRef = useRef<Set<string>>(new Set());

  // Helper log event
  const logEvent = useCallback((level: 'WARN' | 'CRIT' | 'INFO', desc: string, triggerFlash = false) => {
    const timestamp = new Date().toLocaleTimeString() + `.${String(new Date().getMilliseconds()).padStart(3, '0')}`;
    const newAlarm: AlarmEvent = {
      code: `EVT_${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
      desc,
      level,
      timestamp,
      acknowledged: !triggerFlash
    };
    setAlarms(prev => [newAlarm, ...prev].slice(0, 100)); // Cap at 100 elements
  }, []);

  // Sync React Query initial state
  useEffect(() => {
    if (initialNodes) {
      setNodes(initialNodes);
      logEvent('INFO', 'ALL GRID SENSOR UNITS COMM LINK ONLINE. TELEMETRY ACTIVE.', false);
    }
  }, [initialNodes, logEvent]);

  // Solver calculations
  const calculateMetrics = useCallback((nodesList: GridNode[]): GridMetrics => {
    let pA = 0, pB = 0, pC = 0;
    let qA = 0, qB = 0, qC = 0;

    nodesList.forEach(node => {
      if (node.relayStatus !== 'CLOSED') return;
      const netKw = node.baseKw - node.pvGenKw;
      const netKvar = node.baseKvar;
      
      if (node.phase === 'PH_A') { pA += netKw; qA += netKvar; }
      else if (node.phase === 'PH_B') { pB += netKw; qB += netKvar; }
      else if (node.phase === 'PH_C') { pC += netKw; qC += netKvar; }
    });

    const iA = Math.max(0, (pA * 1000) / V_NOMINAL);
    const iB = Math.max(0, (pB * 1000) / V_NOMINAL);
    const iC = Math.max(0, (pC * 1000) / V_NOMINAL);

    const vA = V_NOMINAL - (pA * Z_IMPEDANCE);
    const vB = V_NOMINAL - (pB * Z_IMPEDANCE);
    const vC = V_NOMINAL - (pC * Z_IMPEDANCE);

    // Vector Neutral current summation
    const iax = iA;
    const iay = 0;
    const ibx = iB * -0.5;
    const iby = iB * -0.866;
    const icx = iC * -0.5;
    const icy = iC * 0.866;

    const inx = iax + ibx + icx;
    const iny = iay + iby + icy;
    const iN = Math.sqrt(inx*inx + iny*iny);

    const iAvg = (iA + iB + iC) / 3;
    let imbalancePct = 0;
    if (iAvg > 0) {
      const maxDev = Math.max(Math.abs(iA - iAvg), Math.abs(iB - iAvg), Math.abs(iC - iAvg));
      imbalancePct = (maxDev / iAvg) * 100;
    }

    const copperLossesKw = (R_OHM * (iA*iA + iB*iB + iC*iC + iN*iN)) / 1000;

    const totalKw = pA + pB + pC;
    const totalKvar = qA + qB + qC;
    const totalKva = Math.sqrt(totalKw*totalKw + totalKvar*totalKvar);
    const transLoadPct = (totalKva / 250.0) * 100;

    const tempOil = 32.0 + (transLoadPct * 0.35) + (iN * 0.45);
    const tempWind = tempOil + 6.0 + (transLoadPct * 0.12);

    return {
      iA, iB, iC, iN,
      vA, vB, vC,
      totalKw, totalKva,
      imbalancePct,
      copperLossesKw,
      transLoadPct,
      tempOil, tempWind
    };
  }, []);

  const currentMetrics = calculateMetrics(nodes);

  // Monitor grid thresholds for alarms
  useEffect(() => {
    if (nodes.length === 0) return;
    
    // Check for alerts
    const activeAlarms: { code: string; desc: string; level: 'WARN' | 'CRIT' }[] = [];
    if (currentMetrics.imbalancePct > 25.0) {
      activeAlarms.push({ code: 'ALM_IMB_CRIT', desc: `CRITICAL CURRENT IMBALANCE: ${currentMetrics.imbalancePct.toFixed(1)}%`, level: 'CRIT' });
    } else if (currentMetrics.imbalancePct > 12.0) {
      activeAlarms.push({ code: 'ALM_IMB_WARN', desc: `HEAVY FEEDER UNBALANCE DETECTED: ${currentMetrics.imbalancePct.toFixed(1)}%`, level: 'WARN' });
    }

    if (currentMetrics.vC < 216.0) {
      activeAlarms.push({ code: 'ALM_VSAG_C', desc: `VOLTAGE SAG PHASE L3 (C): ${currentMetrics.vC.toFixed(1)}V`, level: 'CRIT' });
    }

    if (currentMetrics.iN > 25.0) {
      activeAlarms.push({ code: 'ALM_IN_HIGH', desc: `EXCESSIVE NEUTRAL RETURNING CURRENT: ${currentMetrics.iN.toFixed(1)}A`, level: 'CRIT' });
    }

    // Trigger alerts that are not already logged (using ref to avoid re-render loop)
    activeAlarms.forEach(alert => {
      if (!loggedAlarmCodesRef.current.has(alert.code)) {
        loggedAlarmCodesRef.current.add(alert.code);
        logEvent(alert.level, `${alert.code} | ${alert.desc}`, true);
      }
    });

    // Clear logged codes for alarms that are no longer active
    const activeCodes = new Set(activeAlarms.map(a => a.code));
    loggedAlarmCodesRef.current.forEach(code => {
      if (!activeCodes.has(code)) {
        loggedAlarmCodesRef.current.delete(code);
      }
    });
  }, [currentMetrics, nodes, logEvent]);

  // Telemetry loop: run swings and update stats every 1500ms
  useEffect(() => {
    if (nodes.length === 0) return;

    const interval = setInterval(() => {
      setNodes(prevNodes => {
        const nextNodes = prevNodes.map(node => {
          const noise = (Math.random() - 0.5) * 0.15;
          return {
            ...node,
            baseKw: node.baseKw > 0 ? Math.max(1.0, node.baseKw + noise) : 0,
            pvGenKw: node.pvGenKw > 0 ? Math.max(5.0, node.pvGenKw + noise) : 0
          };
        });

        // Track rolling imbalance history
        const nextMetrics = calculateMetrics(nextNodes);
        setImbalanceHistory(hist => [...hist, nextMetrics.imbalancePct].slice(-10));

        return nextNodes;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [nodes.length, calculateMetrics]);

  // Acknowledge alarm callback
  const ackAlarm = useCallback((code: string) => {
    setAlarms(prev => prev.map(al => al.code === code ? { ...al, acknowledged: true } : al));
  }, []);

  const toggleAutoMode = useCallback(() => {
    setAutoMode(prev => {
      logEvent('INFO', prev ? 'AI AUTOMATIC FEEDER LOOP BYPASSED. OPERATOR CONTROL ENGAGED.' : 'AI AUTOMATIC GRID OPTIMIZER LOADED.', false);
      return !prev;
    });
  }, [logEvent]);

  const toggleArm = useCallback(() => {
    if (!selectedNodeId || !armedPhase) return;
    setIsArmed(prev => {
      logEvent('INFO', prev ? 'SAFETY INTERLOCK DE-ARMED BY OPERATOR.' : `SAFETY INTERLOCK ARMED FOR NODE ${selectedNodeId} TO PHASE ${armedPhase.split('_')[1]}`, false);
      return !prev;
    });
  }, [selectedNodeId, armedPhase, logEvent]);

  const executeMigration = useCallback(() => {
    if (!selectedNodeId || !armedPhase) return;

    setNodes(prevNodes => {
      const targetNode = prevNodes.find(n => n.id === selectedNodeId);
      if (!targetNode) return prevNodes;

      const oldPh = targetNode.phase;
      const updatedNodes = prevNodes.map(n => n.id === selectedNodeId ? { ...n, phase: armedPhase } : n);
      
      const metricsBefore = calculateMetrics(prevNodes);
      const metricsAfter = calculateMetrics(updatedNodes);
      const deltaLoss = Math.max(0, metricsBefore.copperLossesKw - metricsAfter.copperLossesKw);

      // Accumulate impacts
      setSavedLossesKwh(s => s + (deltaLoss * 0.5));
      setSavedCo2Kg(c => c + (deltaLoss * 0.5 * 0.74));
      if (metricsAfter.imbalancePct < 10.0) {
        setTransLifetimeExtPct(t => t + 0.85);
        setReHostingCapPct(r => r + 2.1);
      }

      logEvent('INFO', `MIGRATION SUCCESS: NODE ${selectedNodeId} ROUTING TRANSFERRED FROM PHASE ${oldPh.split('_')[1]} TO ${armedPhase.split('_')[1]}`, false);
      return updatedNodes;
    });

    // Reset selectors
    setSelectedNodeId(null);
    setArmedPhase(null);
    setIsArmed(false);
    setIsHolding(false);
  }, [selectedNodeId, armedPhase, calculateMetrics, logEvent]);

  // Hold event handlers
  const startHoldExecute = useCallback(() => {
    setIsHolding(true);
    holdTimerRef.current = setTimeout(() => {
      executeMigration();
    }, 1500);
  }, [executeMigration]);

  const abortHoldExecute = useCallback(() => {
    setIsHolding(false);
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  return (
    <GridStateContext.Provider value={{
      nodes,
      metrics: currentMetrics,
      alarms,
      autoMode,
      selectedNodeId,
      armedPhase,
      isArmed,
      isHolding,
      savedLossesKwh,
      savedCo2Kg,
      transLifetimeExtPct,
      reHostingCapPct,
      imbalanceHistory,
      setSelectedNodeId,
      setArmedPhase,
      toggleArm,
      startHoldExecute,
      abortHoldExecute,
      executeMigration,
      toggleAutoMode,
      ackAlarm,
      logEvent
    }}>
      {!isLoading && children}
    </GridStateContext.Provider>
  );
}

export function useGridState() {
  const context = useContext(GridStateContext);
  if (!context) {
    throw new Error('useGridState must be used inside GridStateProvider');
  }
  return context;
}

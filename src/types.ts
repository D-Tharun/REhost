export type PhaseId = 'A' | 'B' | 'C';

export interface PhaseData {
  id: PhaseId;
  name: string;            // "Phase A (Alpha)" etc.
  voltage: number;         // Volts (prototype: 0–9V range)
  current: number;         // mA in prototype
  activeLoadKw: number;    // Load in the prototype context (mapped)
  color: string;           // Hex color (keep existing palette)
  status: 'OPTIMAL' | 'WARNING' | 'CRITICAL';
}

export interface RelayState {
  id: string;              // "Relay 1", "Relay 2", "Relay 3"
  loadName: string;        // "Load 1", "Load 2", "Load 3"
  currentPhase: PhaseId;   // Which phase this load is currently on
  gpioPin: number;         // ESP32 GPIO pin
  isEnergized: boolean;    // false = NC (Phase A), true = NO (Phase B or C)
  targetPhase: PhaseId;    // Phase when energized (B or C)
}

export interface ConfigurationTest {
  config: number;          // 0–7
  relayStates: boolean[];  // [R1, R2, R3] — true = energized
  vu: number;              // VU% for this configuration
  isBest: boolean;
}

export interface BeforeAfterSnapshot {
  vuBefore: number;
  vuAfter: number;
  timestamp: string;
  reductionPercent: number;
}

export interface GridMetrics {
  vuPercent: number;           // IEEE 112 Voltage Unbalance %
  gridHealthScore: number;     // 0–100
  hostingCapacityPercent: number;
  phaseImbalancePercent: number;
  neutralCurrentAmps: number;
  totalCopperLossKw: number;
  co2SavedKgDaily: number;
  totalLoadKw: number;
  totalSolarKw: number;
  totalBessKw: number;
  isSelfHealingActive: boolean;
  activeRelaysCount: number;
}

export type NodeType = 'residential' | 'commercial' | 'industrial' | 'prosumer';

export interface ConsumerNode {
  id: string;
  name: string;
  type: NodeType;
  currentPhase: PhaseId;
  recommendedPhase?: PhaseId;
  loadKw: number;
  solarKw: number;
  evKw: number;
  voltage: number;
  current: number;
  isMigrating?: boolean;
  relayStatus: 'CONNECTED' | 'SWITCHING' | 'OPTIMIZED';
  edgeControllerId: string;
  smartMeterId: string;
}

export interface AIRecommendation {
  id: string;
  timestamp: string;
  title: string;
  problemDescription: string;
  targetNodeId: string;
  targetNodeName: string;
  fromPhase: PhaseId;
  toPhase: PhaseId;
  expectedLoadKw: number;
  projectedMetrics: {
    imbalanceBefore: number;
    imbalanceAfter: number;
    neutralCurrentBefore: number;
    neutralCurrentAfter: number;
    copperLossReductionPercent: number;
    hostingCapacityIncreasePercent: number;
    gridHealthBefore: number;
    gridHealthAfter: number;
  };
  executionTimeMs: number;
  status: 'PENDING' | 'EXECUTING' | 'EXECUTED';
  // AI Decision Engine fields
  highestVoltagePhase: string;
  highestVoltage: number;
  lowestVoltagePhase: string;
  lowestVoltage: number;
  configurationsTested: number;
  bestVuFound: number;
  algorithm: string;
}

export interface DeviceHealth {
  id: string;
  name: string;
  type: 'transformer' | 'edge_controller' | 'bess' | 'solar_inverter' | 'relay_switch';
  status: 'HEALTHY' | 'WARNING' | 'FAULT';
  temperatureC?: number;
  efficiencyPercent?: number;
  pingMs?: number;
  details: string;
  metrics: Record<string, string | number>;
}

export interface GridEvent {
  id: string;
  timestamp: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO' | 'SELF_HEALING';
  source: string;
  phase?: PhaseId;
  message: string;
  actionTaken?: string;
}

export interface VuHistoryPoint {
  time: number;       // seconds elapsed
  vuPercent: number;
  label?: string;
}

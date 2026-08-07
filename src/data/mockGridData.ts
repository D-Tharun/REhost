import {
  ConsumerNode,
  PhaseData,
  GridMetrics,
  AIRecommendation,
  DeviceHealth,
  GridEvent,
  RelayState,
  VuHistoryPoint,
} from '../types';

// ─── IEEE 112 VU% Computation ──────────────────────────────────
export function computeVU(vA: number, vB: number, vC: number): number {
  const avg = (vA + vB + vC) / 3;
  if (avg === 0) return 0;
  const devA = Math.abs(vA - avg);
  const devB = Math.abs(vB - avg);
  const devC = Math.abs(vC - avg);
  const maxDev = Math.max(devA, devB, devC);
  return (maxDev / avg) * 100;
}

// ─── Prototype Phase Data (9V Batteries) ───────────────────────
// Balanced state: all loads distributed 1-1-1 across phases
export const balancedPhases: Record<string, PhaseData> = {
  A: {
    id: 'A',
    name: 'Phase A',
    voltage: 6.2,
    current: 40,
    activeLoadKw: 0.25,
    color: '#FFDE42',       // Keep existing yellow
    status: 'OPTIMAL',
  },
  B: {
    id: 'B',
    name: 'Phase B',
    voltage: 6.2,
    current: 40,
    activeLoadKw: 0.25,
    color: '#4C5C2D',       // Keep existing green
    status: 'OPTIMAL',
  },
  C: {
    id: 'C',
    name: 'Phase C',
    voltage: 6.2,
    current: 40,
    activeLoadKw: 0.25,
    color: '#313E17',       // Keep existing dark green
    status: 'OPTIMAL',
  },
};

// Unbalanced state: all 3 loads on Phase A (3-0-0)
export const unbalancedPhases: Record<string, PhaseData> = {
  A: {
    id: 'A',
    name: 'Phase A',
    voltage: 3.8,
    current: 120,
    activeLoadKw: 0.75,
    color: '#FFDE42',
    status: 'CRITICAL',
  },
  B: {
    id: 'B',
    name: 'Phase B',
    voltage: 9.0,
    current: 0,
    activeLoadKw: 0,
    color: '#4C5C2D',
    status: 'WARNING',
  },
  C: {
    id: 'C',
    name: 'Phase C',
    voltage: 9.0,
    current: 0,
    activeLoadKw: 0,
    color: '#313E17',
    status: 'WARNING',
  },
};

// Initial state = balanced
export const initialPhases: Record<string, PhaseData> = { ...balancedPhases };

// ─── Relay States ──────────────────────────────────────────────
export const initialRelayStates: RelayState[] = [
  {
    id: 'Relay 1',
    loadName: 'Load 1',
    currentPhase: 'A',
    gpioPin: 25,
    isEnergized: false,
    targetPhase: 'B',
  },
  {
    id: 'Relay 2',
    loadName: 'Load 2',
    currentPhase: 'A',
    gpioPin: 26,
    isEnergized: false,
    targetPhase: 'C',
  },
  {
    id: 'Relay 3',
    loadName: 'Load 3',
    currentPhase: 'A',
    gpioPin: 27,
    isEnergized: false,
    targetPhase: 'B',
  },
];

// Balanced relay states (1-1-1 distribution)
export const balancedRelayStates: RelayState[] = [
  {
    id: 'Relay 1',
    loadName: 'Load 1',
    currentPhase: 'A',
    gpioPin: 25,
    isEnergized: false,
    targetPhase: 'B',
  },
  {
    id: 'Relay 2',
    loadName: 'Load 2',
    currentPhase: 'C',
    gpioPin: 26,
    isEnergized: true,
    targetPhase: 'C',
  },
  {
    id: 'Relay 3',
    loadName: 'Load 3',
    currentPhase: 'B',
    gpioPin: 27,
    isEnergized: true,
    targetPhase: 'B',
  },
];

// All loads on Phase A (unbalanced)
export const unbalancedRelayStates: RelayState[] = [
  {
    id: 'Relay 1',
    loadName: 'Load 1',
    currentPhase: 'A',
    gpioPin: 25,
    isEnergized: false,
    targetPhase: 'B',
  },
  {
    id: 'Relay 2',
    loadName: 'Load 2',
    currentPhase: 'A',
    gpioPin: 26,
    isEnergized: false,
    targetPhase: 'C',
  },
  {
    id: 'Relay 3',
    loadName: 'Load 3',
    currentPhase: 'A',
    gpioPin: 27,
    isEnergized: false,
    targetPhase: 'B',
  },
];

// ─── 8 Configuration Test Results (Brute Force) ────────────────
export const configurationTests = [
  { config: 0, relayStates: [false, false, false], vu: 24.3, isBest: false },
  { config: 1, relayStates: [false, false, true],  vu: 15.2, isBest: false },
  { config: 2, relayStates: [false, true,  false], vu: 18.7, isBest: false },
  { config: 3, relayStates: [false, true,  true],  vu: 8.4,  isBest: false },
  { config: 4, relayStates: [true,  false, false], vu: 12.1, isBest: false },
  { config: 5, relayStates: [true,  false, true],  vu: 6.3,  isBest: false },
  { config: 6, relayStates: [true,  true,  false], vu: 0.5,  isBest: true  },
  { config: 7, relayStates: [true,  true,  true],  vu: 3.8,  isBest: false },
];

// ─── Consumer Nodes (Prototype: 3 LED Loads) ──────────────────
export const initialNodes: ConsumerNode[] = [
  {
    id: 'LOAD-01',
    name: 'LED Load 1 (Consumer A)',
    type: 'residential',
    currentPhase: 'A',
    recommendedPhase: 'A',
    loadKw: 0.25,
    solarKw: 0,
    evKw: 0,
    voltage: 6.2,
    current: 40,
    relayStatus: 'CONNECTED',
    edgeControllerId: 'ESP32-01',
    smartMeterId: 'ADC-GPIO34',
  },
  {
    id: 'LOAD-02',
    name: 'LED Load 2 (Consumer B)',
    type: 'residential',
    currentPhase: 'B',
    recommendedPhase: 'C',
    loadKw: 0.25,
    solarKw: 0,
    evKw: 0,
    voltage: 6.2,
    current: 40,
    relayStatus: 'CONNECTED',
    edgeControllerId: 'ESP32-01',
    smartMeterId: 'ADC-GPIO35',
  },
  {
    id: 'LOAD-03',
    name: 'LED Load 3 (Consumer C)',
    type: 'residential',
    currentPhase: 'C',
    recommendedPhase: 'B',
    loadKw: 0.25,
    solarKw: 0,
    evKw: 0,
    voltage: 6.2,
    current: 40,
    relayStatus: 'CONNECTED',
    edgeControllerId: 'ESP32-01',
    smartMeterId: 'ADC-GPIO32',
  },
];

// ─── Grid Metrics (Prototype — Balanced Initial) ───────────────
export const initialGridMetrics: GridMetrics = {
  vuPercent: 0.5,
  gridHealthScore: 98,
  hostingCapacityPercent: 92,
  phaseImbalancePercent: 0.5,
  neutralCurrentAmps: 0,
  totalCopperLossKw: 0.01,
  co2SavedKgDaily: 0,
  totalLoadKw: 0.75,
  totalSolarKw: 0,
  totalBessKw: 0,
  isSelfHealingActive: true,
  activeRelaysCount: 3,
};

// ─── AI Recommendation (Prototype Context) ─────────────────────
export const initialRecommendation: AIRecommendation = {
  id: 'REC-PROTO-001',
  timestamp: 'Just now',
  title: 'Brute-Force Phase Redistribution Required',
  problemDescription:
    'All 3 loads concentrated on Phase A. Voltage drop through 100Ω resistor caused Phase A to read 3.8V while Phase B and C sit at 9.0V. VU% = 24.3% — well above IEEE 112 safe limit of 2%.',
  targetNodeId: 'LOAD-02',
  targetNodeName: 'LED Load 2',
  fromPhase: 'A',
  toPhase: 'C',
  expectedLoadKw: 0.25,
  projectedMetrics: {
    imbalanceBefore: 24.3,
    imbalanceAfter: 0.5,
    neutralCurrentBefore: 80,
    neutralCurrentAfter: 0,
    copperLossReductionPercent: 95,
    hostingCapacityIncreasePercent: 48,
    gridHealthBefore: 42,
    gridHealthAfter: 98,
  },
  executionTimeMs: 7.2,
  status: 'PENDING',
  highestVoltagePhase: 'Phase B',
  highestVoltage: 9.02,
  lowestVoltagePhase: 'Phase A',
  lowestVoltage: 3.82,
  configurationsTested: 8,
  bestVuFound: 0.5,
  algorithm: 'Brute-Force + IEEE 112',
};

// ─── Device Health (Prototype Hardware) ────────────────────────
export const mockDevices: DeviceHealth[] = [
  {
    id: 'ESP32-01',
    name: 'ESP32 DevKit V1 — Main Controller',
    type: 'edge_controller',
    status: 'HEALTHY',
    pingMs: 1,
    efficiencyPercent: 99.9,
    details:
      '240MHz dual-core, 520KB SRAM, 4MB Flash. Running IEEE 112 VU% computation, brute-force optimization, and WiFi dashboard server.',
    metrics: {
      'CPU Clock': '240 MHz',
      'Free SRAM': '380 KB',
      'WiFi AP': '192.168.4.1',
      'ADC Resolution': '12-bit (4096)',
    },
  },
  {
    id: 'RELAY-MODULE',
    name: '4-Channel Relay Module (5V SPDT)',
    type: 'relay_switch',
    status: 'HEALTHY',
    details:
      'Active-low relay module. Each relay is SPDT: NC = Phase A (default), NO = Phase B or C (when energized). Settling time: 300ms.',
    metrics: {
      'Channels': '4 (3 active)',
      'Coil Voltage': '5V DC',
      'Contact Rating': '10A / 250V AC',
      'Settling Time': '300 ms',
    },
  },
  {
    id: 'VDIV-ARRAY',
    name: 'Voltage Divider Array (33kΩ / 10kΩ)',
    type: 'transformer',
    status: 'HEALTHY',
    details:
      'Scales 0–9V battery output to 0–2.1V for ESP32 ADC input. Ratio: (33k+10k)/10k = 4.3:1. 200-sample averaging for noise rejection.',
    metrics: {
      'Divider Ratio': '4.3:1 (0.23)',
      'ADC Samples': '200 avg',
      'Input Range': '0–9V',
      'Output Range': '0–2.1V',
    },
  },
  {
    id: 'BATT-ARRAY',
    name: '3× 9V Battery Array (Phase Sources)',
    type: 'bess',
    status: 'HEALTHY',
    temperatureC: 25,
    details:
      'Three 9V alkaline batteries representing 3-phase supply. Each feeds through a 100Ω series resistor simulating line impedance.',
    metrics: {
      'Nominal Voltage': '9.0V each',
      'Series Impedance': '100Ω 1W',
      'Battery Life': '~40 hours',
      'Load Current': '~40 mA/LED',
    },
  },
];

// ─── Grid Events (Prototype — Balanced Initial State) ──────────
export const mockEvents: GridEvent[] = [
  {
    id: 'EVT-003',
    timestamp: '00:00:03',
    severity: 'INFO',
    source: 'ESP32 Phase Balancer',
    message: 'System initialized — ESP32 Phase Balancer online. WiFi AP active at 192.168.4.1',
    actionTaken: 'OLED display initialized',
  },
  {
    id: 'EVT-004',
    timestamp: '00:00:04',
    severity: 'INFO',
    source: 'ADC Voltage Sensor',
    message: 'Voltage dividers calibrated. VA=6.2V VB=6.2V VC=6.2V. Calibration factor applied.',
  },
  {
    id: 'EVT-005',
    timestamp: '00:00:05',
    severity: 'SELF_HEALING',
    source: 'IEEE 112 Engine',
    message: 'Initial VU% computed: 0.5% — within IEEE 112 acceptable limit (< 2%).',
    actionTaken: 'Status: BALANCED',
  },
  {
    id: 'EVT-006',
    timestamp: '00:00:06',
    severity: 'INFO',
    source: 'Relay Controller',
    message: 'All 3 relays initialized. Load distribution: 1-1-1 across phases A, B, C.',
  },
];

// Prototype-specific events for unbalance scenario
export const unbalanceEvents: GridEvent[] = [
  {
    id: 'EVT-UNB-01',
    timestamp: '',
    severity: 'CRITICAL',
    source: 'Control Panel',
    phase: 'A',
    message: 'Unbalance created — all loads shifted to Phase A.',
    actionTaken: 'VU% threshold exceeded',
  },
  {
    id: 'EVT-UNB-02',
    timestamp: '',
    severity: 'CRITICAL',
    source: 'ADC Voltage Sensor',
    phase: 'A',
    message: 'VA=3.8V VB=9.0V VC=9.0V → VU=24.3%',
    actionTaken: 'CRITICAL — SEVERE UNBALANCE',
  },
];

// Auto-balance step events (generated during brute-force)
export function generateBalanceEvents(): GridEvent[] {
  const now = new Date();
  const fmt = (offset: number) => {
    const d = new Date(now.getTime() + offset * 1000);
    return d.toLocaleTimeString('en-GB', { hour12: false });
  };

  return [
    {
      id: `EVT-BAL-00`,
      timestamp: fmt(0),
      severity: 'SELF_HEALING',
      source: 'Auto-Balance Engine',
      message: 'Auto-balance initiated — VU before: 24.3%',
      actionTaken: 'Testing all 8 relay configurations...',
    },
    ...configurationTests.map((cfg, i) => ({
      id: `EVT-BAL-${i + 1}`,
      timestamp: fmt(i + 1),
      severity: (cfg.isBest ? 'SELF_HEALING' : 'INFO') as GridEvent['severity'],
      source: 'Brute-Force Optimizer',
      message: `Config ${cfg.config}: R1=${cfg.relayStates[0] ? 1 : 0} R2=${cfg.relayStates[1] ? 1 : 0} R3=${cfg.relayStates[2] ? 1 : 0} → VU=${cfg.vu}%${cfg.isBest ? ' ★ BEST' : ''}`,
    })),
    {
      id: `EVT-BAL-09`,
      timestamp: fmt(9),
      severity: 'SELF_HEALING',
      source: 'Auto-Balance Engine',
      message: 'Best configuration found: Config 6 (VU=0.5%)',
      actionTaken: 'Applying relay configuration...',
    },
    {
      id: `EVT-BAL-10`,
      timestamp: fmt(10),
      severity: 'SELF_HEALING',
      source: 'Relay Controller',
      message: 'Switched: Load 1: A→A, Load 2: A→C, Load 3: A→B',
      actionTaken: 'Relays settled (300ms)',
    },
    {
      id: `EVT-BAL-11`,
      timestamp: fmt(11),
      severity: 'SELF_HEALING',
      source: 'IEEE 112 Engine',
      message: 'VU improved: 24.3% → 0.5% — 97.9% reduction',
      actionTaken: 'Status: BALANCED',
    },
  ];
}

// ─── VU% History (Time-Series for Graph) ───────────────────────
export const initialVuHistory: VuHistoryPoint[] = Array.from({ length: 60 }, (_, i) => ({
  time: i,
  vuPercent: 0.3 + Math.random() * 0.4,
}));

// ─── Legacy Recharts Time-Series Data (Updated for Prototype) ──
export const mockTimeSeriesData = [
  { time: '0s',   phaseA: 6.2, phaseB: 6.2, phaseC: 6.2, vuPercent: 0.5 },
  { time: '5s',   phaseA: 6.2, phaseB: 6.2, phaseC: 6.2, vuPercent: 0.5 },
  { time: '10s',  phaseA: 6.0, phaseB: 6.3, phaseC: 6.3, vuPercent: 1.6 },
  { time: '15s',  phaseA: 3.8, phaseB: 9.0, phaseC: 9.0, vuPercent: 24.3 },
  { time: '20s',  phaseA: 3.8, phaseB: 9.0, phaseC: 9.0, vuPercent: 24.3 },
  { time: '25s',  phaseA: 4.7, phaseB: 6.2, phaseC: 9.0, vuPercent: 15.2 },
  { time: '30s',  phaseA: 6.2, phaseB: 6.2, phaseC: 6.2, vuPercent: 0.5 },
  { time: '35s',  phaseA: 6.2, phaseB: 6.2, phaseC: 6.2, vuPercent: 0.5 },
  { time: '40s',  phaseA: 6.2, phaseB: 6.2, phaseC: 6.2, vuPercent: 0.5 },
  { time: '45s',  phaseA: 6.2, phaseB: 6.2, phaseC: 6.2, vuPercent: 0.5 },
];

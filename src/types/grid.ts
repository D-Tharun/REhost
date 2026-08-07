export type Phase = 'PH_A' | 'PH_B' | 'PH_C' | 'PH_N';
export type DeviceClass = 'COMMERCIAL' | 'RESIDENTIAL' | 'PROSUMER' | 'INDUSTRIAL';
export type CommLink = 'ONLINE' | 'OFFLINE';

export interface GridNode {
  id: string;
  classification: DeviceClass;
  baseKw: number;
  baseKvar: number;
  pvGenKw: number;
  pf: number;
  phase: Phase;
  relayStatus: 'CLOSED' | 'OPEN';
  commLink: CommLink;
}

export interface AlarmEvent {
  code: string;
  desc: string;
  level: 'WARN' | 'CRIT' | 'INFO';
  timestamp: string;
  acknowledged: boolean;
}

export interface GridMetrics {
  iA: number;
  iB: number;
  iC: number;
  iN: number;
  vA: number;
  vB: number;
  vC: number;
  totalKw: number;
  totalKva: number;
  imbalancePct: number;
  copperLossesKw: number;
  transLoadPct: number;
  tempOil: number;
  tempWind: number;
}

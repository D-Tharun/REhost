'use client';

import { useQuery } from '@tanstack/react-query';
import { GridNode } from '../types/grid';

const INITIAL_NODES_TELEMETRY: GridNode[] = [
  {
    id: "N_01",
    classification: "COMMERCIAL",
    baseKw: 8.4,
    baseKvar: 1.8,
    pvGenKw: 0.0,
    pf: 0.98,
    phase: "PH_A",
    relayStatus: "CLOSED",
    commLink: "ONLINE"
  },
  {
    id: "N_02",
    classification: "PROSUMER",
    baseKw: 2.2,
    baseKvar: 0.4,
    pvGenKw: 12.0,
    pf: 0.99,
    phase: "PH_C",
    relayStatus: "CLOSED",
    commLink: "ONLINE"
  },
  {
    id: "N_03",
    classification: "RESIDENTIAL",
    baseKw: 4.2,
    baseKvar: 1.1,
    pvGenKw: 0.0,
    pf: 0.97,
    phase: "PH_B",
    relayStatus: "CLOSED",
    commLink: "ONLINE"
  },
  {
    id: "N_04",
    classification: "INDUSTRIAL",
    baseKw: 15.6,
    baseKvar: 3.4,
    pvGenKw: 0.0,
    pf: 0.94,
    phase: "PH_C",
    relayStatus: "CLOSED",
    commLink: "ONLINE"
  }
];

export function useTelemetryQuery() {
  return useQuery({
    queryKey: ['initialNodes'],
    queryFn: async (): Promise<GridNode[]> => {
      // Simulate remote API response latency
      await new Promise(resolve => setTimeout(resolve, 400));
      return JSON.parse(JSON.stringify(INITIAL_NODES_TELEMETRY));
    },
    refetchOnWindowFocus: false,
    staleTime: Infinity
  });
}

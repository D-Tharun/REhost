import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroLanding } from './components/HeroLanding';
import { DigitalTwinSection } from './components/DigitalTwinSection';
import { AiRecommendationPanel } from './components/AiRecommendationPanel';
import { ControlPanel } from './components/ControlPanel';
import { RelayMatrix } from './components/RelayMatrix';
import { VuHistoryGraph } from './components/VuHistoryGraph';
import { EventsSection } from './components/EventsSection';
import { ElectricBackgroundField } from './components/ElectricBackgroundField';
import { AnalyticsSection } from './components/AnalyticsSection';
import { DeviceHealthSection } from './components/DeviceHealthSection';
import { ConnectionToast } from './components/ConnectionToast';
import { useWebSerial } from './hooks/useWebSerial';

import {
  initialPhases,
  unbalancedPhases,
  balancedPhases,
  initialNodes,
  initialGridMetrics,
  initialRecommendation,
  mockDevices,
  mockEvents,
  unbalanceEvents,
  generateBalanceEvents,
  initialRelayStates,
  unbalancedRelayStates,
  balancedRelayStates,
  initialVuHistory,
} from './data/mockGridData';
import { PhaseId, ConsumerNode, GridMetrics, GridEvent, RelayState, BeforeAfterSnapshot, VuHistoryPoint } from './types';

export default function App() {
  const [activeSection, setActiveSection] = useState('landing');
  const [phases, setPhases] = useState(initialPhases);
  const [nodes, setNodes] = useState<ConsumerNode[]>(initialNodes);
  const [metrics, setMetrics] = useState<GridMetrics>(initialGridMetrics);
  const [recommendation, setRecommendation] = useState(initialRecommendation);
  const [events, setEvents] = useState<GridEvent[]>(mockEvents);
  const [relays, setRelays] = useState<RelayState[]>(initialRelayStates);
  const [vuHistory, setVuHistory] = useState<VuHistoryPoint[]>(initialVuHistory);
  
  const [isBalancing, setIsBalancing] = useState(false);
  const [isBalanced, setIsBalanced] = useState(true);
  const [beforeAfter, setBeforeAfter] = useState<BeforeAfterSnapshot | null>(null);
  
  const { isConnected, connect, disconnect, telemetry, sendCommand, connectionStatus, connectionEvent, lastError } = useWebSerial();

  // Override state when hardware telemetry arrives
  useEffect(() => {
    if (isConnected && telemetry) {
      setPhases(prev => ({
        'A': { ...prev['A'], voltage: telemetry.va, current: telemetry.va > 0 ? 0.2 : 0, activePower: telemetry.va * 0.2 },
        'B': { ...prev['B'], voltage: telemetry.vb, current: telemetry.vb > 0 ? 0.2 : 0, activePower: telemetry.vb * 0.2 },
        'C': { ...prev['C'], voltage: telemetry.vc, current: telemetry.vc > 0 ? 0.2 : 0, activePower: telemetry.vc * 0.2 },
      }));

      setRelays([
        { id: 'relay-1', loadName: 'Load Bank 1', currentPhase: telemetry.r1 === 1 ? 'A' : telemetry.r1 === 2 ? 'B' : 'C', gpioPin: 25, isEnergized: telemetry.r1 !== 1 },
        { id: 'relay-2', loadName: 'Load Bank 2', currentPhase: telemetry.r2 === 1 ? 'A' : telemetry.r2 === 2 ? 'B' : 'C', gpioPin: 26, isEnergized: telemetry.r2 !== 2 },
        { id: 'relay-3', loadName: 'Load Bank 3', currentPhase: telemetry.r3 === 1 ? 'A' : telemetry.r3 === 2 ? 'B' : 'C', gpioPin: 27, isEnergized: telemetry.r3 !== 3 },
      ]);

      setMetrics(prev => ({
        ...prev,
        vuPercent: telemetry.vu,
        isSelfHealingActive: telemetry.vu < 2,
        gridHealthScore: Math.max(0, 100 - telemetry.vu * 2),
      }));
      
      setIsBalanced(telemetry.vu < 2);
      
      // Option A: If we sent the BALANCE command and the hardware VU% drops, mark it complete
      if (isBalancing && telemetry.vu < 2.0) {
        setIsBalancing(false);
        setBeforeAfter(prev => prev ? {
          ...prev,
          vuAfter: telemetry.vu,
          reductionPercent: ((prev.vuBefore - telemetry.vu) / Math.max(1, prev.vuBefore)) * 100
        } : null);
      }
    }
  }, [telemetry, isConnected]);

  // Time-series real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setVuHistory(prev => {
        const nextTime = prev[prev.length - 1].time + 1;
        // Add a little noise to the current VU%
        const noisyVu = Math.max(0, metrics.vuPercent + (Math.random() * 0.2 - 0.1));
        const newPoint = { time: nextTime, vuPercent: noisyVu };
        return [...prev.slice(1), newPoint];
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [metrics.vuPercent]);

  // Demo Logic: Create Unbalance
  const handleCreateUnbalance = () => {
    if (isConnected) {
      sendCommand("UNBALANCE");
      return;
    }

    setIsBalanced(false);
    setBeforeAfter(null);
    setPhases(unbalancedPhases);
    setRelays(unbalancedRelayStates);
    setMetrics(prev => ({
      ...prev,
      vuPercent: 24.3,
      neutralCurrentAmps: 80,
      phaseImbalancePercent: 24.3,
      gridHealthScore: 42,
      hostingCapacityPercent: 44,
      isSelfHealingActive: false,
    }));
    
    // Add specific unbalance events
    const timeFormatted = new Date().toLocaleTimeString('en-US', { hour12: false });
    const newEvents = unbalanceEvents.map(e => ({ ...e, id: `EVT-UNB-${Date.now()}-${Math.random()}`, timestamp: timeFormatted }));
    setEvents(prev => [...newEvents, ...prev]);
  };

  // Demo Logic: Auto Balance (Brute-Force Simulator)
  const handleAutoBalance = () => {
    if (isConnected) {
      // Option A: Track state locally before sending command to hardware
      setBeforeAfter({
        vuBefore: metrics.vuPercent,
        vuAfter: 0,
        timestamp: new Date().toISOString(),
        reductionPercent: 0,
      });
      setIsBalancing(true);
      sendCommand("BALANCE");
      return;
    }

    if (isBalancing) return;
    setIsBalancing(true);

    const balanceEvts = generateBalanceEvents();
    let step = 0;

    const runStep = () => {
      if (step < balanceEvts.length) {
        setEvents(prev => [balanceEvts[step], ...prev]);
        
        // Update recommendation progress visually
        setRecommendation(prev => ({
          ...prev,
          configurationsTested: Math.min(8, step),
        }));

        step++;
        setTimeout(runStep, 800); // 800ms between visible logs
      } else {
        // Finish balancing
        setPhases(balancedPhases);
        setRelays(balancedRelayStates);
        
        setBeforeAfter({
          vuBefore: 24.3,
          vuAfter: 0.5,
          timestamp: new Date().toISOString(),
          reductionPercent: 97.9,
        });

        setMetrics(prev => ({
          ...prev,
          vuPercent: 0.5,
          neutralCurrentAmps: 0,
          phaseImbalancePercent: 0.5,
          gridHealthScore: 98,
          hostingCapacityPercent: 92,
          isSelfHealingActive: true,
        }));

        setIsBalancing(false);
        setIsBalanced(true);
      }
    };

    runStep();
  };

  return (
    <div className="min-h-screen bg-[#F5F6F0] text-[#1B0C0C] flex flex-col font-sans selection:bg-[#FFDE42] relative">
      
      {/* Minimalistic Ambient Electric Background Field */}
      <ElectricBackgroundField />

      {/* Floating Navigation Bar */}
      <Navbar
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        vuPercent={metrics.vuPercent}
        gridHealthScore={metrics.gridHealthScore}
        neutralCurrent={metrics.neutralCurrentAmps}
        isSelfHealingActive={metrics.isSelfHealingActive}
        onConnectUSB={isConnected ? disconnect : connect}
        isUsbConnected={isConnected}
        connectionStatus={connectionStatus}
      />

      {/* Connection Toast Notification */}
      <ConnectionToast event={connectionEvent} />

      {/* Main Content Area */}
      <main className="flex-1 relative z-10">
        
        {activeSection === 'landing' && (
          <div className="flex flex-col gap-1">
            <HeroLanding
              metrics={metrics}
              onLaunchTwin={() => setActiveSection('digital-twin')}
            />
            
            {/* The single-page dashboard flows naturally into the other sections */}
            <div className="max-w-7xl mx-auto px-4 md:px-8 w-full flex flex-col gap-8 pb-16">
              <ControlPanel 
                onCreateUnbalance={handleCreateUnbalance}
                onAutoBalance={handleAutoBalance}
                isBalancing={isBalancing}
                isBalanced={isBalanced}
                beforeAfter={beforeAfter}
              />
              
              <DigitalTwinSection
                phases={phases}
                nodes={nodes}
                metrics={metrics}
              />
              
              <RelayMatrix 
                relays={relays}
                isBalancing={isBalancing}
              />
              
              <AiRecommendationPanel
                recommendation={recommendation}
                metrics={metrics}
                isExecuting={isBalancing}
                isHealed={isBalanced}
              />
              
              <VuHistoryGraph data={vuHistory} />
              
              <DeviceHealthSection devices={mockDevices} />

              <AnalyticsSection metrics={metrics} recommendation={recommendation} />

              <EventsSection events={events} />
            </div>
          </div>
        )}

        {/* Deep dive sections (can still be accessed via nav) */}
        {activeSection === 'digital-twin' && (
          <DigitalTwinSection phases={phases} nodes={nodes} metrics={metrics} />
        )}

        {activeSection === 'ai-optimization' && (
          <AiRecommendationPanel
            recommendation={recommendation}
            metrics={metrics}
            isExecuting={isBalancing}
            isHealed={isBalanced}
          />
        )}

        {activeSection === 'analytics' && <AnalyticsSection metrics={metrics} recommendation={recommendation} />}
        
        {activeSection === 'events' && <EventsSection events={events} />}

      </main>
    </div>
  );
}

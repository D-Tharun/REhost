'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import LandingScreen from '../components/LandingScreen';
import NavBar from '../components/NavBar';
import DigitalTwin from '../components/DigitalTwin';
import AIEngine from '../components/AIEngine';
import PhaseBalance from '../components/MetricsRow/PhaseBalance';
import RenewableFlow from '../components/MetricsRow/RenewableFlow';
import TransformerHealth from '../components/MetricsRow/TransformerHealth';
import CumulativeImpact from '../components/MetricsRow/CumulativeImpact';
import NodeTable from '../components/NodeTable';
import EventTimeline from '../components/EventTimeline';

export default function Home() {
  const [showDashboard, setShowDashboard] = useState(false);
  const [diagnosticsOpen, setDiagnosticsOpen] = useState(false);

  return (
    <>
      {/* Landing Screen */}
      <AnimatePresence>
        {!showDashboard && (
          <LandingScreen onEnter={() => setShowDashboard(true)} />
        )}
      </AnimatePresence>

      {/* Dashboard */}
      {showDashboard && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex flex-col min-h-screen bg-bg-canvas"
        >
          <NavBar />

          <main className="flex-1 flex flex-col gap-4 py-5 px-16 md:px-32 lg:px-40 overflow-y-auto">

            {/* Row 1: Hero — Digital Twin + AI Engine */}
            <section className="flex gap-4 min-h-[440px]">
              <DigitalTwin />
              <AIEngine />
            </section>

            {/* Row 2: Metrics Cards */}
            <section className="flex gap-4 stagger-children">
              <PhaseBalance />
              <RenewableFlow />
              <TransformerHealth />
              <CumulativeImpact />
            </section>

            {/* Row 3: Diagnostics (collapsible) */}
            <section>
              <button
                type="button"
                onClick={() => setDiagnosticsOpen(!diagnosticsOpen)}
                className="flex items-center gap-2 mb-3 cursor-pointer group"
              >
                <svg
                  width="12" height="12" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  className={`text-text-tertiary transition-transform duration-200 ${diagnosticsOpen ? 'rotate-90' : ''}`}
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
                <span className="text-[12px] font-semibold text-text-tertiary group-hover:text-text-secondary transition-colors tracking-wide uppercase">
                  Diagnostics &amp; Events
                </span>
                <span className="flex-1 h-px bg-border-subtle ml-2" />
              </button>

              <AnimatePresence>
                {diagnosticsOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div className="flex gap-4 min-h-[280px]">
                      <NodeTable />
                      <EventTimeline />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>

          </main>
        </motion.div>
      )}
    </>
  );
}

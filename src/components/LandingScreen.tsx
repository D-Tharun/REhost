'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Monitor, Cpu, ShieldCheck, Leaf, ArrowDown } from 'lucide-react';

interface LandingScreenProps {
  onEnter: () => void;
}

export default function LandingScreen({ onEnter }: LandingScreenProps) {
  // Listen for scroll wheel, key down, and touch swipe gestures to enter dashboard
  React.useEffect(() => {
    let scrolled = false;
    const triggerEnter = () => {
      if (!scrolled) {
        scrolled = true;
        onEnter();
      }
    };

    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY > 2) { // Any downward scroll movement
        triggerEnter();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const triggerKeys = ['ArrowDown', 'PageDown', ' ', 'Enter'];
      if (triggerKeys.includes(e.key)) {
        e.preventDefault();
        triggerEnter();
      }
    };

    let touchStartY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
    };
    
    const handleTouchMove = (e: TouchEvent) => {
      const touchEndY = e.touches[0].clientY;
      const swipeDistance = touchStartY - touchEndY;
      if (swipeDistance > 20) { // Touch swipe up (scroll down)
        triggerEnter();
      }
    };

    document.addEventListener('wheel', handleWheel, { passive: true });
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchmove', handleTouchMove, { passive: true });

    return () => {
      document.removeEventListener('wheel', handleWheel);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchmove', handleTouchMove);
    };
  }, [onEnter]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 bg-[#081423] select-none overflow-hidden"
    >
      {/* Background Image with Dark Fading Gradient Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-700"
        style={{ backgroundImage: "url('/power-grid-bg.png')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#081423] via-[#081423]/75 to-[#081423]/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#081423] via-transparent to-[#081423]/40" />
      </div>

      {/* Top Header */}
      <header className="absolute top-0 left-0 right-0 py-6 px-16 md:px-32 lg:px-40 flex justify-between items-center z-20">
        {/* Left Side Logo */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-accent-muted border border-accent/30 text-accent">
            <Zap className="w-5 h-5 fill-accent/15" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-text-primary tracking-wide">REhost</h1>
            <p className="text-[9px] text-accent font-semibold tracking-[0.2em] uppercase -mt-1">
              Distributed Edge Intelligence
            </p>
          </div>
        </div>

        {/* Right Side Widgets */}
        <div className="flex items-center gap-4">
          {/* Status Widget */}
          <div className="hidden sm:flex items-center gap-6 px-5 py-2.5 rounded-xl bg-bg-glass backdrop-blur-md border border-border-subtle text-xs text-text-secondary">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-wider text-text-tertiary">System Status</span>
              <div className="flex items-center gap-1.5 font-medium text-energy-green">
                <span className="w-1.5 h-1.5 rounded-full bg-energy-green animate-pulse" />
                Healthy
              </div>
            </div>
            <div className="w-px h-3 bg-border-subtle" />
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-wider text-text-tertiary">Uptime</span>
              <span className="font-semibold text-text-primary">99.98%</span>
            </div>
          </div>

          {/* User Profile Avatar */}
          <div className="w-9 h-9 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-xs font-semibold text-blue-400 shadow-[0_0_12px_rgba(59,130,246,0.2)]">
            RT
          </div>
        </div>
      </header>

      {/* Main Content (Middle-Left Aligned) */}
      <div className="relative z-10 w-full h-full max-w-7xl mx-auto px-16 md:px-32 lg:px-40 flex flex-col justify-center text-left">
        <div className="max-w-2xl stagger-children -mt-16 md:-mt-8">
          {/* Section Indicator */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-xs md:text-sm font-semibold text-text-secondary tracking-widest uppercase mb-3"
          >
            AI-Powered
          </motion.div>

          {/* Headline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-col gap-1 md:gap-2"
          >
            <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-none text-text-primary">
              Self-Healing
            </h2>
            <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-none bg-gradient-to-r from-blue-400 via-indigo-400 to-[#a855f7] bg-clip-text text-transparent">
              Distribution Network
            </h2>
          </motion.div>

          {/* Subtitle / Paragraph */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="mt-6 text-sm md:text-base text-text-secondary leading-relaxed max-w-lg font-medium"
          >
            Intelligent load balancing. Maximum renewable hosting.
            <br />
            Resilient, reliable, and real-time.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="mt-8 flex flex-wrap gap-4"
          >
            <button
              onClick={onEnter}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-[#7c3aed] text-white text-sm font-semibold hover:from-blue-500 hover:to-[#8b5cf6] transition-all duration-300 shadow-[0_0_24px_rgba(59,130,246,0.35)] hover:shadow-[0_0_32px_rgba(59,130,246,0.5)] cursor-pointer"
            >
              Launch Live Dashboard
            </button>
            <button
              onClick={onEnter}
              className="px-6 py-3 rounded-xl border border-white/10 bg-white/5 text-text-primary text-sm font-semibold hover:bg-white/10 hover:border-white/20 transition-all duration-300 cursor-pointer backdrop-blur-xs"
            >
              Explore System
            </button>
          </motion.div>
        </div>
      </div>

      {/* Bottom Highlights Row */}
      <div className="absolute bottom-16 left-0 right-0 z-20 w-full max-w-7xl mx-auto px-16 md:px-32 lg:px-40">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-4 border-t border-white/5 pt-8">
          {/* Highlight Item 1 */}
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center p-2 rounded-lg bg-white/5 border border-white/10 text-accent">
              <Monitor className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-text-primary">Real-time Monitoring</h4>
              <p className="text-[10px] text-text-tertiary mt-0.5">24/7 System Visibility</p>
            </div>
          </div>

          {/* Highlight Item 2 */}
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center p-2 rounded-lg bg-white/5 border border-white/10 text-accent">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-text-primary">AI Optimization</h4>
              <p className="text-[10px] text-text-tertiary mt-0.5">Autonomous Decisions</p>
            </div>
          </div>

          {/* Highlight Item 3 */}
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center p-2 rounded-lg bg-white/5 border border-white/10 text-accent">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-text-primary">Self-Healing Network</h4>
              <p className="text-[10px] text-text-tertiary mt-0.5">Fault Detection & Recovery</p>
            </div>
          </div>

          {/* Highlight Item 4 */}
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center p-2 rounded-lg bg-white/5 border border-white/10 text-accent">
              <Leaf className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-text-primary">Renewable Ready</h4>
              <p className="text-[10px] text-text-tertiary mt-0.5">Maximize Clean Energy</p>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator Button */}
      <button
        onClick={onEnter}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40 pointer-events-auto flex items-center gap-1.5 text-[10px] text-text-secondary hover:text-accent transition-colors duration-200 cursor-pointer tracking-wider uppercase font-semibold outline-hidden focus:ring-1 focus:ring-accent/50 rounded px-2 py-1 bg-bg-canvas/30 backdrop-blur-xs border border-white/5 hover:border-accent/30"
        aria-label="Scroll to explore dashboard"
      >
        <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
        Scroll to explore dashboard
      </button>
    </motion.div>
  );
}


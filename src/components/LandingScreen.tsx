'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface LandingScreenProps {
  onEnter: () => void;
}

export default function LandingScreen({ onEnter }: LandingScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 bg-bg-canvas flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Animated background grid */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Radial glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full animate-landing-bg"
          style={{ background: 'radial-gradient(circle, rgba(0,212,255,0.06) 0%, transparent 70%)' }} />
        {/* Horizontal energy lines */}
        <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
          <defs>
            <linearGradient id="line-fade" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="transparent" />
              <stop offset="30%" stopColor="rgba(0,212,255,0.08)" />
              <stop offset="70%" stopColor="rgba(0,212,255,0.08)" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>
          {[20, 35, 50, 65, 80].map((y) => (
            <line key={y} x1="0" y1={`${y}%`} x2="100%" y2={`${y}%`} stroke="url(#line-fade)" strokeWidth="1" />
          ))}
          {[15, 30, 50, 70, 85].map((x) => (
            <line key={x} x1={`${x}%`} y1="0" x2={`${x}%`} y2="100%" stroke="url(#line-fade)" strokeWidth="1" />
          ))}
        </svg>
        {/* Floating particles */}
        {Array.from({ length: 6 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-accent"
            style={{ top: `${20 + i * 12}%`, left: `${10 + i * 14}%` }}
            animate={{
              x: [0, 80 + i * 20, 0],
              y: [0, -30 + i * 10, 0],
              opacity: [0, 0.6, 0],
            }}
            transition={{
              duration: 4 + i * 0.5,
              repeat: Infinity,
              delay: i * 0.7,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-xl px-6">
        {/* Logo mark */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center mb-8"
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#00D4FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
          </svg>
        </motion.div>

        {/* Product Name */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-[42px] font-extrabold text-text-primary tracking-tight leading-none mb-2"
        >
          RE<span className="text-accent">host</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="text-[15px] font-medium text-accent/70 tracking-wide uppercase mb-6"
        >
          Distributed Edge Intelligence Platform
        </motion.p>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="text-[16px] text-text-secondary leading-relaxed mb-10"
        >
          Powering Self-Healing Distribution Networks
          <br />
          with AI-Driven Load Balancing
        </motion.p>

        {/* CTA Button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.65 }}
          whileHover={{ scale: 1.03, boxShadow: '0 0 32px rgba(0,212,255,0.25)' }}
          whileTap={{ scale: 0.97 }}
          onClick={onEnter}
          className="px-8 py-3.5 rounded-xl bg-accent/15 border border-accent/30 text-accent text-[15px] font-semibold
            hover:bg-accent/20 transition-all duration-200 cursor-pointer backdrop-blur-sm"
        >
          Start Live Demonstration
        </motion.button>

        {/* SIH Badge */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-[11px] text-text-tertiary mt-8"
        >
          Smart India Hackathon 2026 • Prototype
        </motion.p>
      </div>
    </motion.div>
  );
}

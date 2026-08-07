import React, { useEffect, useRef } from 'react';
import { Zap, ShieldAlert, ArrowRight, CheckCircle2, Activity } from 'lucide-react';
import { GridMetrics } from '../types';
import { animate } from 'animejs';
import ElectricBorder from './ElectricBorder';
import { ElectricTowerImage } from './ElectricTowerImage';

interface HeroLandingProps {
  metrics: GridMetrics;
  onLaunchTwin: () => void;
}

export const HeroLanding: React.FC<HeroLandingProps> = ({ metrics, onLaunchTwin }) => {
  const vuRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (vuRef.current) {
      animate(vuRef.current, {
        innerHTML: [parseFloat(vuRef.current.innerText) || 0, metrics.vuPercent],
        easing: 'easeOutExpo',
        round: 10, // 1 decimal place
        duration: 900,
        update: function (anim) {
          if (vuRef.current && anim.animations && anim.animations.length > 0) {
            vuRef.current.innerHTML = (Math.round(Number(anim.animations[0].currentValue) * 10) / 10).toFixed(1);
          }
        },
      });
    }
  }, [metrics.vuPercent]);

  // Determine VU% status and colors
  let vuStatus = 'BALANCED';
  let vuColor = '#4C5C2D';
  let vuBg = 'bg-[#4C5C2D]';
  let vuBorder = 'border-[#4C5C2D]';

  if (metrics.vuPercent >= 5) {
    vuStatus = 'CRITICAL — SEVERE UNBALANCE';
    vuColor = '#FF4757'; // Red
    vuBg = 'bg-[#FF4757]';
    vuBorder = 'border-[#FF4757]';
  } else if (metrics.vuPercent > 2) {
    vuStatus = 'WARNING — UNBALANCED';
    vuColor = '#FFB800'; // Yellow
    vuBg = 'bg-[#FFB800]';
    vuBorder = 'border-[#FFB800]';
  }

  return (
    <div className="relative pt-6 pb-12 px-4 md:px-8 max-w-7xl mx-auto flex flex-col justify-center gap-8">
      {/* Top Header Badge */}
      <div className="flex items-center gap-3 self-start mb-1 px-3 py-1.5 rounded-full bg-[#FFFFFF] border border-[#1B0C0C] text-xs font-bold text-[#1B0C0C] shadow-sm">
        <div className="w-2.5 h-2.5 rounded-full bg-[#4C5C2D] animate-pulse"></div>
        <span className="font-mono text-[#313E17]">SIH25064</span>
        <span className="text-[#313E17]">•</span>
        <span className="text-[#313E17]">Autonomous Grid Optimization</span>
      </div>

      {/* 1. EXPANDED MAIN PANEL */}
      <ElectricBorder color="#FFDE42" borderRadius={4} className="w-full">
        <div className="bg-[#FFFFFF] border border-[#1B0C0C] p-6 sm:p-8 rounded-sm w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-6">
              <div>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#1B0C0C] leading-[1.18]">
                  Distributed Edge Intelligence for Self-Healing Low-Voltage Feeders
                </h1>

                <p className="mt-4 text-[#313E17] text-base font-sans leading-relaxed">
                  Maximize Renewable Energy Hosting Capacity by autonomously rebalancing 3-phase loads at the edge. Eliminates neutral current heating, prevents overvoltage trips, and restores feeder balance autonomously in real-time.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  onClick={onLaunchTwin}
                  className="flex items-center gap-3 px-6 py-3 bg-[#FFDE42] hover:bg-[#F0CF30] text-[#1B0C0C] font-display font-bold text-sm border border-[#1B0C0C] rounded-sm transition-all cursor-pointer shadow-sm"
                >
                  <Zap className="w-4 h-4 fill-[#1B0C0C]" />
                  <span>Launch Live Digital Twin</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Key Features Bullet Points */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-[#1B0C0C]">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#1B0C0C]"></div>
                  <span className="text-xs font-bold text-[#1B0C0C]">ESP32 Edge Inferencing</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#4C5C2D]"></div>
                  <span className="text-xs font-bold text-[#313E17]">SPDT Relay Matrix</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#313E17]"></div>
                  <span className="text-xs font-bold text-[#313E17]">Brute-Force Optimizer</span>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="lg:col-span-5 h-full flex items-center justify-center">
              <ElectricTowerImage />
            </div>
          </div>
        </div>
      </ElectricBorder>

      {/* 2. DOWN MERGED SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left: IEEE 112 VU% Display Panel */}
        <div className="lg:col-span-5 flex flex-col">
          <ElectricBorder color="#FFDE42" borderRadius={4} className="h-full">
            <div className="flex flex-col justify-between bg-[#FFFFFF] border border-[#1B0C0C] p-6 rounded-sm h-full">
              <div>
                {/* Header Status */}
                <div className="flex items-center justify-between mb-5 pb-4 border-b border-[#1B0C0C]">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-[#FFDE42] border border-[#1B0C0C] text-[#1B0C0C] rounded-sm">
                      <Activity className="w-4 h-4 stroke-[2.5]" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-sm text-[#1B0C0C]">Voltage Unbalance (VU%)</h3>
                      <p className="text-[11px] text-[#313E17] font-mono font-bold">Computed via IEEE 112 Standard</p>
                    </div>
                  </div>
                </div>

                {/* Large VU% Display */}
                <div className="flex flex-col items-center justify-center p-6 bg-[#F5F6F0] border border-[#1B0C0C] rounded-sm mb-5 relative overflow-hidden">
                  <div className={`absolute top-0 left-0 w-full h-1 ${vuBg}`}></div>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span
                      ref={vuRef}
                      className="font-mono text-5xl font-extrabold"
                      style={{ color: vuColor }}
                    >
                      {metrics.vuPercent.toFixed(1)}
                    </span>
                    <span className="font-mono text-3xl font-extrabold text-[#1B0C0C]">%</span>
                  </div>
                  <span
                    className={`mt-3 px-3 py-1 rounded-full text-[10px] font-mono font-extrabold border`}
                    style={{ backgroundColor: `${vuColor}20`, color: vuColor, borderColor: vuColor }}
                  >
                    {vuStatus}
                  </span>
                </div>

                {/* Explanation Text */}
                <div className="p-3.5 border rounded-sm mb-4 bg-[#F5F6F0] border-[#1B0C0C]">
                  <p className="text-xs text-[#1B0C0C] font-mono font-bold mb-1">
                    VU% = (Max Dev from Avg / Avg) × 100
                  </p>
                  <p className="text-[11px] text-[#313E17] leading-relaxed">
                    According to IEEE 112-2004 standards, voltage unbalance should remain below 2%. Anything higher drastically increases neutral current and transformer heating, reducing equipment lifespan.
                  </p>
                </div>
              </div>
            </div>
          </ElectricBorder>
        </div>

        {/* Right: Edge Intelligence Architecture Workflow Panel */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <ElectricBorder color="#FFDE42" borderRadius={4} className="h-full">
            <div className="bg-[#FFFFFF] border border-[#1B0C0C] p-6 rounded-sm h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#1B0C0C]">
                  <div>
                    <h3 className="text-xs text-[#313E17] font-mono font-bold uppercase tracking-wider">
                      Edge Intelligence Architecture Workflow
                    </h3>
                    <p className="text-[11px] text-[#313E17] font-sans mt-0.5">
                      Autonomous 5-Stage closed-loop control pipeline operating at the edge
                    </p>
                  </div>
                  <span className="px-2 py-0.5 bg-[#F5F6F0] border border-[#1B0C0C] rounded text-[10px] font-mono font-bold text-[#1B0C0C]">
                    CLOSED LOOP
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center my-4">
                  <div className="p-3 bg-[#F5F6F0] border border-[#1B0C0C] rounded-sm flex flex-col justify-center">
                    <div className="text-[10px] text-[#313E17] font-bold mb-0.5">1. SENSE</div>
                    <div className="text-xs font-bold text-[#1B0C0C]">ESP32 ADC</div>
                  </div>
                  <div className="p-3 bg-[#F5F6F0] border border-[#1B0C0C] rounded-sm flex flex-col justify-center">
                    <div className="text-[10px] text-[#313E17] font-bold mb-0.5">2. COMPUTE</div>
                    <div className="text-xs font-bold text-[#1B0C0C]">IEEE 112 VU%</div>
                  </div>
                  <div className="p-3 bg-[#F5F6F0] border border-[#1B0C0C] rounded-sm flex flex-col justify-center">
                    <div className="text-[10px] text-[#313E17] font-bold mb-0.5">3. DECIDE</div>
                    <div className="text-xs font-bold text-[#1B0C0C]">Brute-Force</div>
                  </div>
                  <div className="p-3 bg-[#F5F6F0] border border-[#1B0C0C] rounded-sm flex flex-col justify-center">
                    <div className="text-[10px] text-[#313E17] font-bold mb-0.5">4. ACTUATE</div>
                    <div className="text-xs font-bold text-[#1B0C0C]">SPDT Relays</div>
                  </div>
                  <div className="p-3 bg-[#FFDE42] border border-[#1B0C0C] rounded-sm col-span-2 sm:col-span-1 flex flex-col justify-center">
                    <div className="text-[10px] text-[#1B0C0C] font-bold mb-0.5">5. VERIFY</div>
                    <div className="text-xs font-extrabold text-[#1B0C0C]">Loop Closes</div>
                  </div>
                </div>

                {/* Substation Control Details Card */}
                <div className="mt-4 p-4 bg-[#F5F6F0] border border-[#1B0C0C] rounded-sm">
                  <h4 className="text-xs font-bold text-[#1B0C0C] mb-1 font-display">
                    Hardware Edge Execution
                  </h4>
                  <p className="text-[11px] text-[#313E17] leading-relaxed">
                    The ESP32 microcontroller continuously reads phase voltages through a resistor divider array. When IEEE 112 VU% exceeds 2%, it evaluates 8 different configurations in microseconds and switches relays to balance the load, verifying the result on the next ADC pass.
                  </p>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between text-xs font-mono font-bold text-[#313E17]">
                <span>Edge Node ID: REHOST-PROTO-01</span>
                <span className="text-[#4C5C2D]">Status: ACTIVE</span>
              </div>
            </div>
          </ElectricBorder>
        </div>

      </div>
    </div>
  );
};

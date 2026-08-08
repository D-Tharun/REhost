import React, { useEffect, useRef } from 'react';
import { Activity, Zap, Cpu, BarChart3, Radio, SlidersHorizontal, Layers, Loader2 } from 'lucide-react';
import { animate } from 'animejs';
import type { ConnectionStatus } from '../hooks/useWebSerial';

interface NavbarProps {
  activeSection: string;
  setActiveSection: (section: string) => void;
  vuPercent: number;
  gridHealthScore: number;
  neutralCurrent: number;
  isSelfHealingActive: boolean;
  onConnectUSB?: () => void;
  isUsbConnected?: boolean;
  connectionStatus?: ConnectionStatus;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  setActiveSection,
  vuPercent,
  gridHealthScore,
  neutralCurrent,
  isSelfHealingActive,
  onConnectUSB,
  isUsbConnected = false,
  connectionStatus = 'idle',
}) => {
  const vuRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (vuRef.current) {
      animate(vuRef.current, {
        innerHTML: [parseFloat(vuRef.current.innerText) || 0, vuPercent],
        easing: 'easeOutExpo',
        round: 10,
        duration: 800,
        update: function (anim) {
          if (vuRef.current && anim.animations && anim.animations.length > 0) {
            vuRef.current.innerHTML = (Math.round(Number(anim.animations[0].currentValue) * 10) / 10).toFixed(1);
          }
        },
      });
    }
  }, [vuPercent]);

  const navItems = [
    { id: 'landing', label: 'Overview', icon: Zap },
    { id: 'digital-twin', label: 'Digital Twin', icon: Radio, badge: 'Live' },
    { id: 'ai-optimization', label: 'Decision Engine', icon: Cpu, badge: 'Edge AI' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'events', label: 'Event Log', icon: Activity },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-[#FFFFFF] border-b border-[#1B0C0C] py-2.5 px-4 md:px-6 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 lg:gap-6">
        
        {/* Logo and App Title */}
        <div 
          className="flex items-center gap-3 cursor-pointer shrink-0" 
          onClick={() => setActiveSection('landing')}
        >
          <div className="flex items-center justify-center w-9 h-9 bg-[#FFDE42] border border-[#1B0C0C] rounded-sm text-[#1B0C0C] shrink-0">
            <Zap className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div className="shrink-0">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-lg text-[#1B0C0C] tracking-wide leading-none">REhost</span>
            </div>
            <p className="text-[11px] text-[#313E17] font-medium hidden sm:block mt-0.5 whitespace-nowrap">
              Distributed Edge Intelligence Platform
            </p>
          </div>
        </div>

        {/* Center Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 bg-[#F5F6F0] p-1 border border-[#1B0C0C] rounded-sm overflow-x-auto scrollbar-none min-w-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-sm text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#1B0C0C] bg-[#FFDE42] border border-[#1B0C0C]'
                    : 'text-[#313E17] hover:text-[#1B0C0C] hover:bg-[#FFFFFF]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
                <span>{item.label}</span>
                {item.badge && (
                  <span className={`px-1.5 py-0.5 text-[9px] font-mono rounded-full font-bold leading-none shrink-0 ${
                    isActive 
                      ? 'bg-[#1B0C0C] text-[#FFDE42]' 
                      : 'bg-[#4C5C2D] text-[#FFFFFF]'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Status Ticker & USB Connect */}
        <div className="flex items-center gap-3 shrink-0">
          
          {onConnectUSB && (
            <button 
              onClick={onConnectUSB}
              disabled={connectionStatus === 'connecting'}
              className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#1B0C0C] text-xs font-bold transition-all ${
                connectionStatus === 'connecting'
                  ? 'bg-[#FFDE42]/60 text-[#1B0C0C] cursor-wait'
                  : isUsbConnected 
                  ? 'bg-[#4C5C2D] text-[#FFFFFF] hover:bg-[#3a4a1f]' 
                  : 'bg-[#FFDE42] text-[#1B0C0C] hover:bg-[#F0CF30] shadow-[2px_2px_0px_0px_rgba(27,12,12,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none'
              }`}
            >
              {connectionStatus === 'connecting' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Cpu className="w-3.5 h-3.5" />
              )}
              {connectionStatus === 'connecting' ? 'Connecting...' : isUsbConnected ? 'Hardware Linked' : 'Connect USB'}
            </button>
          )}

          <div className="flex items-center gap-2.5 px-3 py-1.5 bg-[#F5F6F0] border border-[#1B0C0C] rounded-sm text-xs font-mono whitespace-nowrap">
            <div className="flex items-center gap-1.5">
              <Activity className={`w-3.5 h-3.5 shrink-0 ${vuPercent < 2 ? 'text-[#4C5C2D]' : 'text-[#FF4757] animate-pulse'}`} />
              <span className="text-[#313E17] font-sans font-bold">VU%:</span>
              <span 
                ref={vuRef} 
                className={`font-bold tabular-nums inline-block min-w-[40px] text-right ${vuPercent < 2 ? 'text-[#1B0C0C]' : 'text-[#FF4757]'}`}
              >
                {vuPercent.toFixed(1)}
              </span>
              <span className={`font-bold ${vuPercent < 2 ? 'text-[#1B0C0C]' : 'text-[#FF4757]'}`}>%</span>
            </div>
            <div className="h-3 w-[1px] bg-[#1B0C0C] shrink-0"></div>
            <div className="flex items-center gap-1.5">
              <span className="text-[#313E17] font-sans font-bold">Neutral:</span>
              <span className="font-bold text-[#4C5C2D]">
                {neutralCurrent}A
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Mobile Navigation Bar */}
      <div className="md:hidden flex items-center justify-around mt-2 p-1 bg-[#F5F6F0] border border-[#1B0C0C] rounded-sm overflow-x-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`flex flex-col items-center gap-1 p-1.5 text-[10px] font-bold whitespace-nowrap shrink-0 ${
                isActive ? 'text-[#1B0C0C] bg-[#FFDE42] border border-[#1B0C0C] rounded-sm' : 'text-[#313E17]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};

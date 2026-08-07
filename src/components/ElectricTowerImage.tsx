import React from 'react';

interface ElectricTowerImageProps {
  className?: string;
}

export const ElectricTowerImage: React.FC<ElectricTowerImageProps> = ({ className = '' }) => {
  return (
    <div className={`relative w-full h-full min-h-[280px] sm:min-h-[340px] bg-[#F5F6F0] border border-[#1B0C0C] rounded-sm p-3 flex items-center justify-center overflow-hidden group ${className}`}>
      
      {/* Background Subtle Grid Pattern */}
      <div 
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(#1B0C0C 1px, transparent 1px)`,
          backgroundSize: '16px 16px',
        }}
      />

      {/* Radial Electric Yellow Glow Effect */}
      <div className="absolute w-52 h-52 rounded-full bg-[#FFDE42] opacity-25 blur-2xl top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none" />

      {/* Uploaded Electric Transmission Tower Image */}
      <img 
        src="/electric-tower.jpeg" 
        alt="High Voltage Transmission Tower Pylon with Electric Arcs"
        className="w-full h-full max-h-[380px] object-contain object-center drop-shadow-md transition-transform duration-500 group-hover:scale-[1.02] z-10"
      />

      {/* Floating Status Tag Overlay */}
      <div className="absolute top-3 right-3 bg-[#FFDE42] border border-[#1B0C0C] px-2.5 py-1 rounded-sm text-[10px] font-mono font-extrabold text-[#1B0C0C] shadow-sm z-20">
        11kV High Tension Pylon
      </div>

    </div>
  );
};


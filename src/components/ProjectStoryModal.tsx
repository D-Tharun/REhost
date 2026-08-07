import React, { useState } from 'react';
import { X, ArrowRight, ArrowLeft, ShieldCheck, Zap } from 'lucide-react';
import ElectricBorder from './ElectricBorder';

interface ProjectStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProjectStoryModal: React.FC<ProjectStoryModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const storySteps = [
    {
      title: '1. The Unbalance Challenge',
      subtitle: '3-Phase Asymmetry in Low-Voltage Distribution Feeders',
      description: 'Single-phase rooftop solar PV installations and EV fast-charging demand create severe 3-phase current imbalances. When too many solar homes connect to Phase A, its voltage spikes while Phase B and C drop.',
      metric: 'Initial Status: BALANCED',
      badge: 'CONTEXT',
      badgeColor: 'bg-[#F5F6F0] text-[#1B0C0C] border-[#1B0C0C]',
    },
    {
      title: '2. Neutral Current & Overvoltage Trips',
      subtitle: 'Transformer Thermal Stress & Renewable Bottlenecks',
      description: 'Imbalanced phase voltages sum up in the neutral conductor, causing excessive I²R copper heating. Overvoltage trips force smart inverters to shut down, choking renewable hosting capacity.',
      metric: 'Imbalance Limit: IEEE 2%',
      badge: 'THE PROBLEM',
      badgeColor: 'bg-[#FFDE42] text-[#1B0C0C] border-[#1B0C0C]',
    },
    {
      title: '3. Create Unbalance (Simulation)',
      subtitle: 'Demonstrating the Fault Scenario',
      description: 'In the demo, clicking "Create Unbalance" shifts all loads to Phase A. The voltage on Phase A drops (e.g., 3.8V), while B and C rise (e.g., 9.0V). VU% spikes to ~24%, triggering a CRITICAL alert.',
      metric: 'VU% Spikes to 24%',
      badge: 'SIMULATION',
      badgeColor: 'bg-[#FF4757] text-[#FFFFFF] border-[#1B0C0C]',
    },
    {
      title: '4. REhost Edge Intelligence',
      subtitle: 'Microsecond Edge Inferencing at the Substation',
      description: 'The ESP32 microcontroller continuously reads the phase voltages. When it detects VU% > 2%, it triggers the Brute-Force optimizer to evaluate all 8 relay configurations.',
      metric: 'Inferencing: <1 ms',
      badge: 'SOLUTION',
      badgeColor: 'bg-[#FFDE42] text-[#1B0C0C] border-[#1B0C0C]',
    },
    {
      title: '5. Automated Phase Switching',
      subtitle: 'Dynamic Hardware Load Transfer',
      description: 'The ESP32 actuates the electromechanical relay matrix to physically reconnect the loads to underutilized phases, dynamically balancing the system.',
      metric: 'Relay Actuation: ~50 ms',
      badge: 'ACTUATION',
      badgeColor: 'bg-[#4C5C2D] text-[#FFFFFF] border-[#1B0C0C]',
    },
    {
      title: '6. Restored Grid Equilibrium',
      subtitle: 'Restored Grid Health & Unlocked Solar Capacity',
      description: 'The system settles on the best configuration (e.g., Config 6). VU% drops from 24.3% back down to 0.5% — well within IEEE 112 limits. Grid health is restored.',
      metric: 'VU% Restored to <1%',
      badge: 'OUTCOME',
      badgeColor: 'bg-[#4C5C2D] text-[#FFFFFF] border-[#1B0C0C]',
    },
  ];

  const active = storySteps[currentStep];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1B0C0C]/80 backdrop-blur-md">
      <ElectricBorder color="#FFDE42" borderRadius={12}>
        <div className="bg-[#FFFFFF] rounded-xl p-6 md:p-8 max-w-2xl w-full border border-[#1B0C0C] shadow-2xl relative overflow-hidden">
          
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-2 rounded-sm bg-[#F5F6F0] border border-[#1B0C0C] hover:bg-[#FFDE42] text-[#1B0C0C] transition-all cursor-pointer"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>

          {/* Header */}
          <div className="flex items-center gap-2 mb-6">
            <span className="p-2 rounded-sm bg-[#FFDE42] text-[#1B0C0C] border border-[#1B0C0C]">
              <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
            </span>
            <div>
              <h2 className="font-display font-extrabold text-lg text-[#1B0C0C]">REhost Story Walkthrough</h2>
              <p className="text-xs text-[#313E17] font-mono font-bold">Step {currentStep + 1} of {storySteps.length}</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="flex gap-1.5 mb-6">
            {storySteps.map((_, idx) => (
              <div
                key={idx}
                onClick={() => setCurrentStep(idx)}
                className={`h-1.5 flex-1 rounded-sm border border-[#1B0C0C] cursor-pointer transition-all ${
                  idx <= currentStep ? 'bg-[#1B0C0C]' : 'bg-[#F5F6F0]'
                }`}
              ></div>
            ))}
          </div>

          {/* Step Content Card */}
          <div className="p-6 rounded-sm bg-[#F5F6F0] border border-[#1B0C0C] mb-6 min-h-[220px] flex flex-col justify-center">
            <div className="flex items-center justify-between mb-3">
              <span className={`px-2.5 py-1 rounded-sm font-mono text-xs font-bold border ${active.badgeColor}`}>
                {active.badge}
              </span>
              <span className="font-mono text-[11px] font-bold text-[#1B0C0C] bg-[#FFFFFF] border border-[#1B0C0C] px-2.5 py-1 rounded-sm">
                {active.metric}
              </span>
            </div>

            <h3 className="font-display font-extrabold text-xl text-[#1B0C0C] mb-1">{active.title}</h3>
            <p className="text-xs font-mono font-bold text-[#313E17] mb-4">{active.subtitle}</p>

            <p className="text-sm text-[#1B0C0C] font-sans font-medium leading-relaxed">
              {active.description}
            </p>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
              disabled={currentStep === 0}
              className="flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#FFFFFF] border border-[#1B0C0C] hover:bg-[#F5F6F0] disabled:opacity-40 text-[#1B0C0C] font-mono font-bold text-xs transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
              <span>Previous</span>
            </button>

            {currentStep === storySteps.length - 1 ? (
              <button
                onClick={onClose}
                className="flex items-center gap-2 px-6 py-2.5 rounded-sm bg-[#FFDE42] hover:bg-[#F0CF30] text-[#1B0C0C] font-display font-extrabold text-sm border border-[#1B0C0C] shadow-[4px_4px_0px_0px_rgba(27,12,12,1)] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all cursor-pointer"
              >
                <Zap className="w-4 h-4 text-[#1B0C0C] stroke-[2.5]" />
                <span>Start Live Demo</span>
              </button>
            ) : (
              <button
                onClick={() => setCurrentStep((prev) => Math.min(storySteps.length - 1, prev + 1))}
                className="flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#1B0C0C] hover:bg-[#313E17] text-[#FFDE42] font-mono font-bold text-xs border border-[#1B0C0C] transition-all cursor-pointer"
              >
                <span>Next Step</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            )}
          </div>

        </div>
      </ElectricBorder>
    </div>
  );
};

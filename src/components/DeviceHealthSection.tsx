import React from 'react';
import { Layers, Server, Cpu, Battery, Sun } from 'lucide-react';
import { DeviceHealth } from '../types';
import ElectricBorder from './ElectricBorder';

interface DeviceHealthProps {
  devices: DeviceHealth[];
}

export const DeviceHealthSection: React.FC<DeviceHealthProps> = ({ devices }) => {
  return (
    <div className="pt-8 pb-16 px-4 md:px-8 max-w-7xl mx-auto flex flex-col gap-8">
      
      {/* Header */}
      <ElectricBorder color="#FFDE42" borderRadius={4}>
        <div className="border-b border-[#1B0C0C] pb-6 bg-[#FFFFFF] p-6 rounded-sm border">
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-sm bg-[#FFDE42] text-[#1B0C0C] border border-[#1B0C0C]">
              <Layers className="w-4 h-4 stroke-[2.5]" />
            </span>
            <span className="text-xs font-mono font-bold text-[#313E17] uppercase tracking-wider">
              Hardware Prototype Infrastructure
            </span>
          </div>
          <h2 className="font-display text-2xl md:text-3xl font-extrabold text-[#1B0C0C]">
            Device Telemetry & Health Monitoring
          </h2>
          <p className="text-xs md:text-sm text-[#313E17] font-medium mt-1">
            Telemetry of ESP32 Controllers, Electromechanical Relay Modules, Voltage Dividers, and Battery Arrays.
          </p>
        </div>
      </ElectricBorder>

      {/* Devices Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {devices.map((device) => {
          const isWarning = device.status === 'WARNING';
          const Icon =
            device.type === 'transformer'
              ? Server
              : device.type === 'edge_controller'
              ? Cpu
              : device.type === 'bess'
              ? Battery
              : device.type === 'relay_switch'
              ? Layers
              : Sun;

          return (
            <ElectricBorder key={device.id} color="#FFDE42" borderRadius={4}>
              <div
                className="bg-[#FFFFFF] rounded-sm p-6 border border-[#1B0C0C] shadow-sm flex flex-col justify-between h-full"
              >
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-sm bg-[#FFDE42] text-[#1B0C0C] border border-[#1B0C0C]">
                        <Icon className="w-6 h-6 stroke-[2.5]" />
                      </div>
                      <div>
                        <h3 className="font-display font-extrabold text-base text-[#1B0C0C]">{device.name}</h3>
                        <p className="text-xs font-mono font-bold text-[#313E17]">{device.id}</p>
                      </div>
                    </div>

                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-extrabold border ${
                      isWarning
                        ? 'bg-[#FFDE42] text-[#1B0C0C] border-[#1B0C0C]'
                        : 'bg-[#4C5C2D] text-[#FFFFFF] border-[#1B0C0C]'
                    }`}>
                      {device.status}
                    </span>
                  </div>

                  <p className="text-xs text-[#313E17] font-medium mb-4 leading-relaxed">
                    {device.details}
                  </p>
                </div>

                {/* Metrics Breakdown */}
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#1B0C0C] font-mono text-xs">
                  {Object.entries(device.metrics).map(([key, val]) => (
                    <div key={key} className="p-2.5 rounded-sm bg-[#F5F6F0] border border-[#1B0C0C]">
                      <span className="text-[10px] text-[#313E17] font-bold block">{key}</span>
                      <span className="font-extrabold text-[#1B0C0C] text-xs">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </ElectricBorder>
          );
        })}
      </div>

    </div>
  );
};


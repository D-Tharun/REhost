import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import { BarChart3, TrendingUp, Zap, Sun, Activity } from 'lucide-react';
import { mockTimeSeriesData } from '../data/mockGridData';
import ElectricBorder from './ElectricBorder';
import { GridMetrics, AIRecommendation } from '../types';

interface AnalyticsSectionProps {
  metrics: GridMetrics;
  recommendation: AIRecommendation;
}

export const AnalyticsSection: React.FC<AnalyticsSectionProps> = ({ metrics, recommendation }) => {
  const [timeRange, setTimeRange] = useState<'24H' | '7D' | '30D'>('24H');

  return (
    <div className="pt-8 pb-16 px-4 md:px-8 max-w-7xl mx-auto flex flex-col gap-8">
      
      {/* Section Header */}
      <ElectricBorder color="#FFDE42" borderRadius={4}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1B0C0C] bg-[#FFFFFF] p-6 rounded-sm border">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 rounded-sm bg-[#FFDE42] text-[#1B0C0C] border border-[#1B0C0C]">
                <BarChart3 className="w-4 h-4 stroke-[2.5]" />
              </span>
              <span className="text-xs font-mono font-bold text-[#313E17] uppercase tracking-wider">
                Feeder Intelligence Analytics
              </span>
            </div>
            <h2 className="font-display text-2xl md:text-3xl font-extrabold text-[#1B0C0C]">
              Phase Balance & Hosting Capacity Metrics
            </h2>
            <p className="text-xs md:text-sm text-[#313E17] font-medium mt-1">
              Historical optimization logs, neutral conductor thermal impact, and carbon offset tracking.
            </p>
          </div>

          {/* Time Filter Buttons */}
          <div className="flex items-center gap-1 bg-[#F5F6F0] p-1 rounded-full border border-[#1B0C0C] text-xs font-bold">
            {(['24H', '7D', '30D'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3.5 py-1.5 rounded-full font-mono font-extrabold transition-all cursor-pointer ${
                  timeRange === range
                    ? 'bg-[#1B0C0C] text-[#FFDE42]'
                    : 'text-[#313E17] hover:text-[#1B0C0C]'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>
      </ElectricBorder>

      {/* Analytics KPI Header Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <ElectricBorder color="#FFDE42" borderRadius={4}>
          <div className="bg-[#FFFFFF] rounded-sm p-5 border border-[#1B0C0C] shadow-sm h-full">
            <div className="flex items-center justify-between text-[#313E17] text-xs font-bold mb-2">
              <span>Current VU% (IEEE 112)</span>
              <Activity className="w-4 h-4 text-[#1B0C0C]" />
            </div>
            <div className="flex items-baseline gap-2 font-mono">
              <span className="text-2xl font-extrabold text-[#1B0C0C]">{metrics.vuPercent.toFixed(1)}%</span>
              <span className="text-xs text-[#4C5C2D] font-bold">Live</span>
            </div>
            <p className="text-[10px] text-[#313E17] font-bold mt-1">Target threshold: &lt;2.0%</p>
          </div>
        </ElectricBorder>

        <ElectricBorder color="#FFDE42" borderRadius={4}>
          <div className="bg-[#FFFFFF] rounded-sm p-5 border border-[#1B0C0C] shadow-sm h-full">
            <div className="flex items-center justify-between text-[#313E17] text-xs font-bold mb-2">
              <span>Simulated Neutral Current</span>
              <Zap className="w-4 h-4 text-[#4C5C2D]" />
            </div>
            <div className="flex items-baseline gap-2 font-mono">
              <span className="text-2xl font-extrabold text-[#4C5C2D]">{(metrics.vuPercent * 1.5).toFixed(1)} mA</span>
              <span className="text-xs text-[#4C5C2D] font-bold">Estimated</span>
            </div>
            <p className="text-[10px] text-[#313E17] font-bold mt-1">Based on phase voltage delta</p>
          </div>
        </ElectricBorder>

        <ElectricBorder color="#FFDE42" borderRadius={4}>
          <div className="bg-[#FFFFFF] rounded-sm p-5 border border-[#1B0C0C] shadow-sm h-full">
            <div className="flex items-center justify-between text-[#313E17] text-xs font-bold mb-2">
              <span>Brute-Force Execution Time</span>
              <TrendingUp className="w-4 h-4 text-[#1B0C0C]" />
            </div>
            <div className="flex items-baseline gap-2 font-mono">
              <span className="text-2xl font-extrabold text-[#1B0C0C]">{recommendation.executionTimeMs} ms</span>
              <span className="text-xs text-[#313E17] font-bold">ESP32 Compute</span>
            </div>
            <p className="text-[10px] text-[#313E17] font-bold mt-1">8 configurations tested</p>
          </div>
        </ElectricBorder>

        <ElectricBorder color="#FFDE42" borderRadius={4}>
          <div className="bg-[#FFFFFF] rounded-sm p-5 border border-[#1B0C0C] shadow-sm h-full">
            <div className="flex items-center justify-between text-[#313E17] text-xs font-bold mb-2">
              <span>Phase Voltage Stability</span>
              <Sun className="w-4 h-4 text-[#FFDE42]" />
            </div>
            <div className="flex items-baseline gap-2 font-mono">
              <span className="text-2xl font-extrabold text-[#1B0C0C]">{metrics.vuPercent < 2 ? 'Optimal' : 'Poor'}</span>
            </div>
            <p className="text-[10px] text-[#313E17] font-bold mt-1">Hardware Demo Status</p>
          </div>
        </ElectricBorder>

      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Chart 1: 3-Phase Load Profile Area Chart (8 cols) */}
        <div className="lg:col-span-8">
          <ElectricBorder color="#FFDE42" borderRadius={4} className="h-full">
            <div className="bg-[#FFFFFF] rounded-sm p-6 border border-[#1B0C0C] shadow-sm h-full">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-display font-extrabold text-sm text-[#1B0C0C]">3-Phase Voltage Profile (V)</h3>
                  <p className="text-xs text-[#313E17] font-mono font-bold">Voltage fluctuations across phases during prototype operation</p>
                </div>
                <div className="flex items-center gap-3 text-xs font-mono font-bold">
                  <span className="flex items-center gap-1.5 text-[#1B0C0C]"><span className="w-2.5 h-2.5 rounded-full bg-[#FFDE42] border border-[#1B0C0C]"></span> Phase A</span>
                  <span className="flex items-center gap-1.5 text-[#1B0C0C]"><span className="w-2.5 h-2.5 rounded-full bg-[#4C5C2D] border border-[#1B0C0C]"></span> Phase B</span>
                  <span className="flex items-center gap-1.5 text-[#1B0C0C]"><span className="w-2.5 h-2.5 rounded-full bg-[#313E17] border border-[#1B0C0C]"></span> Phase C</span>
                </div>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={mockTimeSeriesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="2 2" stroke="#1B0C0C" opacity={0.15} />
                    <XAxis dataKey="time" stroke="#1B0C0C" tick={{ fontSize: 11, fontWeight: 'bold' }} />
                    <YAxis stroke="#1B0C0C" tick={{ fontSize: 11, fontWeight: 'bold' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#1B0C0C',
                        borderRadius: '4px',
                        color: '#1B0C0C',
                        fontWeight: 'bold',
                      }}
                    />
                    <Area type="monotone" dataKey="phaseA" name="Phase A (V)" stroke="#1B0C0C" strokeWidth={2} fillOpacity={0.8} fill="#FFDE42" />
                    <Area type="monotone" dataKey="phaseB" name="Phase B (V)" stroke="#1B0C0C" strokeWidth={2} fillOpacity={0.8} fill="#4C5C2D" />
                    <Area type="monotone" dataKey="phaseC" name="Phase C (V)" stroke="#1B0C0C" strokeWidth={2} fillOpacity={0.8} fill="#313E17" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </ElectricBorder>
        </div>

        {/* Chart 2: Neutral Conductor Current Drop Line Chart (4 cols) */}
        <div className="lg:col-span-4">
          <ElectricBorder color="#FFDE42" borderRadius={4} className="h-full">
            <div className="bg-[#FFFFFF] rounded-sm p-6 border border-[#1B0C0C] shadow-sm h-full">
              <div className="mb-6">
                <h3 className="font-display font-extrabold text-sm text-[#1B0C0C]">VU% Threshold Tracking</h3>
                <p className="text-xs text-[#313E17] font-mono font-bold">Unbalance metric over the simulated run</p>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mockTimeSeriesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="2 2" stroke="#1B0C0C" opacity={0.15} />
                    <XAxis dataKey="time" stroke="#1B0C0C" tick={{ fontSize: 10, fontWeight: 'bold' }} />
                    <YAxis stroke="#1B0C0C" tick={{ fontSize: 10, fontWeight: 'bold' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#1B0C0C',
                        borderRadius: '4px',
                        color: '#1B0C0C',
                        fontWeight: 'bold',
                      }}
                    />
                    <Line type="monotone" dataKey="vuPercent" name="VU%" stroke="#1B0C0C" strokeWidth={3} dot={{ fill: '#1B0C0C', r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </ElectricBorder>
        </div>

      </div>

    </div>
  );
};


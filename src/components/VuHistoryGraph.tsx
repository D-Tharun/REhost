import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { Activity } from 'lucide-react';
import { VuHistoryPoint } from '../types';
import ElectricBorder from './ElectricBorder';

interface VuHistoryGraphProps {
  data: VuHistoryPoint[];
}

export const VuHistoryGraph: React.FC<VuHistoryGraphProps> = ({ data }) => {
  // Format data for recharts
  const chartData = data.map((point) => ({
    time: `${point.time}s`,
    vuPercent: Math.round(point.vuPercent * 10) / 10,
    label: point.label || '',
  }));

  return (
    <ElectricBorder color="#FFDE42" borderRadius={4}>
      <div className="bg-[#FFFFFF] rounded-sm p-6 border border-[#1B0C0C] shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#1B0C0C] mb-5">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#FFDE42] border border-[#1B0C0C] rounded-sm">
              <Activity className="w-4 h-4 text-[#1B0C0C] stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-display font-extrabold text-sm text-[#1B0C0C]">
                VU% History — Real-Time
              </h3>
              <p className="text-[11px] text-[#313E17] font-mono font-bold">
                IEEE 112 • Last 60 seconds
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono font-bold">
            <span className="flex items-center gap-1 text-[#1B0C0C]">
              <span className="w-4 h-[2px] bg-[#1B0C0C] inline-block" />
              VU%
            </span>
            <span className="flex items-center gap-1 text-[#FF4757]">
              <span className="w-4 h-[2px] border-t-2 border-dashed border-[#FF4757] inline-block" />
              IEEE Limit (2%)
            </span>
          </div>
        </div>

        {/* Chart */}
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="2 2"
                stroke="#1B0C0C"
                opacity={0.1}
              />
              <XAxis
                dataKey="time"
                stroke="#1B0C0C"
                tick={{ fontSize: 10, fontWeight: 'bold' }}
                interval={9}
              />
              <YAxis
                stroke="#1B0C0C"
                tick={{ fontSize: 10, fontWeight: 'bold' }}
                domain={[0, 'auto']}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#1B0C0C',
                  borderRadius: '4px',
                  color: '#1B0C0C',
                  fontWeight: 'bold',
                  fontSize: '12px',
                }}
                formatter={(value: number) => [`${value}%`, 'VU%']}
              />
              {/* IEEE 112 threshold line at 2% */}
              <ReferenceLine
                y={2}
                stroke="#FF4757"
                strokeDasharray="6 3"
                strokeWidth={2}
                label={{
                  value: 'IEEE 112 Limit (2%)',
                  position: 'insideTopRight',
                  fill: '#FF4757',
                  fontSize: 10,
                  fontWeight: 'bold',
                }}
              />
              <Line
                type="monotone"
                dataKey="vuPercent"
                name="VU%"
                stroke="#1B0C0C"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ fill: '#FFDE42', stroke: '#1B0C0C', strokeWidth: 2, r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Info Text */}
        <p className="text-[11px] text-[#313E17] font-medium leading-relaxed mt-4 pt-3 border-t border-[#1B0C0C]">
          The VU% history graph shows the system operating in real-time. The dashed red line marks
          the IEEE 112 threshold of 2%. When VU% crosses this line, the system automatically
          initiates balancing.
        </p>
      </div>
    </ElectricBorder>
  );
};

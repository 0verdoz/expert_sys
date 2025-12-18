import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, TooltipProps } from 'recharts';
import { ChartDataPoint } from '../types';

interface StressChartProps {
  data: ChartDataPoint[];
}

// Custom Tooltip Component
const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload as ChartDataPoint;
    const date = data.timestamp ? new Date(data.timestamp) : new Date();
    
    return (
      <div className="bg-white p-3 border border-slate-200 shadow-xl rounded-lg outline-none z-50 animate-fade-in text-left">
        <p className="text-sm font-bold text-slate-800">{label}</p>
        <p className="text-xs text-slate-500 mb-2">
            {date.toLocaleDateString()} at {date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
        </p>
        <div className="flex items-center gap-2 mb-1">
            <div className={`w-2 h-2 rounded-full ${data.stressLevel > 26 ? 'bg-red-400' : data.stressLevel > 13 ? 'bg-amber-400' : 'bg-teal-400'}`}></div>
            <p className="text-sm font-medium text-slate-700">Level: {data.stressLevel}/40</p>
        </div>
        {data.note && (
           <div className="mt-2 pt-2 border-t border-slate-100">
             <p className="text-xs text-slate-400 italic leading-tight">"{data.note}"</p>
           </div>
        )}
      </div>
    );
  }
  return null;
};

const StressChart: React.FC<StressChartProps> = ({ data }) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="w-full h-72 bg-slate-50/50 p-4 rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-center">
        <p className="text-sm text-slate-400 font-medium">No history yet</p>
        <p className="text-[10px] text-slate-400 mt-1 max-w-[150px]">Assessments from your sessions will appear here automatically.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-72 bg-white p-4 rounded-xl shadow-sm border border-slate-100 mt-4 flex flex-col">
      <div className="mb-4">
          <h4 className="text-sm font-semibold text-slate-700">Daily Stress History</h4>
          <p className="text-[10px] text-slate-400">Persistent across sessions. Click for details.</p>
      </div>
      
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
            <BarChart 
                data={data} 
                margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                onClick={(e) => {
                    if (e && e.activeTooltipIndex !== undefined) {
                        setActiveIndex(e.activeTooltipIndex === activeIndex ? null : e.activeTooltipIndex);
                    } else {
                        setActiveIndex(null);
                    }
                }}
            >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 9, fill: '#94a3b8' }} 
                dy={10}
            />
            <YAxis 
                hide 
                domain={[0, 40]} 
            />
            <Tooltip 
                content={<CustomTooltip />} 
                cursor={{ fill: 'rgba(241, 245, 249, 0.6)' }}
                trigger="click"
                isAnimationActive={false}
            />
            <Bar dataKey="stressLevel" radius={[4, 4, 0, 0]} maxBarSize={30}>
                {data.map((entry, index) => {
                const isActive = activeIndex === index;
                const isHigh = entry.stressLevel > 26;
                const isMod = entry.stressLevel > 13;
                
                let fillColor = isHigh ? '#f87171' : isMod ? '#fbbf24' : '#34d399';
                
                return (
                    <Cell 
                    key={`cell-${index}`} 
                    fill={fillColor} 
                    opacity={activeIndex !== null && !isActive ? 0.3 : 1}
                    stroke={isActive ? '#0f766e' : 'none'}
                    strokeWidth={isActive ? 2 : 0}
                    style={{ transition: 'all 0.3s ease' }}
                    cursor="pointer"
                    />
                );
                })}
            </Bar>
            </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default StressChart;
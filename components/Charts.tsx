import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Cell, ReferenceLine, LabelList 
} from 'recharts';
import { Module2, Module6 } from '../types';

export const ConsensusChart: React.FC<{ data: Module2 }> = ({ data }) => {
  const chartData = [
    { name: 'Implied Growth', value: data.impliedGrowthRate, unit: '%' },
    { name: 'Implied ROIC', value: data.impliedROIC, unit: '%' },
  ];

  return (
    <div className="h-64 w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" />
          <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12, fontFamily: 'monospace'}} />
          <Tooltip 
            cursor={{fill: '#f3f4f6'}}
            contentStyle={{ fontFamily: 'monospace', borderRadius: '0px', border: '1px solid #e5e7eb' }}
          />
          <Bar dataKey="value" fill="#047857" barSize={30}>
            <LabelList dataKey="value" position="right" formatter={(val: number) => `${val}%`} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="text-xs text-center text-gray-500 mt-2 font-mono italic">
        Reverse-DCF Outputs
      </p>
    </div>
  );
};

export const DrawdownChart: React.FC<{ data: Module6 }> = ({ data }) => {
  const chartData = [
    { name: 'Current Price', value: data.currentPrice },
    { name: 'Liquidation Val', value: data.liquidationValue },
  ];
  
  const drawdownPct = data.downsideRisk.toFixed(1);

  return (
    <div className="h-64 w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" tick={{fontSize: 12, fontFamily: 'monospace'}} />
          <YAxis />
          <Tooltip contentStyle={{ fontFamily: 'monospace' }} />
          <Bar dataKey="value" barSize={50}>
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={index === 0 ? '#1f2937' : '#be123c'} />
            ))}
             <LabelList dataKey="value" position="top" formatter={(val: number) => `$${val}`} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="text-center text-red-700 font-bold font-mono mt-2">
        Downside Risk: {drawdownPct}%
      </p>
    </div>
  );
};

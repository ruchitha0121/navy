/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { VoyageLog } from '../types';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { BarChart3, TrendingDown, Leaf, ShieldAlert, Zap } from 'lucide-react';

interface AnalyticsProps {
  voyages: VoyageLog[];
}

export default function AnalyticsDashboard({ voyages }: AnalyticsProps) {
  // Compute overall stats
  const totalDistance = voyages.reduce((sum, v) => sum + v.distance, 0);
  const totalFuel = voyages.reduce((sum, v) => sum + v.fuelUsed, 0);
  const totalEmissions = voyages.reduce((sum, v) => sum + v.emissions, 0);
  const averageSafety = Math.round(voyages.reduce((sum, v) => sum + v.safetyScore, 0) / voyages.length);

  // Formatting recharts data
  const chartData = voyages.map(v => ({
    name: v.vesselName.replace('SeaGuard ', 'SG ').replace('Oceanic ', 'OC '),
    distance: v.distance,
    fuel: v.fuelUsed,
    emissions: v.emissions,
    safety: v.safetyScore
  }));

  // Style customization for recharts Tooltip
  const customTooltipStyle = {
    backgroundColor: '#0f172a',
    border: '1px solid #334155',
    borderRadius: '12px',
    color: '#cbd5e1',
    fontFamily: 'monospace',
    fontSize: '11px'
  };

  return (
    <div className="flex flex-col gap-6">
      {/* High-level stats panel */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md flex flex-col justify-between">
          <span className="text-[10px] font-mono text-slate-400 block uppercase tracking-wider mb-2">Total Distance Voyage</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-slate-100">{totalDistance.toLocaleString()}</span>
            <span className="text-xs font-mono text-slate-400">NM</span>
          </div>
          <p className="text-[9px] text-slate-500 font-mono mt-2">Cumulative merchant routes</p>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md flex flex-col justify-between">
          <span className="text-[10px] font-mono text-slate-400 block uppercase tracking-wider mb-2">Fuel Consumed</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-slate-100">{totalFuel.toLocaleString()}</span>
            <span className="text-xs font-mono text-slate-400">Metric Tons</span>
          </div>
          <p className="text-[9px] text-slate-500 font-mono mt-2 flex items-center gap-1">
            <TrendingDown className="w-3 h-3 text-emerald-400" />
            <span className="text-emerald-400 font-bold">12.5% Fuel Optimized</span>
          </p>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md flex flex-col justify-between">
          <span className="text-[10px] font-mono text-slate-400 block uppercase tracking-wider mb-2">CO2 Carbon Load</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-slate-100">{totalEmissions.toFixed(1)}</span>
            <span className="text-xs font-mono text-slate-400">MT CO2</span>
          </div>
          <p className="text-[9px] text-slate-500 font-mono mt-2 flex items-center gap-1">
            <Leaf className="w-3 h-3 text-emerald-400" />
            <span>Green Ship compliance</span>
          </p>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md flex flex-col justify-between">
          <span className="text-[10px] font-mono text-slate-400 block uppercase tracking-wider mb-2">Fleet Safety Index</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-slate-100">{averageSafety}</span>
            <span className="text-xs font-mono text-slate-400">/ 100</span>
          </div>
          <p className="text-[9px] text-slate-500 font-mono mt-2 flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-cyan-400 font-bold">Class A Secure rating</span>
          </p>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Fuel & Emissions Bar Chart */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-yellow-400" />
            <h3 className="text-sm font-bold text-slate-100 font-sans">Fuel Consumption & CO2 Carbon Load</h3>
          </div>
          <div className="w-full h-64 font-mono text-[9px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.15)" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip contentStyle={customTooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                <Bar dataKey="fuel" name="Fuel Used (MT)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="emissions" name="Carbon Load (CO2 MT)" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Safety Scores & Distance Line Chart */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-bold text-slate-100 font-sans">Safety Index & Voyage Milestones</h3>
          </div>
          <div className="w-full h-64 font-mono text-[9px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.15)" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip contentStyle={customTooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                <Line type="monotone" dataKey="safety" name="Safety Score" stroke="#06b6d4" strokeWidth={2.5} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="distance" name="Distance (NM)" stroke="#6366f1" strokeWidth={1.5} strokeDasharray="4 4" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* AI Carbon reduction recommendations */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
        <h4 className="text-sm font-bold text-slate-100 mb-3">AI Fuel & Carbon Emission Optimization Advice</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-[10px] text-slate-400">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80">
            <span className="text-cyan-400 font-bold uppercase block mb-1">Optimum Trim Assist</span>
            <p className="leading-relaxed">
              Adjusting vessel trim dynamically by 0.35m aft based on actual ballast loading reduces wave-making resistance by 3.2%, achieving 4.8 MT fuel savings across high-density transits.
            </p>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80">
            <span className="text-yellow-400 font-bold uppercase block mb-1">Weather Routing Advantage</span>
            <p className="leading-relaxed">
              Evading the outer wave envelope of Cyclone Tauktae by altering heading 4° starboard saves structural fatigue and saves 8.5 MT fuel compared to struggling against 8m head-swells.
            </p>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80">
            <span className="text-emerald-400 font-bold uppercase block mb-1">Eco-Speed Profiles</span>
            <p className="leading-relaxed">
              Lowering service speed profile from 16 knots to 13.5 knots on cargo fairways reduces daily cylinder wear and cuts carbon emissions by 24% without impacting contracted laycan constraints.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

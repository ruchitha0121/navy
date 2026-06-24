/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { WeatherAlert } from '../types';
import { Wind, Waves, Compass, CloudRain, Eye, Thermometer, AlertTriangle, CloudSun } from 'lucide-react';

interface WeatherProps {
  alerts: WeatherAlert[];
}

export default function WeatherDashboard({ alerts }: WeatherProps) {
  const [selectedAlert, setSelectedAlert] = useState<WeatherAlert | null>(alerts[0] || null);

  // High fidelity marine telemetry gauges
  const telemetry = [
    { label: 'Wind Velocity', value: '28 Knots', sub: 'Direction: 245° WSW', icon: Wind, status: 'Moderate', code: 'Yellow' },
    { label: 'Significant Wave Swell', value: '3.4 Meters', sub: 'Period: 8.5s South', icon: Waves, status: 'Moderate', code: 'Yellow' },
    { label: 'Ocean Surface Current', value: '1.8 Knots', sub: 'Direction: 080° E', icon: Compass, status: 'Safe', code: 'Green' },
    { label: 'Precipitation Risk', value: '85%', sub: 'Heavy convective squalls', icon: CloudRain, status: 'Danger', code: 'Red' },
    { label: 'Horizontal Visibility', value: '4.5 NM', sub: 'Reduced in rain sectors', icon: Eye, status: 'Moderate', code: 'Yellow' },
    { label: 'Sea Surface Temp', value: '27.4 °C', sub: 'Tropical thermal layer', icon: Thermometer, status: 'Safe', code: 'Green' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Telemetry Grid */}
      <div className="lg:col-span-2 flex flex-col gap-5">
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <CloudSun className="w-5 h-5 text-cyan-400" />
              <span>Real-Time Marine Weather Telemetry</span>
            </h3>
            <span className="text-[10px] font-mono bg-cyan-950 text-cyan-400 border border-cyan-500/20 px-2.5 py-1 rounded-full">
              LIVE BROADCAST (VHF-DSC Sync)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {telemetry.map((t, idx) => {
              const Icon = t.icon;
              const statusBg =
                t.code === 'Red' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                t.code === 'Yellow' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                'bg-emerald-500/10 border-emerald-500/20 text-emerald-400';

              return (
                <div key={idx} className="bg-slate-950/40 border border-slate-800/80 p-4 rounded-xl flex flex-col justify-between h-32">
                  <div className="flex justify-between items-start">
                    <div className="p-2 bg-slate-900 rounded-lg text-slate-300">
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border ${statusBg}`}>
                      {t.status}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 block uppercase tracking-wider">{t.label}</span>
                    <span className="text-base font-bold text-slate-100">{t.value}</span>
                    <span className="text-[10px] font-mono text-slate-500 block">{t.sub}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cyclone Forecasting & Satellite Integration */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
          <h3 className="text-sm font-bold text-slate-100 mb-3 font-sans">Active Hurricane & Storm Evasion Guidance</h3>
          <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-950/40 border border-red-500/30 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6 text-red-500 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-red-400 font-bold tracking-widest block uppercase">CRITICAL SYSTEM ADVISORY</span>
              <p className="text-xs text-slate-300 leading-relaxed mt-1">
                Deep depression over west-central Arabian Sea has intensified into Class-4 Cyclone. Winds speeds near center reaching 105 knots. Vessel routing through coordinates Lat 14°N Lng 65°E must divert immediately. Extreme sea-state swell exceeding 11 meters.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Storm Alerts Sidebar Register */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md flex flex-col h-[490px]">
        <h3 className="text-sm font-bold text-slate-100 mb-4 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          <span>Active Weather & Security Alerts</span>
        </h3>

        <div className="flex-1 overflow-y-auto space-y-3 scrollbar-none">
          {alerts.map(alert => {
            const isCritical = alert.severity === 'Critical';
            const isActive = selectedAlert?.id === alert.id;
            return (
              <div
                key={alert.id}
                onClick={() => setSelectedAlert(alert)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all duration-300 ${
                  isActive
                    ? 'bg-gradient-to-r from-slate-900 to-slate-900/80 border-slate-600'
                    : 'bg-slate-950/40 border-slate-900 hover:border-slate-800'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${
                    isCritical
                      ? 'bg-red-950/80 text-red-400 border-red-500/30 animate-pulse'
                      : 'bg-amber-950/80 text-amber-400 border-amber-500/30'
                  }`}>
                    {alert.type} - {alert.severity}
                  </span>
                  <span className="text-[8px] font-mono text-slate-500">{alert.timestamp}</span>
                </div>
                <h4 className="text-xs font-bold text-slate-200 mt-1.5">{alert.title}</h4>
                <p className="text-[10px] text-slate-400 line-clamp-1 mt-1 font-mono">{alert.location}</p>
              </div>
            );
          })}
        </div>

        {selectedAlert && (
          <div className="bg-slate-950/50 border border-slate-800/80 p-4 rounded-xl mt-4">
            <h4 className="text-xs font-bold text-slate-200 mb-1 font-sans">{selectedAlert.title}</h4>
            <span className="text-[9px] font-mono text-slate-500 block mb-2 uppercase">{selectedAlert.location}</span>
            <p className="text-[10px] text-slate-400 leading-relaxed font-mono">{selectedAlert.description}</p>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { PortInfo, RoutePlanResult } from '../types';
import { Navigation, Play, ShieldAlert, Cpu, Sparkles, Flame, Cloud, HelpCircle, Loader2 } from 'lucide-react';

interface RoutePlannerProps {
  ports: PortInfo[];
  onRouteCalculated: (result: RoutePlanResult, origin: string, destination: string) => void;
  activeRoute: Array<{ lat: number; lng: number; name?: string }> | null;
}

export default function RoutePlanner({ ports, onRouteCalculated, activeRoute }: RoutePlannerProps) {
  const [origin, setOrigin] = useState<string>('Port of Singapore');
  const [destination, setDestination] = useState<string>('Port of Chennai');
  const [vesselType, setVesselType] = useState<string>('Container Ship');
  const [hazardLevel, setHazardLevel] = useState<string>('None');
  const [cruiseSpeed, setCruiseSpeed] = useState<number>(14);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [routeResult, setRouteResult] = useState<RoutePlanResult | null>(null);
  const [loadingPhase, setLoadingPhase] = useState<string>('');

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (origin === destination) {
      setError('Origin and Destination ports must be different.');
      return;
    }

    setLoading(true);
    setError(null);
    setRouteResult(null);

    const phases = [
      'Scanning satellite weather arrays...',
      'Retrieving active GMDSS cyclone coordinate maps...',
      'Plotting optimal bathymetric channels...',
      'Evaluating piracy risk zones at high-risk sectors...',
      'Calculating fuel spray metrics & carbon load curves...',
      'Formatting secure navigation overlays...'
    ];

    let phaseIndex = 0;
    setLoadingPhase(phases[0]);
    const phaseInterval = setInterval(() => {
      phaseIndex = (phaseIndex + 1) % phases.length;
      setLoadingPhase(phases[phaseIndex]);
    }, 1800);

    try {
      const res = await fetch('/api/route-planner', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ origin, destination, vesselType, hazardLevel, cruiseSpeed })
      });

      if (!res.ok) {
        throw new Error('Failed to compute route from server.');
      }

      const data = await res.json();
      setRouteResult(data);
      onRouteCalculated(data, origin, destination);
    } catch (err: any) {
      console.error(err);
      setError('Failed to compute AI route. Check server connectivity.');
    } finally {
      clearInterval(phaseInterval);
      setLoading(false);
    }
  };

  const getRiskBadge = (score: number) => {
    if (score < 20) return <span className="bg-emerald-950/80 text-emerald-400 border border-emerald-500/30 px-2 py-1 rounded-md text-[10px] font-bold font-mono">LOW RISK</span>;
    if (score < 40) return <span className="bg-amber-950/80 text-amber-400 border border-amber-500/30 px-2 py-1 rounded-md text-[10px] font-bold font-mono">MODERATE RISK</span>;
    return <span className="bg-red-950/80 text-red-400 border border-red-500/30 px-2 py-1 rounded-md text-[10px] font-bold font-mono animate-pulse">HIGH RISK</span>;
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 bg-cyan-950 rounded-xl border border-cyan-500/20 text-cyan-400">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100">AI Voyage Routing Engine</h2>
            <p className="text-xs text-slate-400 font-mono">Powered by Gemini 3.5 Flash Model</p>
          </div>
        </div>

        <form onSubmit={handleCalculate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono font-bold text-slate-400 mb-2">ORIGIN PORT</label>
            <select
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-slate-100 rounded-xl px-4 py-3 text-xs focus:border-cyan-500/60 focus:outline-none"
            >
              {ports.map(port => (
                <option key={port.id} value={port.name}>{port.name} ({port.country})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono font-bold text-slate-400 mb-2">DESTINATION PORT</label>
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-slate-100 rounded-xl px-4 py-3 text-xs focus:border-cyan-500/60 focus:outline-none"
            >
              {ports.map(port => (
                <option key={port.id} value={port.name}>{port.name} ({port.country})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono font-bold text-slate-400 mb-2">VESSEL CLASSIFICATION</label>
            <select
              value={vesselType}
              onChange={(e) => setVesselType(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-slate-100 rounded-xl px-4 py-3 text-xs focus:border-cyan-500/60 focus:outline-none"
            >
              <option value="Oil Tanker">Oil Tanker (ULCC)</option>
              <option value="Container Ship">Super Post-Panamax Container Ship</option>
              <option value="Bulk Carrier">Capesize Bulk Carrier</option>
              <option value="LNG Carrier">Liquefied Natural Gas Carrier</option>
              <option value="Chemical Tanker">Chemical Carrier</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono font-bold text-slate-400 mb-2">HAZARDOUS CARGO CLASS</label>
            <select
              value={hazardLevel}
              onChange={(e) => setHazardLevel(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-slate-100 rounded-xl px-4 py-3 text-xs focus:border-cyan-500/60 focus:outline-none"
            >
              <option value="None">Class 9: Miscellaneous Safe Cargo</option>
              <option value="Low">Class 3: Flammable Liquids (Low Risk)</option>
              <option value="High">Class 2: Compressed Gases (High Risk)</option>
              <option value="Hazardous">Class 1: Explosives / Severe Toxic Hazards</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono font-bold text-slate-400 mb-2">CRUISE SPEED: {cruiseSpeed} KNOTS</label>
            <input
              type="range"
              min={10}
              max={22}
              step={0.5}
              value={cruiseSpeed}
              onChange={(e) => setCruiseSpeed(parseFloat(e.target.value))}
              className="w-full accent-cyan-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
              <span>10 kts (Eco)</span>
              <span>22 kts (Max)</span>
            </div>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold py-3 px-4 rounded-xl text-xs font-sans flex items-center justify-center gap-2 cursor-pointer select-none transition-all duration-300 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>CALCULATING PATH...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-slate-950 animate-pulse" />
                  <span>COMPUTE SECURE AI ROUTE</span>
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-4 p-4 bg-red-950/20 border border-red-900/40 text-red-400 rounded-xl text-xs font-mono">
            {error}
          </div>
        )}
      </div>

      {/* Loading Overlay State */}
      {loading && (
        <div className="bg-slate-900/30 border border-slate-800/40 p-10 rounded-2xl flex flex-col items-center justify-center gap-4 text-center">
          <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
          <h3 className="text-sm font-bold text-slate-100 font-mono tracking-wider">AI CO-PILOT COMPUTING</h3>
          <p className="text-xs text-slate-400 font-mono animate-pulse">{loadingPhase}</p>
        </div>
      )}

      {/* Route planning result info panel */}
      {routeResult && !loading && (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md animate-fade-in">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-4 mb-4">
            <div>
              <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-wider block">NAVIGATION ASSESSMENT</span>
              <h3 className="text-base font-bold text-slate-100">{origin} → {destination}</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400">Voyage Risk:</span>
              {getRiskBadge(routeResult.riskScore)}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800/60 font-mono">
              <span className="text-[10px] text-slate-400 block mb-1 uppercase">Distance</span>
              <span className="text-lg font-bold text-slate-100">{routeResult.distance}</span>
              <span className="text-[10px] text-slate-400 ml-1">NM</span>
            </div>
            <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800/60 font-mono">
              <span className="text-[10px] text-slate-400 block mb-1 uppercase">Duration (ETA)</span>
              <span className="text-lg font-bold text-slate-100">{(routeResult.timeHours / 24).toFixed(1)}</span>
              <span className="text-[10px] text-slate-400 ml-1">Days</span>
              <span className="text-slate-500 text-[10px] block mt-0.5">({routeResult.timeHours} Hours)</span>
            </div>
            <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800/60 font-mono">
              <span className="text-[10px] text-slate-400 block mb-1 uppercase">Fuel Optimization</span>
              <div className="flex items-center gap-1.5 text-yellow-400 mt-1">
                <Flame className="w-4 h-4 shrink-0" />
                <span className="text-xs font-bold font-sans">EC-Mode</span>
              </div>
              <span className="text-[9px] text-slate-500 block leading-tight mt-1">{routeResult.fuelEfficiency}</span>
            </div>
            <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800/60 font-mono">
              <span className="text-[10px] text-slate-400 block mb-1 uppercase">CO2 Emissions</span>
              <div className="flex items-center gap-1.5 text-emerald-400 mt-1">
                <Cloud className="w-4 h-4 shrink-0" />
                <span className="text-base font-bold">{routeResult.carbonEmission}</span>
                <span className="text-[10px]">MT</span>
              </div>
              <span className="text-[9px] text-slate-500 block mt-1">Carbon tax indexed</span>
            </div>
          </div>

          <div className="flex flex-col gap-4 font-sans text-xs">
            <div className="p-4 bg-slate-950/40 border border-slate-800 rounded-xl">
              <div className="font-bold text-slate-200 mb-1 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-cyan-400" />
                <span>Routing Safety Breakdown:</span>
              </div>
              <p className="text-slate-400 leading-relaxed text-[11px] font-mono">{routeResult.explanation}</p>
            </div>

            <div className="p-4 bg-slate-950/40 border border-slate-800 rounded-xl">
              <div className="font-bold text-slate-200 mb-1">Weather Forecast Array:</div>
              <p className="text-slate-400 leading-relaxed text-[11px] font-mono">{routeResult.weatherForecast}</p>
            </div>

            <div className="p-4 bg-cyan-950/10 border border-cyan-800/30 rounded-xl text-cyan-400">
              <div className="font-bold mb-1 font-mono text-[10px] uppercase tracking-wider">Waypoint Plan Plotted on Map:</div>
              <div className="flex flex-wrap gap-2 mt-2">
                {routeResult.route.map((node, i) => (
                  <div key={i} className="flex items-center gap-1 bg-slate-950/80 border border-slate-800 px-2 py-1 rounded-md text-[10px] font-mono text-slate-300">
                    <span className="text-cyan-400 font-bold">{i+1}.</span>
                    <span>{node.name}</span>
                    <span className="text-slate-500 text-[9px]">({node.lat.toFixed(1)}°N, {node.lng.toFixed(1)}°E)</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

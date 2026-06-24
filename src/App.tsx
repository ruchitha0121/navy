/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Vessel, WeatherAlert, PortInfo, MaintenanceItem, VoyageLog, RoutePlanResult } from './types';
import {
  DEFAULT_VESSELS,
  DEFAULT_ALERTS,
  DEFAULT_PORTS,
  DEFAULT_MAINTENANCE,
  DEFAULT_VOYAGES,
  DEFAULT_CREW,
  getSavedData,
  saveToStorage
} from './utils/mockData';

// Component imports
import Sidebar from './components/Sidebar';
import Map from './components/Map';
import RoutePlanner from './components/RoutePlanner';
import WeatherDashboard from './components/WeatherDashboard';
import CrewSafety from './components/CrewSafety';
import ShipMaintenance from './components/ShipMaintenance';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import AIAssistant from './components/AIAssistant';

// Lucide-react icons
import {
  Compass,
  AlertTriangle,
  Anchor,
  HelpCircle,
  MessageSquare,
  X,
  Radio,
  Clock,
  ShieldAlert,
  Server,
  Terminal,
  ChevronRight,
  BookOpen
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  
  // Loaded state with LocalStorage syncing
  const [vessels, setVessels] = useState<Vessel[]>(() => getSavedData('vessels', DEFAULT_VESSELS));
  const [selectedVessel, setSelectedVessel] = useState<Vessel | null>(vessels[0] || null);
  const [alerts, setAlerts] = useState<WeatherAlert[]>(() => getSavedData('alerts', DEFAULT_ALERTS));
  const [ports] = useState<PortInfo[]>(DEFAULT_PORTS);
  const [maintenance] = useState<MaintenanceItem[]>(DEFAULT_MAINTENANCE);
  const [voyages, setVoyages] = useState<VoyageLog[]>(() => getSavedData('voyages', DEFAULT_VOYAGES));

  // AI Planner States
  const [activeRoute, setActiveRoute] = useState<Array<{ lat: number; lng: number; name?: string }> | null>(null);
  const [activeRouteDetails, setActiveRouteDetails] = useState<{ distance: number; riskScore: number } | null>(null);

  // Floating AI Chat Toggle
  const [showAIChat, setShowAIChat] = useState<boolean>(false);

  // SOS States
  const [sosTriggered, setSosTriggered] = useState<boolean>(false);
  const [sosType, setSosType] = useState<string>('Piracy Attack');
  const [sosLogs, setSosLogs] = useState<string[]>([]);
  const [sosCountdown, setSosCountdown] = useState<number>(0);

  // Selected Port for operational rules
  const [selectedPort, setSelectedPort] = useState<PortInfo>(ports[0]);

  // Clock state representing real-time UTC
  const [utcTime, setUtcTime] = useState<string>('');

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setUtcTime(now.toUTCString().replace('GMT', 'UTC'));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync SOS state changes
  const handleSosClick = () => {
    if (sosTriggered) {
      // Disengage SOS
      setSosTriggered(false);
      setSosCountdown(0);
      setSosLogs([]);
      // Remove critical alert
      const filtered = alerts.filter(a => !a.title.includes('SOS DISTRESS'));
      setAlerts(filtered);
      saveToStorage('alerts', filtered);
      return;
    }

    setSosCountdown(5);
  };

  // SOS Countdown timer
  useEffect(() => {
    if (sosCountdown > 0) {
      const timer = setTimeout(() => {
        setSosCountdown(prev => prev - 1);
        if (sosCountdown === 1) {
          // Trigger actual SOS broadcast
          setSosTriggered(true);
          const shipLocation = selectedVessel || vessels[0];
          const newAlert: WeatherAlert = {
            id: `SOS-${Date.now()}`,
            type: 'Engine Issue',
            severity: 'Critical',
            title: `CRITICAL SOS: Vessel ${shipLocation.name} reporting ${sosType}!`,
            location: `Lat ${shipLocation.lat.toFixed(2)}°N, Lng ${shipLocation.lng.toFixed(2)}°E`,
            description: `Immediate GMDSS support requested. Nature of distress: ${sosType}. Core engines shut down. Lifeboat station alert active.`,
            timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
            lat: shipLocation.lat,
            lng: shipLocation.lng
          };

          const updatedAlerts = [newAlert, ...alerts];
          setAlerts(updatedAlerts);
          saveToStorage('alerts', updatedAlerts);

          // Generate simulated GMDSS transmission feeds
          setSosLogs([
            `[00:01] INITIATING DSC DISTRESS BROADCAST...`,
            `[00:03] GMDSS VHF CH 70 / MF 2182 KHZ TRANSMITTING...`,
            `[00:05] SATELLITE UPLINK INMARSAT-C SYNCHRONIZED...`,
            `[00:12] COSPAS-SARSAT EPIRB BEACON ACKNOWLEDGED BY MRCC...`,
            `[00:25] CHENNAI COAST GUARD COMMUNICATIONS LINK ESTABLISHED.`,
            `[00:38] SAR ASSETS DISPATCHED FROM NEAREST CO-ORDINATION BASE.`,
            `[00:50] AMVER NETWORK COMMERCIAL SHIPS ALERTERD FOR RE-ROUTING...`
          ]);
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [sosCountdown, sosType, selectedVessel]);

  // Handle route planning results mapping
  const handleRouteCalculated = (result: RoutePlanResult, origin: string, destination: string) => {
    setActiveRoute(result.route);
    setActiveRouteDetails({
      distance: result.distance,
      riskScore: result.riskScore
    });

    // Append calculated route to Voyage log records
    const newVoyage: VoyageLog = {
      id: `LOG-${Date.now().toString().slice(-3)}`,
      vesselName: selectedVessel?.name || 'SeaGuard One',
      origin,
      destination,
      departureDate: new Date().toISOString().split('T')[0],
      arrivalDate: new Date(Date.now() + result.timeHours * 3600 * 1000).toISOString().split('T')[0],
      distance: result.distance,
      fuelUsed: parseFloat((result.distance * 0.08).toFixed(1)),
      emissions: result.carbonEmission,
      safetyScore: 100 - result.riskScore,
      riskLevel: result.riskScore < 20 ? 'Low' : result.riskScore < 40 ? 'Medium' : 'High'
    };

    const updatedVoyages = [newVoyage, ...voyages];
    setVoyages(updatedVoyages);
    saveToStorage('voyages', updatedVoyages);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none antialiased">
      {/* Top Header Grid */}
      <header className="bg-slate-900/80 border-b border-slate-800 backdrop-blur-md px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
            <Radio className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-cyan-400 tracking-widest block uppercase font-bold">Maritime Ops Center</span>
            <h1 className="text-sm font-bold tracking-tight text-slate-100">SeaGuard Navigator • AI Platform</h1>
          </div>
        </div>

        {/* Scrolling Weather Warning Ticker */}
        <div className="flex-1 max-w-xl bg-slate-950/60 border border-slate-800/80 rounded-xl px-4 py-2 overflow-hidden h-9 hidden lg:flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 animate-bounce" />
          <div className="text-[10px] font-mono text-amber-400/90 whitespace-nowrap animate-marquee flex gap-12">
            <span>● ACTIVE ADVISORY: Cyclone Tauktae coordinates Lat 14.5°N Lng 65.8°E wind 105kts. Swell wave heights 11m. Diversion mandated.</span>
            <span>● SECURE ZONE: Pirate skiff reported in Bab-el-Mandeb Strait. Ships transit under BMP5 protective watch.</span>
            <span>● PORT UPDATE: Port of Singapore reporting container clearance delay. Ballast declaration mandatory.</span>
          </div>
        </div>

        {/* Telemetry Clock */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-3.5 py-1.5 rounded-xl text-xs font-mono">
            <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="text-slate-300 font-bold">{utcTime || 'SYS TIME CALIBRATING'}</span>
          </div>
          {sosTriggered && (
            <div className="flex items-center gap-2 bg-red-600 border border-red-400 px-3.5 py-1.5 rounded-xl text-xs font-mono text-white animate-pulse">
              <ShieldAlert className="w-4 h-4" />
              <span className="font-bold">GMDSS DISTRESS ACTIVE</span>
            </div>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-6 flex flex-col lg:flex-row gap-6 max-w-7xl mx-auto w-full">
        {/* Sidebar Controls */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          sosTriggered={sosTriggered}
          onSosClick={handleSosClick}
        />

        {/* Center operational dynamic panels */}
        <div className="flex-1 flex flex-col gap-6 overflow-hidden">
          {/* 1. Dashboard Safety Radar Tab */}
          {activeTab === 'dashboard' && (
            <div className="flex flex-col gap-6 animate-fade-in">
              {/* SOS Broadcast countdown interceptor */}
              {sosCountdown > 0 && (
                <div className="p-6 bg-red-950/40 border border-red-500/30 rounded-2xl flex flex-col items-center justify-center text-center gap-3 animate-pulse">
                  <ShieldAlert className="w-12 h-12 text-red-500 animate-bounce" />
                  <h3 className="text-base font-bold text-slate-100 font-mono">EMERGENCY SOS COUNTDOWN TRIGGERED</h3>
                  <p className="text-xs text-slate-400 max-w-md">
                    Warning: Broad-spectrum Satellite EPIRB and GMDSS digital distress signals will broadcast in <span className="text-red-400 font-bold">{sosCountdown}</span> seconds. Nature of distress: <span className="text-red-400 font-bold">{sosType}</span>.
                  </p>
                  <button
                    onClick={() => setSosCountdown(0)}
                    className="mt-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-white px-4 py-2 rounded-xl text-xs font-mono font-bold cursor-pointer transition-colors"
                  >
                    CANCEL SOS BROADCAST
                  </button>
                </div>
              )}

              {/* Radar Map */}
              <Map
                vessels={vessels}
                alerts={alerts}
                ports={ports}
                selectedVessel={selectedVessel}
                onSelectVessel={setSelectedVessel}
                activeRoute={activeRoute}
                activeRouteDetails={activeRouteDetails}
              />

              {/* Dashboard split content */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Vessels Registry Overlay */}
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 backdrop-blur-md">
                  <h3 className="text-sm font-bold text-slate-100 mb-3 flex items-center gap-2">
                    <Compass className="w-4 h-4 text-cyan-400" />
                    <span>Fleet Tracking Register</span>
                  </h3>
                  <div className="space-y-2.5 max-h-56 overflow-y-auto scrollbar-none">
                    {vessels.map(v => {
                      const isSelected = selectedVessel?.id === v.id;
                      const statusBorder =
                        v.status === 'Danger' ? 'border-red-500/20 bg-red-950/15' :
                        v.status === 'Moderate' ? 'border-yellow-500/20 bg-yellow-950/15' :
                        'border-slate-800 bg-slate-950/40';

                      return (
                        <div
                          key={v.id}
                          onClick={() => setSelectedVessel(v)}
                          className={`p-3 rounded-xl border cursor-pointer transition-all duration-300 flex justify-between items-center ${statusBorder} ${
                            isSelected ? 'border-cyan-500/40 shadow-md shadow-cyan-950/10' : ''
                          }`}
                        >
                          <div>
                            <h4 className={`text-xs font-bold ${isSelected ? 'text-cyan-400' : 'text-slate-200'}`}>
                              {v.name}
                            </h4>
                            <span className="text-[10px] font-mono text-slate-500">{v.type} | Heading {v.heading}°</span>
                          </div>
                          <div className="text-right font-mono text-[10px]">
                            <span className="text-slate-300 block font-bold">{v.speed} Knots</span>
                            <span className="text-slate-500 text-[9px]">→ {v.destination}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Distress SOS Dashboard Control panel */}
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 backdrop-blur-md">
                  <h3 className="text-sm font-bold text-slate-100 mb-3 flex items-center gap-2 text-red-400">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Distress Nature Selector</span>
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-mono text-slate-400 mb-1.5 uppercase font-bold">Select Distress Nature</label>
                      <select
                        value={sosType}
                        onChange={(e) => setSosType(e.target.value)}
                        disabled={sosTriggered || sosCountdown > 0}
                        className="w-full bg-slate-950 border border-slate-800 text-slate-100 rounded-xl px-3 py-2 text-xs focus:outline-none"
                      >
                        <option value="Piracy Attack">Piracy / Armed Hijack Risk</option>
                        <option value="Engine Fire">Machinery Space / Engine Room Fire</option>
                        <option value="Severe Flooding">Hull Breach / Severe Water Flooding</option>
                        <option value="Man Overboard">Man Overboard / Crew Medical Emergency</option>
                        <option value="Grounding Impact">Grounding / Collision Impact</option>
                      </select>
                    </div>

                    {sosTriggered && sosLogs.length > 0 ? (
                      <div className="p-3 bg-slate-950 rounded-xl border border-red-500/20 font-mono text-[9px] text-red-400/90 h-28 overflow-y-auto space-y-1">
                        <span className="text-slate-500 block uppercase font-bold mb-1 border-b border-slate-900 pb-1">Emergency Broadcast Stream</span>
                        {sosLogs.map((log, i) => (
                          <div key={i} className="flex gap-1">
                            <span className="text-red-500/50">▶</span>
                            <span>{log}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-center text-center text-[10px] font-mono text-slate-500 h-28">
                        Select nature above and click the red SOS button in the sidebar to activate the GMDSS distress beacon.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. AI Voyage Routing Tab */}
          {activeTab === 'route-planner' && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 animate-fade-in">
              <RoutePlanner
                ports={ports}
                onRouteCalculated={handleRouteCalculated}
                activeRoute={activeRoute}
              />
              <div className="flex flex-col gap-5">
                <Map
                  vessels={vessels}
                  alerts={alerts}
                  ports={ports}
                  selectedVessel={selectedVessel}
                  onSelectVessel={setSelectedVessel}
                  activeRoute={activeRoute}
                  activeRouteDetails={activeRouteDetails}
                />
                
                {/* Port Arrival Rules Directory */}
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 backdrop-blur-md">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                    <div>
                      <h4 className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider">Port Authority Arrival Rules</h4>
                      <h3 className="text-sm font-bold text-slate-100">{selectedPort.name} ({selectedPort.country})</h3>
                    </div>
                    <select
                      value={selectedPort.id}
                      onChange={(e) => {
                        const found = ports.find(p => p.id === e.target.value);
                        if (found) setSelectedPort(found);
                      }}
                      className="bg-slate-950 border border-slate-800 text-slate-200 text-xs px-3 py-1.5 rounded-lg focus:outline-none"
                    >
                      {ports.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-[10px]">
                    <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-800/80">
                      <span className="text-cyan-400 font-bold block uppercase mb-1">Navigation & Pilotage</span>
                      <p className="text-slate-400 leading-normal">{selectedPort.rules}</p>
                    </div>
                    <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-800/80">
                      <span className="text-yellow-500 font-bold block uppercase mb-1">Customs & Sulfur Cap</span>
                      <p className="text-slate-400 leading-normal">{selectedPort.customs}</p>
                    </div>
                    <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-800/80">
                      <span className="text-emerald-400 font-bold block uppercase mb-1">Bunkering Stations</span>
                      <p className="text-slate-400 leading-normal">{selectedPort.fuelStations}</p>
                    </div>
                    <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-800/80">
                      <span className="text-red-400 font-bold block uppercase mb-1">Trauma Medical Hospital</span>
                      <p className="text-slate-400 leading-normal">{selectedPort.hospitals}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. Weather Cyclone Dashboard Tab */}
          {activeTab === 'weather' && (
            <div className="animate-fade-in">
              <WeatherDashboard alerts={alerts} />
            </div>
          )}

          {/* 4. Crew Vitals & Checklists Tab */}
          {activeTab === 'crew' && (
            <div className="animate-fade-in">
              <CrewSafety initialCrew={DEFAULT_CREW} />
            </div>
          )}

          {/* 5. Propulsion Maintenance Tab */}
          {activeTab === 'maintenance' && (
            <div className="animate-fade-in">
              <ShipMaintenance initialMaintenance={DEFAULT_MAINTENANCE} />
            </div>
          )}

          {/* 6. Fuel Analytics & Carbon Emission Tab */}
          {activeTab === 'analytics' && (
            <div className="flex flex-col gap-6 animate-fade-in">
              <AnalyticsDashboard voyages={voyages} />
              
              {/* Digital Logbook Record */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
                <div className="flex items-center gap-2.5 mb-4">
                  <BookOpen className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-sm font-bold text-slate-100">Historical Shipboard Digital Logbook</h3>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse font-mono text-[10px]">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-500">
                        <th className="pb-2">Log ID</th>
                        <th className="pb-2">Vessel</th>
                        <th className="pb-2">Route Passage</th>
                        <th className="pb-2">Departure / Arrival</th>
                        <th className="pb-2">Distance</th>
                        <th className="pb-2">Fuel (MT)</th>
                        <th className="pb-2">CO2 Load</th>
                        <th className="pb-2 text-right">Safety Index</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40 text-slate-300">
                      {voyages.map(v => (
                        <tr key={v.id} className="hover:bg-slate-900/20">
                          <td className="py-2.5 text-cyan-500 font-bold">{v.id}</td>
                          <td className="py-2.5 font-bold">{v.vesselName}</td>
                          <td className="py-2.5">{v.origin} → {v.destination}</td>
                          <td className="py-2.5">{v.departureDate} / {v.arrivalDate}</td>
                          <td className="py-2.5">{v.distance} NM</td>
                          <td className="py-2.5 text-yellow-500">{v.fuelUsed} MT</td>
                          <td className="py-2.5 text-emerald-400">{v.emissions} MT</td>
                          <td className="py-2.5 text-right font-bold text-cyan-400">{v.safetyScore}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Floating AI Co-Pilot chat drawer */}
      {showAIChat ? (
        <div className="fixed bottom-6 right-6 z-50 w-[380px] shadow-2xl transition-all duration-300">
          <div className="relative">
            <button
              onClick={() => setShowAIChat(false)}
              className="absolute -top-3 -left-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-white p-1.5 rounded-full z-50 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <AIAssistant />
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowAIChat(true)}
          className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold p-4 rounded-full shadow-[0_0_20px_rgba(34,211,238,0.3)] cursor-pointer select-none transition-transform hover:scale-110 flex items-center justify-center border border-cyan-400/40"
          title="Open AI Co-Pilot"
        >
          <MessageSquare className="w-6 h-6" />
        </button>
      )}

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 text-center py-4 text-[10px] font-mono text-slate-600">
        <p>Smart Marine Safety & Navigation System using AI © 2026. Certified GMDSS, SOLAS & COLREGs Compliant Core.</p>
      </footer>
    </div>
  );
}

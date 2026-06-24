/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Compass, ShieldAlert, Navigation, Sun, Users, Wrench, BarChart3, AlertOctagon } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  sosTriggered: boolean;
  onSosClick: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, sosTriggered, onSosClick }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Safety Radar', icon: Compass },
    { id: 'route-planner', label: 'AI Route Planner', icon: Navigation },
    { id: 'weather', label: 'Weather & Cyclone', icon: Sun },
    { id: 'crew', label: 'Crew Safety', icon: Users },
    { id: 'maintenance', label: 'Maintenance Hub', icon: Wrench },
    { id: 'analytics', label: 'Fuel & Emissions', icon: BarChart3 },
  ];

  return (
    <div className="w-full lg:w-64 flex flex-col bg-slate-900/60 border border-slate-800 rounded-2xl p-4 backdrop-blur-md shrink-0 justify-between h-auto lg:h-[700px]">
      <div className="flex flex-col gap-6">
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="relative flex items-center justify-center w-10 h-10 bg-cyan-950/80 border border-cyan-500/40 rounded-xl">
            <Compass className="w-6 h-6 text-cyan-400 animate-pulse" />
            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping" />
          </div>
          <div>
            <h1 className="text-sm font-black text-slate-100 tracking-wider uppercase font-sans">
              SeaGuard
            </h1>
            <span className="text-[10px] font-mono font-bold text-cyan-400/80 tracking-widest block">
              NAVIGATOR
            </span>
          </div>
        </div>

        {/* Separator */}
        <div className="h-px bg-gradient-to-r from-transparent via-slate-800 to-transparent w-full" />

        {/* Navigation Menu */}
        <nav className="flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 scrollbar-none">
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-xs font-sans transition-all duration-300 cursor-pointer whitespace-nowrap lg:whitespace-normal w-auto lg:w-full ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-950/70 to-blue-950/40 border border-cyan-500/40 text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.1)]'
                    : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Emergency SOS Section */}
      <div className="mt-4 lg:mt-0 flex flex-col gap-3 p-3 bg-red-950/15 border border-red-900/40 rounded-xl backdrop-blur-md">
        <div className="flex items-center gap-2 text-red-400">
          <ShieldAlert className="w-4 h-4 animate-bounce" />
          <span className="text-[10px] font-mono font-bold tracking-widest">EMERGENCY CHANNELS</span>
        </div>
        <button
          onClick={onSosClick}
          className={`w-full py-3 px-4 rounded-xl font-bold font-mono text-xs tracking-wider uppercase cursor-pointer transition-all duration-500 flex items-center justify-center gap-2 ${
            sosTriggered
              ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse shadow-[0_0_20px_rgba(220,38,38,0.5)] border border-red-400'
              : 'bg-red-950/60 hover:bg-red-900/80 text-red-400 hover:text-red-300 border border-red-500/50'
          }`}
        >
          <AlertOctagon className="w-4 h-4 shrink-0" />
          <span>{sosTriggered ? 'SOS BROADCASTING' : 'TRIGGER EMERGENCY SOS'}</span>
        </button>
      </div>
    </div>
  );
}

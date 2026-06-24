/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { MaintenanceItem } from '../types';
import { getSavedData, saveToStorage } from '../utils/mockData';
import { Wrench, Settings, Activity, Flame, Calendar, CheckSquare, AlertCircle } from 'lucide-react';

interface MaintenanceProps {
  initialMaintenance: MaintenanceItem[];
}

export default function ShipMaintenance({ initialMaintenance }: MaintenanceProps) {
  const [items, setItems] = useState<MaintenanceItem[]>(() =>
    getSavedData('machinery_maintenance', initialMaintenance)
  );
  const [selectedItem, setSelectedItem] = useState<MaintenanceItem | null>(items[0] || null);

  // Run simulated inspection/service for machinery
  const handleInspect = (id: string) => {
    const today = new Date().toISOString().split('T')[0];
    const nextDateObj = new Date();
    nextDateObj.setMonth(nextDateObj.getMonth() + 3); // 3 months in future
    const nextStr = nextDateObj.toISOString().split('T')[0];

    const updated = items.map(item => {
      if (item.id === id) {
        return {
          ...item,
          status: 'Good' as const,
          lastInspection: today,
          nextInspection: nextStr,
          engineHealth: Math.min(100, item.engineHealth + 10),
          notes: `Inspected and overhauled on ${today} UTC. System benchmark metrics recalibrated successfully.`
        };
      }
      return item;
    });

    setItems(updated);
    saveToStorage('machinery_maintenance', updated);
    
    const syncItem = updated.find(x => x.id === id);
    if (syncItem) setSelectedItem(syncItem);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Machinery Systems List */}
      <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md flex flex-col">
        <div className="flex justify-between items-center mb-5">
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Settings className="w-5 h-5 text-cyan-400 animate-spin-slow" />
              <span>Machinery & Propulsion Health Log</span>
            </h3>
            <span className="text-[10px] font-mono text-slate-400">Main Engine & Critical Auxiliary Watch</span>
          </div>
          <span className="text-[10px] font-mono bg-cyan-950 text-cyan-400 border border-cyan-500/20 px-2.5 py-1 rounded-full">
            TELEMETRY NODE ACTIVE
          </span>
        </div>

        <div className="space-y-3 flex-1 overflow-y-auto scrollbar-none">
          {items.map(item => {
            const isSelected = selectedItem?.id === item.id;
            const isDue = item.status === 'Inspection Due';
            const isUrgent = item.status === 'Urgent Maintenance';
            
            const badgeColor =
              isUrgent ? 'bg-red-950/80 text-red-400 border-red-500/30' :
              isDue ? 'bg-amber-950/80 text-amber-400 border-amber-500/30' :
              'bg-emerald-950/80 text-emerald-400 border-emerald-500/30';

            return (
              <div
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className={`p-4 rounded-xl border cursor-pointer transition-all duration-300 ${
                  isSelected
                    ? 'bg-gradient-to-r from-slate-900 to-slate-900/60 border-slate-600'
                    : 'bg-slate-950/40 border-slate-900/60 hover:border-slate-800'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-[10px] font-mono text-cyan-400 font-bold">{item.id}</span>
                    <h4 className="text-xs font-bold text-slate-200">{item.system}</h4>
                  </div>
                  <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border self-start sm:self-auto ${badgeColor}`}>
                    {item.status}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-3 font-mono text-[10px] text-slate-400">
                  <div>
                    <span className="text-slate-500 block text-[9px] uppercase">Engine Health</span>
                    <span className={`font-bold ${item.engineHealth < 60 ? 'text-red-400' : 'text-slate-200'}`}>
                      {item.engineHealth}%
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[9px] uppercase">Fuel Level</span>
                    <span className="text-slate-200 font-bold">{item.fuelLevel}%</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[9px] uppercase">Next Inspection</span>
                    <span className={`font-bold ${isUrgent || isDue ? 'text-amber-400' : 'text-slate-200'}`}>
                      {item.nextInspection}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected System Operations Control Panel */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md flex flex-col justify-between h-[490px]">
        <div>
          <h3 className="text-sm font-bold text-slate-100 mb-4 flex items-center gap-2">
            <Wrench className="w-4 h-4 text-cyan-400" />
            <span>Inspection & Service Deck</span>
          </h3>

          {selectedItem ? (
            <div className="space-y-4 font-mono text-[11px]">
              <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
                <span className="text-[9px] text-cyan-400 font-bold uppercase block tracking-wider mb-1">SELECTED COMPONENT</span>
                <h4 className="text-xs font-bold text-slate-100 font-sans">{selectedItem.system}</h4>
                <p className="text-slate-500 text-[10px] mt-0.5">Component ID Reference: {selectedItem.id}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                  <span className="text-slate-500 text-[9px] uppercase block">Last Inspected</span>
                  <span className="text-slate-300 font-bold block mt-1">{selectedItem.lastInspection}</span>
                </div>
                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                  <span className="text-slate-500 text-[9px] uppercase block">Due Deadline</span>
                  <span className="text-slate-300 font-bold block mt-1">{selectedItem.nextInspection}</span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-slate-500 text-[9px] uppercase block">Operations Telemetry Logs</span>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 max-h-32 overflow-y-auto leading-relaxed text-slate-400 text-[10px]">
                  {selectedItem.notes}
                </div>
              </div>

              {(selectedItem.status === 'Inspection Due' || selectedItem.status === 'Urgent Maintenance') && (
                <div className="p-3 bg-amber-950/20 border border-amber-900/30 rounded-xl text-amber-400 flex items-start gap-2">
                  <AlertCircle className="w-4.5 h-4.5 shrink-0 text-amber-500" />
                  <p className="text-[10px] leading-tight font-sans">
                    Warning: Maintenance buffer interval reached. Failure to verify systems before ocean passage breaches maritime safety protocols.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center p-6 text-slate-500 text-xs font-mono">
              Please choose a propulsion component to inspect logs.
            </div>
          )}
        </div>

        {selectedItem && (
          <button
            onClick={() => handleInspect(selectedItem.id)}
            className="w-full bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-400 hover:text-cyan-300 py-3 rounded-xl font-mono text-xs font-bold tracking-widest uppercase cursor-pointer select-none transition-all duration-300"
          >
            EXECUTE PHYSICAL INSPECTION
          </button>
        )}
      </div>
    </div>
  );
}

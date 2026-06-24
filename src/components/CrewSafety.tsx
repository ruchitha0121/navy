/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { CrewMember } from '../types';
import { SAFETY_CHECKLIST_ITEMS, getSavedData, saveToStorage } from '../utils/mockData';
import { Heart, Activity, CheckSquare, Square, UserCheck, ShieldAlert, Award, FileSpreadsheet, Plus, Trash2 } from 'lucide-react';

interface CrewProps {
  initialCrew: CrewMember[];
}

export default function CrewSafety({ initialCrew }: CrewProps) {
  const [crew, setCrew] = useState<CrewMember[]>(() => getSavedData('crew_list', initialCrew));
  const [selectedCrew, setSelectedCrew] = useState<CrewMember | null>(crew[0] || null);
  const [checklist, setChecklist] = useState(() => getSavedData('safety_checklist', SAFETY_CHECKLIST_ITEMS));
  
  // Form state for adding new crew members
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRank, setNewRank] = useState('Deck Cadet');
  const [newContact, setNewContact] = useState('');
  const [newEmergency, setNewEmergency] = useState('');

  // Live heart rate and vitals fluctuations simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setCrew(prevCrew => {
        const updated = prevCrew.map(c => {
          // Chief Engineer (C-304) has Distress state, let's keep him high but slightly fluctuating
          const hrDelta = Math.floor(Math.random() * 5) - 2; // -2 to +2
          const o2Delta = Math.floor(Math.random() * 3) - 1; // -1 to +1
          
          let nextHR = c.heartRate + hrDelta;
          let nextO2 = c.bloodOxygen + o2Delta;

          // Clamping bounds
          if (c.healthStatus === 'Distress') {
            nextHR = Math.max(98, Math.min(115, nextHR));
            nextO2 = Math.max(92, Math.min(96, nextO2));
          } else {
            nextHR = Math.max(60, Math.min(85, nextHR));
            nextO2 = Math.max(96, Math.min(100, nextO2));
          }

          return {
            ...c,
            heartRate: nextHR,
            bloodOxygen: nextO2
          };
        });
        saveToStorage('crew_list', updated);
        
        // Keep selected crew synchronized with vitals
        if (selectedCrew) {
          const currentSync = updated.find(x => x.id === selectedCrew.id);
          if (currentSync) setSelectedCrew(currentSync);
        }

        return updated;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [selectedCrew]);

  // Handle checklist toggling
  const handleToggleCheck = (id: string) => {
    const updated = checklist.map(item =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    setChecklist(updated);
    saveToStorage('safety_checklist', updated);
  };

  // Add new crew member
  const handleAddCrew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newMember: CrewMember = {
      id: `C-${Date.now().toString().slice(-3)}`,
      name: newName,
      rank: newRank,
      healthStatus: 'Normal',
      heartRate: 72,
      bloodOxygen: 98,
      temperature: 36.6,
      checkInTime: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
      contact: newContact || '+91 00000 00000',
      emergencyContact: newEmergency || 'None declared',
      digitalId: `ID-MAR-${Math.floor(10000 + Math.random() * 90000)}-${newName.slice(0, 2).toUpperCase()}`
    };

    const updated = [...crew, newMember];
    setCrew(updated);
    saveToStorage('crew_list', updated);
    setSelectedCrew(newMember);

    // Reset Form
    setNewName('');
    setNewRank('Deck Cadet');
    setNewContact('');
    setNewEmergency('');
    setShowAddForm(false);
  };

  // Delete crew member
  const handleDeleteCrew = (id: string) => {
    const updated = crew.filter(c => c.id !== id);
    setCrew(updated);
    saveToStorage('crew_list', updated);
    if (selectedCrew?.id === id) {
      setSelectedCrew(updated[0] || null);
    }
  };

  // Calculating safety checklist progress percentage
  const completedCount = checklist.filter(item => item.completed).length;
  const checklistPercent = Math.round((completedCount / checklist.length) * 100);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Crew Health Board */}
      <div className="lg:col-span-2 flex flex-col gap-5">
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Activity className="w-5 h-5 text-cyan-400" />
                <span>Crew Telemetry & Vitals Tracking</span>
              </h3>
              <span className="text-[10px] font-mono text-slate-400">Shipboard Smart-Sensor Watch Matrix</span>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/30 text-cyan-400 px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{showAddForm ? 'CANCEL' : 'ADD CREW'}</span>
            </button>
          </div>

          {/* Add crew member form modal-styled inline */}
          {showAddForm && (
            <form onSubmit={handleAddCrew} className="bg-slate-950 border border-slate-800 p-4 rounded-xl mb-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">Crew Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chief Officer Elena"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-cyan-500/50"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">Officer Rank</label>
                <select
                  value={newRank}
                  onChange={(e) => setNewRank(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-cyan-500/50"
                >
                  <option value="Captain">Captain</option>
                  <option value="Chief Mate">Chief Mate</option>
                  <option value="Chief Engineer">Chief Engineer</option>
                  <option value="Second Officer">Second Officer</option>
                  <option value="Deck Cadet">Deck Cadet</option>
                  <option value="Bosun">Bosun</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">Vessel Radio/Contact No.</label>
                <input
                  type="text"
                  placeholder="e.g. +91 944..."
                  value={newContact}
                  onChange={(e) => setNewContact(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-cyan-500/50"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">Next of Kin / Emergency Contact</label>
                <input
                  type="text"
                  placeholder="Name & Relationship - Phone"
                  value={newEmergency}
                  onChange={(e) => setNewEmergency(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 text-slate-100 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-cyan-500/50"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end">
                <button
                  type="submit"
                  className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs"
                >
                  Register Officer to Manifest
                </button>
              </div>
            </form>
          )}

          {/* Crew list table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/80 font-mono text-[10px] text-slate-400">
                  <th className="pb-3 pt-1">Crew Name & Rank</th>
                  <th className="pb-3 pt-1">Status</th>
                  <th className="pb-3 pt-1">Heart Rate</th>
                  <th className="pb-3 pt-1">Blood Oxygen</th>
                  <th className="pb-3 pt-1 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 text-xs font-mono">
                {crew.map(c => {
                  const isSelected = selectedCrew?.id === c.id;
                  const isDistress = c.healthStatus === 'Distress';
                  const isFatigued = c.healthStatus === 'Fatigued';
                  
                  const statusColor =
                    isDistress ? 'text-red-400 bg-red-950/35 border-red-500/30' :
                    isFatigued ? 'text-yellow-400 bg-yellow-950/35 border-yellow-500/30' :
                    'text-emerald-400 bg-emerald-950/35 border-emerald-500/30';

                  return (
                    <tr
                      key={c.id}
                      onClick={() => setSelectedCrew(c)}
                      className={`cursor-pointer transition-colors group ${
                        isSelected ? 'bg-slate-900/45 text-cyan-400' : 'hover:bg-slate-900/20 text-slate-300'
                      }`}
                    >
                      <td className="py-3 px-2">
                        <span className="font-bold font-sans block text-slate-200">{c.name}</span>
                        <span className="text-[10px] text-slate-500">{c.rank}</span>
                      </td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded border text-[9px] font-bold ${statusColor}`}>
                          {c.healthStatus}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-1">
                          <Heart className={`w-3.5 h-3.5 ${isDistress ? 'text-red-500 animate-ping' : 'text-red-400'}`} />
                          <span className="font-bold">{c.heartRate} bpm</span>
                        </div>
                      </td>
                      <td className="py-3">
                        <span className="font-bold">{c.bloodOxygen}% SpO2</span>
                      </td>
                      <td className="py-3 text-right pr-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteCrew(c.id);
                          }}
                          className="p-1 hover:text-red-400 text-slate-600 transition-colors"
                          title="Remove crew member"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pre-Voyage Safety Checklist Card */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-cyan-400" />
                <span>Voyage Safety Checklist</span>
              </h3>
              <span className="text-[10px] font-mono text-slate-400">Pre-voyage maritime compliance audit</span>
            </div>
            <div className="flex items-center gap-3 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800/80 font-mono text-[11px]">
              <span className="text-slate-400">Readiness:</span>
              <span className={`font-bold ${checklistPercent === 100 ? 'text-emerald-400' : 'text-cyan-400'}`}>
                {checklistPercent}% Complete
              </span>
            </div>
          </div>

          <div className="space-y-2 max-h-56 overflow-y-auto scrollbar-none">
            {checklist.map(item => (
              <div
                key={item.id}
                onClick={() => handleToggleCheck(item.id)}
                className="flex items-center gap-3 p-3 bg-slate-950/40 hover:bg-slate-950/80 rounded-xl border border-slate-800/60 cursor-pointer select-none transition-colors"
              >
                {item.completed ? (
                  <CheckSquare className="w-4.5 h-4.5 text-cyan-400 shrink-0" />
                ) : (
                  <Square className="w-4.5 h-4.5 text-slate-600 shrink-0" />
                )}
                <div className="flex-1">
                  <span className="text-[9px] font-mono text-cyan-500 uppercase tracking-widest block font-bold">
                    {item.category}
                  </span>
                  <p className={`text-xs ${item.completed ? 'line-through text-slate-500' : 'text-slate-300'}`}>
                    {item.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Digital Officer ID Card Viewer Panel */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md flex flex-col justify-between h-[510px]">
        <div>
          <h3 className="text-sm font-bold text-slate-100 mb-4 flex items-center gap-2">
            <Award className="w-4 h-4 text-cyan-400" />
            <span>Digital Merchant ID Credential</span>
          </h3>

          {selectedCrew ? (
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 shadow-xl relative overflow-hidden font-mono text-[10px]">
              {/* Decorative Hologram Shield */}
              <div className="absolute top-2 right-2 w-14 h-14 border border-cyan-500/10 rounded-full flex items-center justify-center text-cyan-500/5 animate-pulse">
                <Award className="w-10 h-10" />
              </div>

              {/* ID Card Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div>
                  <span className="text-[10px] font-sans font-black text-slate-200 tracking-wider">MERCHANT NAVY</span>
                  <span className="text-[8px] text-cyan-400 block tracking-widest font-mono">SEAFARER DECK IDENTITY</span>
                </div>
                <div className="w-6 h-6 bg-cyan-950 border border-cyan-500/30 rounded flex items-center justify-center text-cyan-400">
                  <Activity className="w-4 h-4" />
                </div>
              </div>

              {/* ID Details */}
              <div className="space-y-3 mb-6">
                <div>
                  <span className="text-slate-500 text-[9px] uppercase">Officer Name:</span>
                  <span className="text-xs text-slate-200 font-sans font-bold block">{selectedCrew.name}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-slate-500 text-[9px] uppercase">Manifest ID:</span>
                    <span className="text-slate-200 font-bold block">{selectedCrew.id}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[9px] uppercase">Radio Contact:</span>
                    <span className="text-slate-200 block text-[9px] truncate">{selectedCrew.contact}</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-slate-500 text-[9px] uppercase">Vessel Rank:</span>
                    <span className="text-cyan-400 font-bold block truncate">{selectedCrew.rank}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[9px] uppercase">Vitals Node:</span>
                    <span className={`font-bold block ${selectedCrew.healthStatus === 'Distress' ? 'text-red-400' : 'text-emerald-400'}`}>
                      {selectedCrew.healthStatus}
                    </span>
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 text-[9px] uppercase">Digital Serial:</span>
                  <span className="text-slate-400 block text-[9px]">{selectedCrew.digitalId}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[9px] uppercase">Emergency Contact (Next of Kin):</span>
                  <span className="text-slate-300 block text-[9px] leading-tight mt-0.5">{selectedCrew.emergencyContact}</span>
                </div>
              </div>

              {/* Hologram barcode footer */}
              <div className="border-t border-slate-900 pt-3 flex items-center justify-between">
                <div>
                  <span className="text-slate-600 text-[8px] uppercase block">Authority:</span>
                  <span className="text-slate-400 text-[8px] uppercase font-sans font-bold">IMO Standard SOLAS Board</span>
                </div>
                <div className="flex gap-0.5 h-6">
                  {Array.from({ length: 18 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-700"
                      style={{
                        width: idx % 3 === 0 ? '1.5px' : idx % 2 === 0 ? '0.5px' : '2.5px',
                        opacity: idx % 4 === 0 ? 0.3 : 0.8
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center p-6 text-slate-500 text-xs font-mono">
              Please manifest a crew seafarer to examine their credentials.
            </div>
          )}
        </div>

        <div className="mt-6 p-4 bg-slate-950/40 border border-slate-800 rounded-xl flex items-center gap-3">
          <div className="p-1.5 bg-cyan-950 rounded-lg text-cyan-400">
            <UserCheck className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[9px] font-mono text-cyan-400 block font-bold">CERTIFICATION KEY</span>
            <span className="text-[10px] text-slate-300">Biometric manifest certified.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

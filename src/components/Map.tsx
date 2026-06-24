/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Vessel, WeatherAlert, PortInfo } from '../types';
import { Anchor, AlertTriangle, Shield, Compass, ZoomIn, ZoomOut, Maximize } from 'lucide-react';

interface MapProps {
  vessels: Vessel[];
  alerts: WeatherAlert[];
  ports: PortInfo[];
  selectedVessel: Vessel | null;
  onSelectVessel: (v: Vessel) => void;
  activeRoute: Array<{ lat: number; lng: number; name?: string }> | null;
  activeRouteDetails: { distance: number; riskScore: number } | null;
}

export default function Map({
  vessels,
  alerts,
  ports,
  selectedVessel,
  onSelectVessel,
  activeRoute,
  activeRouteDetails
}: MapProps) {
  const [zoom, setZoom] = useState<number>(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hoveredItem, setHoveredItem] = useState<{ name: string; details: string; type: string } | null>(null);

  // Map dimensions (SVG coordinates)
  const mapWidth = 800;
  const mapHeight = 450;

  // Convert Lat/Lng to X/Y coordinates
  const convertCoords = (lat: number, lng: number) => {
    // Normalizing longitude -180 to 180 -> 0 to mapWidth
    const x = ((lng + 180) * mapWidth) / 360;
    // Normalizing latitude -90 to 90 -> mapHeight to 0
    const y = ((90 - lat) * mapHeight) / 180;
    return { x, y };
  };

  // Drag handlers for panning
  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!isDragging) return;
    setOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const resetMap = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  // Semi-accurate major continent outline coordinates for a tactical ocean blueprint look
  const continents = [
    // North America
    [[-160, 70], [-100, 70], [-60, 50], [-80, 25], [-100, 20], [-105, 15], [-115, 30], [-125, 45], [-160, 70]],
    // South America
    [[-80, 10], [-50, -5], [-40, -10], [-70, -55], [-75, -50], [-70, -20], [-80, -5], [-80, 10]],
    // Eurasia (Europe + Asia)
    [[10, 70], [80, 75], [160, 70], [140, 35], [120, 20], [105, 10], [100, 1], [80, 10], [70, 20], [45, 15], [35, 30], [25, 40], [-10, 40], [-10, 60], [10, 70]],
    // Africa
    [[-15, 15], [30, 30], [50, 10], [40, -15], [20, -35], [10, -20], [10, 5], [-15, 15]],
    // Australia
    [[115, -20], [145, -15], [150, -35], [115, -35], [115, -20]],
    // India sub-peninsula (explicit focus for South Asia visual)
    [[68, 24], [72, 18], [78, 8], [80, 10], [86, 21]]
  ];

  return (
    <div className="relative w-full h-[500px] rounded-2xl bg-slate-950/90 border border-slate-800 overflow-hidden backdrop-blur-md shadow-2xl">
      {/* Background Grid Lines */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-950/20 via-slate-950/90 to-black pointer-events-none" />
      
      {/* HUD Header */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-3 bg-slate-900/80 border border-slate-700/50 px-4 py-2 rounded-xl backdrop-blur-md">
        <Compass className="w-5 h-5 text-cyan-400 animate-spin-slow" />
        <div>
          <span className="text-xs font-mono text-slate-400 block tracking-wider">SYSTEM ACTIVE</span>
          <span className="text-sm font-bold font-sans text-slate-100">Live Navigation Radar</span>
        </div>
      </div>

      {/* Map Controls */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
        <button
          onClick={() => setZoom(prev => Math.min(prev + 0.5, 4))}
          className="p-2 bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-300 rounded-lg hover:text-cyan-400 backdrop-blur-md transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={() => setZoom(prev => Math.max(prev - 0.5, 1))}
          className="p-2 bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-300 rounded-lg hover:text-cyan-400 backdrop-blur-md transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={resetMap}
          className="p-2 bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-300 rounded-lg hover:text-cyan-400 backdrop-blur-md transition-colors"
          title="Recenter"
        >
          <Maximize className="w-4 h-4" />
        </button>
      </div>

      {/* Hover Info Tooltip */}
      {hoveredItem && (
        <div className="absolute bottom-4 left-4 z-10 bg-slate-900/95 border border-slate-700/60 p-3 rounded-xl backdrop-blur-md shadow-xl max-w-xs font-mono text-xs">
          <div className="flex items-center gap-2 mb-1">
            <span className={`w-2 h-2 rounded-full ${
              hoveredItem.type === 'vessel' ? 'bg-cyan-400' :
              hoveredItem.type === 'port' ? 'bg-emerald-400' : 'bg-red-500 animate-pulse'
            }`} />
            <span className="font-bold text-slate-200 capitalize">{hoveredItem.type}: {hoveredItem.name}</span>
          </div>
          <p className="text-slate-400 leading-relaxed text-[11px]">{hoveredItem.details}</p>
        </div>
      )}

      {/* Active Route HUD Overlay */}
      {activeRoute && activeRouteDetails && (
        <div className="absolute top-20 left-4 z-10 bg-slate-900/90 border border-cyan-800/60 px-4 py-3 rounded-xl backdrop-blur-md max-w-xs">
          <div className="flex items-center gap-2 text-cyan-400 mb-2">
            <Shield className="w-4 h-4" />
            <span className="text-xs font-bold font-mono tracking-wider">AI PATH OVERLAY</span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-[11px]">
            <span className="text-slate-400">Est. Distance:</span>
            <span className="text-slate-100 font-bold">{activeRouteDetails.distance} NM</span>
            <span className="text-slate-400">Risk Factor:</span>
            <span className={`font-bold ${
              activeRouteDetails.riskScore < 20 ? 'text-emerald-400' :
              activeRouteDetails.riskScore < 40 ? 'text-yellow-400' : 'text-red-400'
            }`}>
              {activeRouteDetails.riskScore}%
            </span>
          </div>
        </div>
      )}

      {/* Main SVG Map Canvas */}
      <svg
        className="w-full h-full cursor-grab active:cursor-grabbing select-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <g transform={`translate(${offset.x}, ${offset.y}) scale(${zoom})`}>
          {/* Grid lines (Meridians & Parallels) */}
          {Array.from({ length: 19 }).map((_, i) => {
            const lng = -180 + i * 20;
            const x = ((lng + 180) * mapWidth) / 360;
            return (
              <line
                key={`lng-${lng}`}
                x1={x}
                y1={0}
                x2={x}
                y2={mapHeight}
                stroke="rgba(30, 41, 59, 0.25)"
                strokeWidth={0.5}
                strokeDasharray="4 4"
              />
            );
          })}
          {Array.from({ length: 10 }).map((_, i) => {
            const lat = -90 + i * 20;
            const y = ((90 - lat) * mapHeight) / 180;
            return (
              <line
                key={`lat-${lat}`}
                x1={0}
                y1={y}
                x2={mapWidth}
                y2={y}
                stroke="rgba(30, 41, 59, 0.25)"
                strokeWidth={0.5}
                strokeDasharray="4 4"
              />
            );
          })}

          {/* Continent Landmass Shapes (Tactical Outline) */}
          {continents.map((polygon, i) => {
            const points = polygon
              .map(([lng, lat]) => {
                const { x, y } = convertCoords(lat, lng);
                return `${x},${y}`;
              })
              .join(' ');
            return (
              <polygon
                key={`land-${i}`}
                points={points}
                fill="rgba(15, 23, 42, 0.6)"
                stroke="rgba(51, 65, 85, 0.35)"
                strokeWidth={1}
              />
            );
          })}

          {/* Active Storms & Cyclone Rings */}
          {alerts.map(alert => {
            const { x, y } = convertCoords(alert.lat, alert.lng);
            const isCritical = alert.severity === 'Critical';
            return (
              <g key={alert.id}>
                {/* Hazard Area Ring */}
                <circle
                  cx={x}
                  cy={y}
                  r={isCritical ? 35 : 22}
                  fill={isCritical ? 'rgba(239, 68, 68, 0.08)' : 'rgba(245, 158, 11, 0.05)'}
                  stroke={isCritical ? 'rgba(239, 68, 68, 0.4)' : 'rgba(245, 158, 11, 0.3)'}
                  strokeWidth={1}
                  strokeDasharray="3 3"
                  className={isCritical ? 'animate-pulse' : ''}
                />
                {/* Danger zone epicenter */}
                <circle
                  cx={x}
                  cy={y}
                  r={isCritical ? 10 : 6}
                  fill={isCritical ? 'rgba(239, 68, 68, 0.25)' : 'rgba(245, 158, 11, 0.2)'}
                  className="animate-ping"
                />
                <g
                  transform={`translate(${x - 8}, ${y - 8})`}
                  onMouseEnter={() => setHoveredItem({
                    name: alert.title,
                    details: `${alert.location} - ${alert.description}`,
                    type: 'alert'
                  })}
                  onMouseLeave={() => setHoveredItem(null)}
                  className="cursor-pointer"
                >
                  <AlertTriangle className={`w-4 h-4 ${isCritical ? 'text-red-500' : 'text-amber-500'}`} />
                </g>
              </g>
            );
          })}

          {/* Ports */}
          {ports.map(port => {
            const { x, y } = convertCoords(port.lat, port.lng);
            return (
              <g key={port.id}>
                <circle
                  cx={x}
                  cy={y}
                  r={8}
                  fill="rgba(16, 185, 129, 0.1)"
                  stroke="rgba(16, 185, 129, 0.4)"
                  strokeWidth={0.5}
                />
                <g
                  transform={`translate(${x - 6}, ${y - 6})`}
                  onMouseEnter={() => setHoveredItem({
                    name: port.name,
                    details: `${port.country} | Emergency VHF Ch 16 | Hospitals & Bunkering Available. Click to inspect arrival details.`,
                    type: 'port'
                  })}
                  onMouseLeave={() => setHoveredItem(null)}
                  className="cursor-pointer text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  <Anchor className="w-3 h-3" />
                </g>
              </g>
            );
          })}

          {/* Real-time Glowing AI Planned Route */}
          {activeRoute && activeRoute.length > 1 && (
            <g>
              {/* Path line background glow */}
              <polyline
                points={activeRoute.map(node => {
                  const { x, y } = convertCoords(node.lat, node.lng);
                  return `${x},${y}`;
                }).join(' ')}
                fill="none"
                stroke="rgba(6, 182, 212, 0.45)"
                strokeWidth={4}
                className="blur-sm"
              />
              {/* Path line foreground dashed */}
              <polyline
                points={activeRoute.map(node => {
                  const { x, y } = convertCoords(node.lat, node.lng);
                  return `${x},${y}`;
                }).join(' ')}
                fill="none"
                stroke="#06b6d4"
                strokeWidth={1.5}
                strokeDasharray="6 3"
              />
              {/* Route nodes */}
              {activeRoute.map((node, i) => {
                const { x, y } = convertCoords(node.lat, node.lng);
                return (
                  <g key={`node-${i}`}>
                    <circle
                      cx={x}
                      cy={y}
                      r={i === 0 || i === activeRoute.length - 1 ? 5 : 3.5}
                      fill={i === 0 ? '#10b981' : i === activeRoute.length - 1 ? '#06b6d4' : '#ffffff'}
                      stroke="#0f172a"
                      strokeWidth={1.5}
                    />
                    <text
                      x={x + 7}
                      y={y + 3}
                      fill="#94a3b8"
                      fontSize={8}
                      fontWeight="bold"
                      fontFamily="monospace"
                      className="pointer-events-none"
                    >
                      {node.name || `Waypoint ${i + 1}`}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* Vessels/Ships */}
          {vessels.map(v => {
            const { x, y } = convertCoords(v.lat, v.lng);
            const isSelected = selectedVessel?.id === v.id;
            const statusColor =
              v.status === 'Danger' ? 'text-red-500' :
              v.status === 'Moderate' ? 'text-yellow-400' : 'text-cyan-400';
            
            return (
              <g
                key={v.id}
                onClick={() => onSelectVessel(v)}
                onMouseEnter={() => setHoveredItem({
                  name: v.name,
                  details: `${v.type} | Speed: ${v.speed} kts | Destination: ${v.destination} | Safety Status: ${v.status}`,
                  type: 'vessel'
                })}
                onMouseLeave={() => setHoveredItem(null)}
                className="cursor-pointer group"
              >
                {/* Selection indicator ring */}
                {isSelected && (
                  <circle
                    cx={x}
                    cy={y}
                    r={14}
                    fill="none"
                    stroke="#06b6d4"
                    strokeWidth={1}
                    strokeDasharray="3 2"
                    className="animate-spin-slow"
                  />
                )}
                {/* Small indicator glow */}
                <circle
                  cx={x}
                  cy={y}
                  r={8}
                  fill={
                    v.status === 'Danger' ? 'rgba(239, 68, 68, 0.15)' :
                    v.status === 'Moderate' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(34, 211, 238, 0.15)'
                  }
                />
                {/* Direction arrow / ship marker */}
                <g transform={`translate(${x}, ${y}) rotate(${v.heading})`}>
                  <polygon
                    points="0,-6 -4,4 0,2 4,4"
                    fill={v.status === 'Danger' ? '#ef4444' : v.status === 'Moderate' ? '#f59e0b' : '#22d3ee'}
                    stroke="#020617"
                    strokeWidth={1}
                  />
                </g>
                {/* Vessel name tag (displays on zoom or hover) */}
                <text
                  x={x + 10}
                  y={y - 2}
                  fill={isSelected ? '#22d3ee' : '#cbd5e1'}
                  fontSize={8}
                  fontFamily="monospace"
                  className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                >
                  {v.name}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Map Legend */}
      <div className="absolute bottom-4 right-4 z-10 flex gap-4 bg-slate-900/90 border border-slate-800 px-3 py-2 rounded-xl backdrop-blur-md font-mono text-[10px]">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-cyan-400" />
          <span className="text-slate-300">Safe Vessel</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-yellow-500" />
          <span className="text-slate-300">Moderate Risk</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-red-500" />
          <span className="text-slate-300">Hazard/Cyclone</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
          <span className="text-slate-300">Port Control</span>
        </div>
      </div>
    </div>
  );
}

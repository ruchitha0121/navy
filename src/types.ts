/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Vessel {
  id: string;
  name: string;
  type: string;
  lat: number;
  lng: number;
  speed: number; // in knots
  heading: number; // in degrees
  status: 'Safe' | 'Moderate' | 'Danger';
  destination: string;
}

export interface WeatherAlert {
  id: string;
  type: 'Cyclone' | 'Tsunami' | 'Storm' | 'High Waves' | 'Pirate Risk' | 'Engine Issue';
  severity: 'Moderate' | 'Severe' | 'Critical';
  title: string;
  location: string;
  description: string;
  timestamp: string;
  lat: number;
  lng: number;
}

export interface CrewMember {
  id: string;
  name: string;
  rank: string;
  healthStatus: 'Normal' | 'Fatigued' | 'Distress';
  heartRate: number;
  bloodOxygen: number;
  temperature: number;
  checkInTime: string;
  contact: string;
  emergencyContact: string;
  digitalId: string;
}

export interface PortInfo {
  id: string;
  name: string;
  country: string;
  rules: string;
  customs: string;
  hospitals: string;
  fuelStations: string;
  emergencyContact: string;
  lat: number;
  lng: number;
}

export interface MaintenanceItem {
  id: string;
  system: string;
  status: 'Good' | 'Inspection Due' | 'Urgent Maintenance';
  lastInspection: string;
  nextInspection: string;
  fuelLevel: number; // percentage
  engineHealth: number; // percentage
  notes: string;
}

export interface VoyageLog {
  id: string;
  vesselName: string;
  origin: string;
  destination: string;
  departureDate: string;
  arrivalDate: string;
  distance: number; // nautical miles
  fuelUsed: number; // metric tons
  emissions: number; // CO2 metric tons
  safetyScore: number; // out of 100
  riskLevel: 'Low' | 'Medium' | 'High';
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface RoutePlanResult {
  route: Array<{ lat: number; lng: number; name?: string }>;
  distance: number; // in nm
  timeHours: number;
  riskScore: number; // 0-100
  weatherForecast: string;
  explanation: string;
  fuelEfficiency: string;
  carbonEmission: number;
}

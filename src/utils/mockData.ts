/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Vessel, WeatherAlert, CrewMember, PortInfo, MaintenanceItem, VoyageLog } from '../types';

export const DEFAULT_VESSELS: Vessel[] = [
  {
    id: 'V-001',
    name: 'SeaGuard One',
    type: 'Oil Tanker',
    lat: 1.3,
    lng: 103.8,
    speed: 14.5,
    heading: 85,
    status: 'Safe',
    destination: 'Port of Shanghai'
  },
  {
    id: 'V-002',
    name: 'Oceanic Explorer',
    type: 'Container Ship',
    lat: 15.4,
    lng: 73.8,
    speed: 18.2,
    heading: 260,
    status: 'Moderate',
    destination: 'Port of Rotterdam'
  },
  {
    id: 'V-003',
    name: 'Southern Sentinel',
    type: 'Bulk Carrier',
    lat: 12.5,
    lng: 66.2,
    speed: 11.0,
    heading: 190,
    status: 'Danger',
    destination: 'Port of Chennai'
  },
  {
    id: 'V-004',
    name: 'Pacific Pegasus',
    type: 'LNG Carrier',
    lat: 34.2,
    lng: 138.5,
    speed: 16.0,
    heading: 135,
    status: 'Safe',
    destination: 'Port of Tokyo'
  },
  {
    id: 'V-005',
    name: 'Atlantic Pioneer',
    type: 'Cargo Vessel',
    lat: 28.5,
    lng: -88.4,
    speed: 12.8,
    heading: 180,
    status: 'Safe',
    destination: 'Port of Houston'
  }
];

export const DEFAULT_ALERTS: WeatherAlert[] = [
  {
    id: 'A-101',
    type: 'Cyclone',
    severity: 'Critical',
    title: 'Severe Cyclone Warning (Cyclone Tauktae)',
    location: 'Arabian Sea - Sector 4B',
    description: 'Extremely severe cyclonic storm with wind speeds gusting up to 110 knots. Wave heights exceeding 12 meters. Immediate diversion recommended for bulk carriers.',
    timestamp: '2026-06-24 09:30 UTC',
    lat: 14.5,
    lng: 65.8
  },
  {
    id: 'A-102',
    type: 'Pirate Risk',
    severity: 'Severe',
    title: 'Armed Piracy Alert',
    location: 'Gulf of Aden / Horn of Africa',
    description: 'Suspicious skiff activity spotted 45nm east of Socotra. Vessels are urged to enforce Best Management Practices (BMP5) and secure transits.',
    timestamp: '2026-06-24 08:15 UTC',
    lat: 12.0,
    lng: 48.0
  },
  {
    id: 'A-103',
    type: 'Storm',
    severity: 'Moderate',
    title: 'Gale Warning',
    location: 'English Channel / North Sea',
    description: 'Westerly winds of Force 8 or 9 are expected. Visibility limited to 1.5 nautical miles due to heavy rain squalls.',
    timestamp: '2026-06-24 10:00 UTC',
    lat: 52.5,
    lng: 2.0
  },
  {
    id: 'A-104',
    type: 'High Waves',
    severity: 'Moderate',
    title: 'Rogue Wave High Risk Area',
    location: 'Agulhas Current, South Africa',
    description: 'Strong southwesterly wind waves opposing the fast-flowing Agulhas Current, generating steep waves up to 9m.',
    timestamp: '2026-06-24 06:45 UTC',
    lat: -34.0,
    lng: 22.0
  }
];

export const DEFAULT_CREW: CrewMember[] = [
  {
    id: 'C-301',
    name: 'Capt. Rajesh Kumar',
    rank: 'Ship Master (Captain)',
    healthStatus: 'Normal',
    heartRate: 72,
    bloodOxygen: 98,
    temperature: 36.6,
    checkInTime: '2026-06-24 10:15 UTC',
    contact: '+91 98765 43210',
    emergencyContact: 'Asha Kumar (Spouse) - +91 98765 43211',
    digitalId: 'ID-MAR-99210-RK'
  },
  {
    id: 'C-302',
    name: 'Chief Officer Elena Rostova',
    rank: 'Chief Mate',
    healthStatus: 'Fatigued',
    heartRate: 88,
    bloodOxygen: 96,
    temperature: 36.8,
    checkInTime: '2026-06-24 09:45 UTC',
    contact: '+7 901 234 5678',
    emergencyContact: 'Dmitry Rostov (Father) - +7 901 234 5679',
    digitalId: 'ID-MAR-88123-ER'
  },
  {
    id: 'C-303',
    name: 'Second Officer Samuel Mensah',
    rank: 'Navigation Officer',
    healthStatus: 'Normal',
    heartRate: 68,
    bloodOxygen: 99,
    temperature: 36.5,
    checkInTime: '2026-06-24 10:00 UTC',
    contact: '+233 24 123 4567',
    emergencyContact: 'Grace Mensah (Mother) - +233 24 123 4568',
    digitalId: 'ID-MAR-77341-SM'
  },
  {
    id: 'C-304',
    name: 'Chief Engr. John Macleod',
    rank: 'Chief Engineer',
    healthStatus: 'Distress',
    heartRate: 104,
    bloodOxygen: 94,
    temperature: 38.2,
    checkInTime: '2026-06-24 10:20 UTC',
    contact: '+44 7700 900077',
    emergencyContact: 'Sarah Macleod (Wife) - +44 7700 900078',
    digitalId: 'ID-MAR-55421-JM'
  },
  {
    id: 'C-305',
    name: 'Abel Seaman Pedro Gomez',
    rank: 'Deck Cadet',
    healthStatus: 'Normal',
    heartRate: 75,
    bloodOxygen: 98,
    temperature: 36.7,
    checkInTime: '2026-06-24 08:30 UTC',
    contact: '+34 612 345 678',
    emergencyContact: 'Maria Gomez (Sister) - +34 612 345 679',
    digitalId: 'ID-MAR-33219-PG'
  }
];

export const DEFAULT_PORTS: PortInfo[] = [
  {
    id: 'P-201',
    name: 'Port of Singapore',
    country: 'Singapore',
    rules: 'IMO Tier II/III engine standards mandatory. Compulsory harbor pilotage for vessels >300 GT. 24 hours advance notification of arrival required.',
    customs: 'Declaration of cargo manifests, fuel sulfur levels, and ballast water treatment logs via Portnet 24 hours prior to anchoring.',
    hospitals: 'Singapore General Hospital (Maritime Medical Response), Raffles Medical Group Port Clinic',
    fuelStations: 'Global Energy Trading, Shell Marine Bunkering, ExxonMobil Maritime',
    emergencyContact: 'Singapore Port Authority (MPA) Control - VHF Ch 12 / +65 6325 2488',
    lat: 1.29,
    lng: 103.85
  },
  {
    id: 'P-202',
    name: 'Port of Rotterdam',
    country: 'Netherlands',
    rules: 'Eco-port standards strictly enforced. Direct shore power usage encouraged. Pilotage required for vessels length >75 meters.',
    customs: 'Schengen Area customs registry. Digital submission of customs declarations via Portbase community platform.',
    hospitals: 'Erasmus MC Maritime Medical Center, Rotterdam Port Health Authority',
    fuelStations: 'Bunkering terminal Botlek, BP Marine, Total Energies Marine fuels',
    emergencyContact: 'Rotterdam Port Control - VHF Ch 11 / +31 10 252 1000',
    lat: 51.92,
    lng: 4.48
  },
  {
    id: 'P-203',
    name: 'Port of Shanghai',
    country: 'China',
    rules: 'Yangtze River estuary security controls apply. Automatic Identification System (AIS) must remain active throughout territorial waters.',
    customs: 'China MSA entry declaration, health declaration cards for all crew, hull anti-fouling certificates validation.',
    hospitals: 'Shanghai Shidong Hospital (Maritime Wing), Huashan Maritime Hospital',
    fuelStations: 'China Marine Bunker (CHIMBUSCO), Sinopec Fuel Oil Corp',
    emergencyContact: 'Shanghai MSA Center - VHF Ch 08 / +86 21 6595 1100',
    lat: 31.23,
    lng: 121.47
  },
  {
    id: 'P-204',
    name: 'Port of Houston',
    country: 'United States',
    rules: 'US Coast Guard (USCG) Port State Control inspection compliance. Mandatory ballast water exchange 200nm offshore.',
    customs: 'CBP Electronic Notice of Arrival/Departure (eNOAD) must be filed 96 hours before arrival. Vessel Security Officer registration.',
    hospitals: 'Houston Methodist Hospital, UTMB Seafarers Medical Clinic Galveston',
    fuelStations: 'Houston Ship Channel Marine Bunkering, Chevron Marine, Valero Bunkers',
    emergencyContact: 'USCG Sector Houston-Galveston - VHF Ch 16 / +1 281 464 4800',
    lat: 29.76,
    lng: -95.36
  },
  {
    id: 'P-205',
    name: 'Port of Tokyo',
    country: 'Japan',
    rules: 'Tokyo Bay Traffic Advisory Service rules apply. Speed limit 12 knots in Uraga Suido Channel. Pilotage compulsory.',
    customs: 'Japan Customs Maritime Bureau submission of manifest, food quarantine check, ballast water discharge record.',
    hospitals: 'Tokyo Metropolitan Hiroo Hospital, Tokyo Port Medical Association Clinic',
    fuelStations: 'Idemitsu Kosan Marine, JXTG Nippon Oil & Energy bunkering',
    emergencyContact: 'Tokyo Bay Vessel Traffic Service Center - VHF Ch 16 / +81 45 625 2100',
    lat: 35.67,
    lng: 139.65
  },
  {
    id: 'P-206',
    name: 'Port of Visakhapatnam',
    country: 'India',
    rules: 'Sagar Mala maritime green rules. Entry permitted only after port health officer clearance. Tugboats compulsory for berthing.',
    customs: 'ICEGATE online cargo manifest, Indian customs boarding verification, crew baggage declarations.',
    hospitals: 'Visakha Steel General Hospital, maritime trauma cell, Port Trust Hospital',
    fuelStations: 'IOCL bunkering terminal, HPCL Marine, BPCL Coastal refueling',
    emergencyContact: 'Visakhapatnam Port Signal Station - VHF Ch 16 / +91 891 256 4841',
    lat: 17.68,
    lng: 83.21
  }
];

export const DEFAULT_MAINTENANCE: MaintenanceItem[] = [
  {
    id: 'M-501',
    system: 'Main Engine (MAN B&W 6S60MC)',
    status: 'Good',
    lastInspection: '2026-05-15',
    nextInspection: '2026-07-15',
    fuelLevel: 84,
    engineHealth: 92,
    notes: 'Turbocharger bearing oil changed, fuel injectors calibrated. Performance within baseline limits.'
  },
  {
    id: 'M-502',
    system: 'Auxiliary Diesel Generators',
    status: 'Inspection Due',
    lastInspection: '2026-03-10',
    nextInspection: '2026-06-25',
    fuelLevel: 68,
    engineHealth: 78,
    notes: 'Generator #2 shows slight vibration at 440V load. Scheduled for exhaust valve inspection next port.'
  },
  {
    id: 'M-503',
    system: 'Survival Craft & Lifeboats',
    status: 'Good',
    lastInspection: '2026-06-01',
    nextInspection: '2026-07-01',
    fuelLevel: 100,
    engineHealth: 98,
    notes: 'Weekly visual inspection completed. Release gear tested under no-load, davit greased, batteries fully charged.'
  },
  {
    id: 'M-504',
    system: 'Radar & ECDIS Navigation Consoles',
    status: 'Urgent Maintenance',
    lastInspection: '2026-01-20',
    nextInspection: '2026-06-20',
    fuelLevel: 100,
    engineHealth: 45,
    notes: 'Secondary ECDIS system has repeated flash memory errors during map updates. Primary radar screen needs cooling fan replacement.'
  },
  {
    id: 'M-505',
    system: 'Bilge Water Separator & OWS',
    status: 'Good',
    lastInspection: '2026-06-10',
    nextInspection: '2026-07-10',
    fuelLevel: 100,
    engineHealth: 95,
    notes: '15ppm oil-in-water monitor calibrated and verified. Seal logs signed by chief engineer.'
  }
];

export const DEFAULT_VOYAGES: VoyageLog[] = [
  {
    id: 'LOG-701',
    vesselName: 'SeaGuard One',
    origin: 'Port of Singapore',
    destination: 'Port of Shanghai',
    departureDate: '2026-06-18',
    arrivalDate: '2026-06-23',
    distance: 2150,
    fuelUsed: 145.2,
    emissions: 447.2,
    safetyScore: 96,
    riskLevel: 'Low'
  },
  {
    id: 'LOG-702',
    vesselName: 'Oceanic Explorer',
    origin: 'Port of Shanghai',
    destination: 'Port of Tokyo',
    departureDate: '2026-06-12',
    arrivalDate: '2026-06-15',
    distance: 1040,
    fuelUsed: 88.6,
    emissions: 272.8,
    safetyScore: 92,
    riskLevel: 'Low'
  },
  {
    id: 'LOG-703',
    vesselName: 'Pacific Pegasus',
    origin: 'Port of Houston',
    destination: 'Port of Rotterdam',
    departureDate: '2026-05-28',
    arrivalDate: '2026-06-08',
    distance: 4950,
    fuelUsed: 380.0,
    emissions: 1170.4,
    safetyScore: 89,
    riskLevel: 'Medium'
  },
  {
    id: 'LOG-704',
    vesselName: 'Southern Sentinel',
    origin: 'Port of Singapore',
    destination: 'Port of Chennai',
    departureDate: '2026-06-19',
    arrivalDate: '2026-06-24',
    distance: 1650,
    fuelUsed: 112.4,
    emissions: 346.2,
    safetyScore: 68,
    riskLevel: 'High'
  }
];

// Helper to get from localstorage or initialize
export function getSavedData<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.warn(`Error reading localStorage key "${key}":`, error);
    return defaultValue;
  }
}

export function saveToStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error writing localStorage key "${key}":`, error);
  }
}

// Checklists data for seafarers
export const SAFETY_CHECKLIST_ITEMS = [
  { id: 'chk-1', category: 'Pre-Voyage', text: 'Validate updated digital ECDIS charts with official notices to mariners', completed: true },
  { id: 'chk-2', category: 'Pre-Voyage', text: 'Verify stability calculations, draft limits, and ballast water declaration status', completed: true },
  { id: 'chk-3', category: 'Safety Equipment', text: 'Inspect distress flares expiration dates and EPIRB emergency batteries', completed: false },
  { id: 'chk-4', category: 'Safety Equipment', text: 'Execute lifeboat diesel starting trial and check davit limit switches', completed: true },
  { id: 'chk-5', category: 'Machinery Control', text: 'Test emergency bilge pump, emergency diesel generator auto-start sequence', completed: false },
  { id: 'chk-6', category: 'Bridge Control', text: 'Verify VHF, MF/HF GMDSS radios, satellite C system, and duplicate radars', completed: true },
  { id: 'chk-7', category: 'Security Protocol', text: 'Secure all weather-deck doors and hatch covers in designated piracy high-risk areas', completed: false },
];

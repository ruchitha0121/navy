/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialize Gemini AI client to prevent startup crashes if key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// -------------------------------------------------------------
// API Endpoints
// -------------------------------------------------------------

// 1. Health check & status endpoint
app.get('/api/health', (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY';
  res.json({
    status: 'ok',
    system: 'SeaGuard Navigator Service',
    geminiConfigured: hasKey,
    timestamp: new Date().toISOString()
  });
});

// 2. AI Route Planner Endpoint
app.post('/api/route-planner', async (req, res) => {
  const { origin, destination, vesselType } = req.body;

  if (!origin || !destination) {
    return res.status(400).json({ error: 'Origin and Destination ports are required.' });
  }

  const ai = getGeminiClient();

  if (!ai) {
    // Elegant, realistic simulated route fallback for preview if key is not configured
    console.log('Gemini API key not configured. Providing high-fidelity simulated marine routing.');
    
    // Generate simulated coordinates based on standard maritime channels
    const originName = origin.toLowerCase();
    const destName = destination.toLowerCase();
    
    let waypoints: Array<{ lat: number; lng: number; name: string }> = [];
    let distance = 1500;
    let riskScore = 15;
    let explanation = `Simulated optimal route from ${origin} to ${destination} avoiding recent cyclone sectors.`;
    
    if (originName.includes('singapore') && destName.includes('tokyo')) {
      waypoints = [
        { lat: 1.3, lng: 103.8, name: 'Singapore Strait' },
        { lat: 6.0, lng: 109.0, name: 'South China Sea Crossing' },
        { lat: 15.0, lng: 115.0, name: 'West of Philippines' },
        { lat: 25.0, lng: 125.0, name: 'East China Sea fairway' },
        { lat: 35.6, lng: 139.8, name: 'Tokyo Bay Entrance' }
      ];
      distance = 2900;
      riskScore = 22;
      explanation = 'Optimal standard track via South China Sea. Avoided Luzon Strait due to 3.5m wave warnings in the northern quadrant.';
    } else if (originName.includes('singapore') && (destName.includes('chennai') || destName.includes('mumbai'))) {
      waypoints = [
        { lat: 1.3, lng: 103.8, name: 'Strait of Malacca' },
        { lat: 6.0, lng: 95.0, name: 'Great Channel Gateway' },
        { lat: 10.0, lng: 88.0, name: 'Bay of Bengal fairway' },
        { lat: 13.1, lng: 80.3, name: 'Port of Chennai Approaches' }
      ];
      distance = 1630;
      riskScore = 35; // high due to cyclone Tauktae simulation
      explanation = 'Route plots slightly south of standard great circle route to maintain an additional 120 nautical miles berth from the low-pressure cyclone center rotating in the central Bay of Bengal.';
    } else if (originName.includes('rotterdam') && destName.includes('tokyo')) {
      waypoints = [
        { lat: 51.9, lng: 4.5, name: 'Port of Rotterdam Outer Anchorage' },
        { lat: 50.0, lng: -1.0, name: 'English Channel Traffic Separation Scheme' },
        { lat: 36.0, lng: -6.0, name: 'Strait of Gibraltar' },
        { lat: 32.0, lng: 32.0, name: 'Suez Canal Convoy Sector' },
        { lat: 12.0, lng: 45.0, name: 'Bab-el-Mandeb Anti-Piracy Fairway' },
        { lat: 6.0, lng: 80.0, name: 'South of Sri Lanka TSS' },
        { lat: 1.3, lng: 103.8, name: 'Malacca Strait passage' },
        { lat: 35.6, lng: 139.8, name: 'Uraga Channel Tokyo' }
      ];
      distance = 11200;
      riskScore = 42;
      explanation = 'Global voyage optimization routed via Suez Canal. Piracy countermeasures BMP5 recommended at Bab-el-Mandeb. Cyclone advisory active south of Japan - route suggests 5% speed reduction to allow system to clear the Uraga Channel before arrival.';
    } else {
      // Default general route
      waypoints = [
        { lat: 12.0, lng: 60.0, name: 'Origin Sector' },
        { lat: 14.0, lng: 70.0, name: 'Mid-Ocean Fairway' },
        { lat: 16.0, lng: 80.0, name: 'Safe Sector' },
        { lat: 18.0, lng: 90.0, name: 'Destination Sector' }
      ];
      distance = 1850;
      riskScore = 18;
      explanation = `Calculated green path routing from ${origin} to ${destination} using climate forecast arrays. No critical storm advisories intersect the path.`;
    }

    const timeHours = Math.round(distance / 14); // 14 knots avg speed
    const carbonEmission = Math.round(distance * 0.22 * 10) / 10;

    return res.json({
      route: waypoints,
      distance,
      timeHours,
      riskScore,
      weatherForecast: 'Westerly winds 15-20 knots, wave height 1.8m to 2.4m. Clear visibility except in local squalls.',
      explanation,
      fuelEfficiency: 'Eco-steaming at 13.5 knots recommended. Estimated savings: 4.2 MT Fuel / 13.0 MT CO2 compared to standard speed profile.',
      carbonEmission,
      apiMocked: true,
      hint: 'To activate real live Gemini routing, configure your GEMINI_API_KEY in the Secrets menu.'
    });
  }

  try {
    const prompt = `You are an expert Maritime Navigation Officer and Route Planner. 
    Calculate the safest, most fuel-efficient maritime route for a ${vesselType || 'Cargo Ship'} sailing from "${origin}" to "${destination}".
    You must avoid any heavy storms, cyclones, tsunamis, and pirate hazard zones. 
    Provide a realistic sequence of 4 to 8 coordinate waypoints (latitude/longitude) representing actual global maritime shipping lanes.
    Return the response as a strict JSON object that fits the specified schema.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            route: {
              type: Type.ARRAY,
              description: 'A chronologically ordered sequence of 4-8 shipping lane waypoints representing the voyage.',
              items: {
                type: Type.OBJECT,
                properties: {
                  lat: { type: Type.NUMBER, description: 'Latitude coordinate of waypoint (-90 to 90)' },
                  lng: { type: Type.NUMBER, description: 'Longitude coordinate of waypoint (-180 to 180)' },
                  name: { type: Type.STRING, description: 'Name of the waypoint region, channel, strait or sea' }
                },
                required: ['lat', 'lng', 'name']
              }
            },
            distance: { type: Type.INTEGER, description: 'Total voyage distance in Nautical Miles (nm)' },
            timeHours: { type: Type.INTEGER, description: 'Estimated arrival duration in hours based on vessel average speed (approx 14-18 knots)' },
            riskScore: { type: Type.INTEGER, description: 'Risk safety score from 0 (Perfect safety) to 100 (Extremely Hazardous) based on active weather/risks' },
            weatherForecast: { type: Type.STRING, description: 'Summary of the maritime weather, winds, waves, and storm activity expected along the route' },
            explanation: { type: Type.STRING, description: 'Explanatory description of the path chosen and safety hazard avoidance logic' },
            fuelEfficiency: { type: Type.STRING, description: 'Fuel optimization suggestions and estimated consumption rate per day (MT/day)' },
            carbonEmission: { type: Type.NUMBER, description: 'Total carbon dioxide emission of the voyage in metric tons' }
          },
          required: ['route', 'distance', 'timeHours', 'riskScore', 'weatherForecast', 'explanation', 'fuelEfficiency', 'carbonEmission']
        }
      }
    });

    const parsedData = JSON.parse(response.text || '{}');
    return res.json({ ...parsedData, apiMocked: false });
  } catch (error: any) {
    console.error('Gemini API Route Planning error:', error);
    return res.status(500).json({
      error: 'Failed to process AI routing request.',
      details: error.message
    });
  }
});

// 3. AI Chat Assistant Endpoint
app.post('/api/chat', async (req, res) => {
  const { message, history } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message content is required.' });
  }

  const ai = getGeminiClient();

  if (!ai) {
    console.log('Gemini API key not configured. Providing high-fidelity local marine chatbot response.');
    
    // Detailed local seafarer-smart responses
    let text = `Hello Officer. I am the SeaGuard Marine AI Co-Pilot. As your GEMINI_API_KEY is currently not configured in the Secrets panel, I am answering with simulated maritime safety wisdom.

Here are standard marine safety guidelines for your query:
- Ensure ECDIS and GMDSS consoles are running on uninterruptible power supplies.
- In severe storms, secure heavy deck cargo, change heading to reduce synchronous rolling, and monitor bilge wells frequently.
- If under pirate hazard threat, engage maximum speed, trigger vessel security system (SSAS), assemble non-duty crew in the secure citadel, and contact UKMTO immediately.

Please configure the Gemini API key in the platform Secrets menu to unlock real-time dynamic intelligence!`;

    const lower = message.toLowerCase();
    if (lower.includes('weather') || lower.includes('cyclone') || lower.includes('storm')) {
      text = `Regarding weather safety: Ensure all loose gear is lashed securely. Monitor barometric pressure trends hourly. Standard protocol recommends avoiding cyclone quadrants entirely by altering course early (minimum 100-150nm berth). If caught, steam with wind on star-board bow in Northern Hemisphere, or port bow in Southern Hemisphere, to run out of the dangerous semi-circle.`;
    } else if (lower.includes('sos') || lower.includes('emergency') || lower.includes('sink') || lower.includes('fire')) {
      text = `CRITICAL PROTOCOL: 
1. Sound the General Alarm immediately (continuous ringing).
2. Broadcast GMDSS Distress Alert on DSC VHF Ch 70 / MF 2182 kHz.
3. Muster all crew to lifeboat stations with lifejackets, thermal protective aids, and SART transponders.
4. Prepare Emergency Fire Pumps or boundary cooling if engine room fire is active.
5. In extreme distress, press the red SOS button on your console to notify closest Maritime Rescue Coordination Centers (MRCC).`;
    } else if (lower.includes('route') || lower.includes('navigation') || lower.includes('map')) {
      text = `Navigation Protocol: Always keep primary and secondary ECDIS synchronized. Double-check under-keel clearance (UKC) based on draft, tidal heights, and squats in shallow channels like the Malacca Strait. Keep an active visual lookout alongside radar tracking (ARPA) in high-density corridors.`;
    } else if (lower.includes('maintenance') || lower.includes('engine')) {
      text = `For vessel maintenance: Keep diesel generators synchronized. Verify crankcase relief valves of the main engine. Maintain fuel oil purification systems to prevent microbial sludge clogging of injectors, which can lead to blackouts in heavy seaways.`;
    }

    return res.json({ text, apiMocked: true });
  }

  try {
    const formattedHistory = (history || []).map((msg: any) => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    // System instruction to guide the AI persona
    const systemInstruction = `You are "SeaGuard Navigator Co-Pilot", a highly professional, authoritative, and intelligent Marine Safety & Navigation AI.
    Your audience consists of Ship Captains, Chief Engineers, Navigation Officers (Merchant Navy), and Coast Guards.
    Keep your tone professional, nautical, confident, clear, and focused on safety first.
    Provide actionable instructions citing international maritime frameworks when relevant, e.g., SOLAS (Safety of Life at Sea), COLREGs (Collision Regulations), MARPOL, and STCW.
    In emergency situations (SOS, storm, distress), be direct, quick, bulleted, and authoritative.
    Always offer practical safety solutions. You can discuss weather tracking, fuel efficiency, engine inspections, custom checklists, and maritime safety regulations.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: [
        ...formattedHistory,
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction
      }
    });

    return res.json({ text: response.text || 'System could not formulate response.', apiMocked: false });
  } catch (error: any) {
    console.error('Gemini Chat API Error:', error);
    return res.status(500).json({
      error: 'Failed to communicate with AI model.',
      details: error.message
    });
  }
});


// -------------------------------------------------------------
// Vite Server / Static files middleware
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite development server middleware loaded.');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Production static asset serving configured.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SeaGuard Navigator running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

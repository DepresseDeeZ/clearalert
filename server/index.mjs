import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = Number(process.env.PORT || 3001);
const MODEL = 'gemini-helium';

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10);
const ai = hasGeminiKey ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY.trim() }) : null;

// Fallback verified shelters if Overpass API times out or returns empty
const FALLBACK_SHELTERS = {
  paderborn: [
    { id: 'pb-1', name: 'St. Vincenz-Krankenhaus Paderborn', type: 'hospital', lat: 51.7204, lon: 8.7545, address: 'Am Busdorf 2, 33098 Paderborn', note: '24/7 Emergency department & elevated facility' },
    { id: 'pb-2', name: 'Feuerwehr Paderborn (Hauptwache)', type: 'fire_station', lat: 51.7145, lon: 8.7420, address: 'Breslauer Str. 36, 33098 Paderborn', note: 'Emergency dispatch & civil defense coordination' },
    { id: 'pb-3', name: 'Schützenhof Paderborn (Community Hall)', type: 'shelter', lat: 51.7248, lon: 8.7618, address: 'Schützenplatz 1, 33102 Paderborn', note: 'High-capacity municipal gathering hall' },
    { id: 'pb-4', name: 'Brüderkrankenhaus St. Josef', type: 'hospital', lat: 51.7186, lon: 8.7676, address: 'Husener Str. 46, 33098 Paderborn', note: 'Hospital & backup power medical center' },
  ],
  mumbai: [
    { id: 'mb-1', name: 'KEM Hospital (King Edward Memorial)', type: 'hospital', lat: 19.0022, lon: 72.8424, address: 'Acharya Donde Marg, Parel, Mumbai', note: 'Major municipal trauma & emergency hospital' },
    { id: 'mb-2', name: 'BMC Disaster Management Cell', type: 'shelter', lat: 18.9398, lon: 72.8355, address: 'Fort, Mumbai 400001', note: 'Primary civic emergency command & relief info' },
    { id: 'mb-3', name: 'Sion Hospital (LTMG)', type: 'hospital', lat: 19.0413, lon: 72.8601, address: 'Dr. Babasaheb Ambedkar Rd, Sion, Mumbai', note: '24/7 Emergency medical center' },
    { id: 'mb-4', name: 'Byculla Fire Brigade Headquarters', type: 'fire_station', lat: 18.9722, lon: 72.8318, address: 'Bapurao Jagtap Marg, Byculla, Mumbai', note: 'Fire & rescue coordination hub' },
  ],
  tokyo: [
    { id: 'tk-1', name: 'St. Luke’s International Hospital', type: 'hospital', lat: 35.6672, lon: 139.7769, address: '9-1 Akashicho, Chuo City, Tokyo', note: 'Seismic-isolated hospital & emergency ward' },
    { id: 'tk-2', name: 'Hibiya Park (Wide-Area Evacuation Site)', type: 'shelter', lat: 35.6736, lon: 139.7563, address: '1-6 Hibiyakoen, Chiyoda City, Tokyo', note: 'Designated open-air seismic evacuation park' },
    { id: 'tk-3', name: 'Yoyogi Park Evacuation Ground', type: 'shelter', lat: 35.6717, lon: 139.6949, address: '2-1 Yoyogikamizonocho, Shibuya, Tokyo', note: 'Elevated inland evacuation assembly zone' },
    { id: 'tk-4', name: 'Tokyo Fire Department HQ', type: 'fire_station', lat: 35.6873, lon: 139.7606, address: '1-3-5 Otemachi, Chiyoda City, Tokyo', note: 'Metropolitan disaster & rescue center' },
  ],
};

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (v) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function safeJsonParse(text) {
  if (!text) return null;
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    return null;
  }
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: hasGeminiKey,
    model: MODEL,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/live-hazards', async (req, res) => {
  const lat = Number(req.query.lat ?? 51.7189);
  const lon = Number(req.query.lon ?? 8.7575);
  const city = String(req.query.city || 'Paderborn');

  try {
    const startTime = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,rain,wind_speed_10m,wind_gusts_10m,weather_code&daily=precipitation_sum,temperature_2m_max,wind_speed_10m_max&timezone=auto&forecast_days=3`;
    const usgsUrl = `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=${encodeURIComponent(startTime)}&minmagnitude=2.5&latitude=${lat}&longitude=${lon}&maxradiuskm=600&orderby=time&limit=5`;

    const [weatherRes, usgsRes] = await Promise.allSettled([
      fetch(weatherUrl, { signal: AbortSignal.timeout(6000) }).then((r) => (r.ok ? r.json() : null)),
      fetch(usgsUrl, { signal: AbortSignal.timeout(6000) }).then((r) => (r.ok ? r.json() : null)),
    ]);

    const weather = weatherRes.status === 'fulfilled' ? weatherRes.value : null;
    const quakesRaw = usgsRes.status === 'fulfilled' ? usgsRes.value : null;

    const current = weather?.current || {
      temperature_2m: 12.4,
      apparent_temperature: 11.1,
      relative_humidity_2m: 68,
      precipitation: 0,
      rain: 0,
      wind_speed_10m: 14.2,
      wind_gusts_10m: 22.0,
      weather_code: 2,
    };

    const dailyRain = weather?.daily?.precipitation_sum?.[0] ?? 0;
    const dailyMaxTemp = weather?.daily?.temperature_2m_max?.[0] ?? current.temperature_2m;
    const dailyMaxWind = weather?.daily?.wind_speed_10m_max?.[0] ?? current.wind_gusts_10m;

    const quakes = (quakesRaw?.features || []).map((f) => ({
      id: f.id,
      mag: Number((f.properties?.mag ?? 0).toFixed(1)),
      place: f.properties?.place || 'Nearby region',
      time: f.properties?.time ? new Date(f.properties.time).toISOString() : new Date().toISOString(),
      distanceKm: Math.round(
        haversineKm(lat, lon, f.geometry?.coordinates?.[1] ?? lat, f.geometry?.coordinates?.[0] ?? lon)
      ),
      url: f.properties?.url || 'https://earthquake.usgs.gov/',
    }));

    // Deterministic, transparent Environmental Exposure Index (0-100)
    // NOTE: NOT a disaster prediction! Only summarizes current weather/seismic exposure.
    const rainScore = Math.min(35, Math.round(dailyRain * 1.4));
    const heatScore = dailyMaxTemp >= 30 ? Math.min(25, Math.round((dailyMaxTemp - 28) * 2.5)) : 0;
    const windScore = Math.min(20, Math.round(Math.max(0, dailyMaxWind - 25) * 0.45));
    const maxMag = quakes.reduce((m, q) => Math.max(m, q.mag), 0);
    const seismicScore = maxMag >= 4.0 ? Math.min(20, Math.round((maxMag - 3.5) * 8)) : maxMag >= 2.5 ? 5 : 0;
    const exposureIndex = Math.min(100, Math.max(6, rainScore + heatScore + windScore + seismicScore));

    res.json({
      city,
      lat,
      lon,
      fetchedAt: new Date().toISOString(),
      sources: {
        weather: weather ? 'Open-Meteo Live API' : 'Cached fallback snapshot',
        seismic: quakesRaw ? 'USGS Earthquake API (24h, 600km)' : 'Unavailable',
      },
      weather: {
        temperatureC: current.temperature_2m,
        apparentC: current.apparent_temperature,
        humidityPct: current.relative_humidity_2m,
        windKmh: current.wind_speed_10m,
        gustsKmh: current.wind_gusts_10m,
        precipitationMm: current.precipitation,
        dailyRainMm: dailyRain,
        dailyMaxTempC: dailyMaxTemp,
        dailyMaxWindKmh: dailyMaxWind,
      },
      earthquakes: quakes,
      exposure: {
        index: exposureIndex,
        level: exposureIndex >= 65 ? 'elevated' : exposureIndex >= 35 ? 'moderate' : 'low',
        breakdown: {
          rainScore,
          heatScore,
          windScore,
          seismicScore,
        },
        disclaimer:
          'Deterministic exposure summary of public telemetry only. ClearAlert never predicts disasters or issues unofficial warnings.',
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch live telemetry', detail: String(err) });
  }
});

app.get('/api/shelters', async (req, res) => {
  const lat = Number(req.query.lat ?? 51.7189);
  const lon = Number(req.query.lon ?? 8.7575);
  const cityId = String(req.query.cityId || 'paderborn').toLowerCase();

  try {
    const query = `[out:json][timeout:6];(
      node["amenity"="hospital"](around:4500,${lat},${lon});
      node["amenity"="fire_station"](around:4500,${lat},${lon});
      node["amenity"="shelter"](around:4500,${lat},${lon});
      node["amenity"="community_centre"](around:4000,${lat},${lon});
    );out body 12;`;

    const resp = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `data=${encodeURIComponent(query)}`,
      signal: AbortSignal.timeout(5500),
    });

    if (resp.ok) {
      const data = await resp.json();
      const mapped = (data.elements || [])
        .filter((el) => el.tags && el.tags.name)
        .map((el) => {
          const dist = haversineKm(lat, lon, el.lat, el.lon);
          const type =
            el.tags.amenity === 'hospital'
              ? 'hospital'
              : el.tags.amenity === 'fire_station'
              ? 'fire_station'
              : 'shelter';
          return {
            id: `osm-${el.id}`,
            name: el.tags.name,
            type,
            lat: el.lat,
            lon: el.lon,
            address: [el.tags['addr:street'], el.tags['addr:housenumber'], el.tags['addr:city']]
              .filter(Boolean)
              .join(' ') || `${dist.toFixed(1)} km from selected location`,
            note:
              type === 'hospital'
                ? 'Verified medical facility (OpenStreetMap)'
                : type === 'fire_station'
                ? 'Emergency rescue station (OpenStreetMap)'
                : 'Community shelter / gathering point (OpenStreetMap)',
            distanceKm: Number(dist.toFixed(2)),
            etaMinWalk: Math.max(2, Math.round(dist * 12)),
            etaMinDrive: Math.max(2, Math.round(dist * 2.5)),
          };
        })
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 6);

      if (mapped.length >= 2) {
        return res.json({ source: 'OpenStreetMap Live Overpass API', shelters: mapped });
      }
    }
  } catch {
    // Graceful fallback below
  }

  const base = FALLBACK_SHELTERS[cityId] || FALLBACK_SHELTERS.paderborn;
  const shelters = base
    .map((s) => {
      const dist = haversineKm(lat, lon, s.lat, s.lon);
      return {
        ...s,
        distanceKm: Number(dist.toFixed(2)),
        etaMinWalk: Math.max(2, Math.round(dist * 12)),
        etaMinDrive: Math.max(2, Math.round(dist * 2.5)),
      };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);

  res.json({ source: 'Verified Regional Safe-Haven Directory', shelters });
});

app.post('/api/translate-alert', async (req, res) => {
  const { alert, profile, language } = req.body || {};
  if (!alert || !profile) {
    return res.status(400).json({ error: 'Missing alert or profile payload.' });
  }

  const langLabel = language === 'hi' ? 'Hindi (Devanagari script)' : language === 'de' ? 'German' : 'English';

  if (!ai) {
    return res.json({
      mode: 'demo',
      model: 'local-deterministic-engine',
      note: 'Add GEMINI_API_KEY in .env to run live Gemini API translations.',
    });
  }

  try {
    const prompt = `You are ClearAlert, a calm, life-saving public safety translator.
STRICT SAFETY RULES:
1. NEVER predict disasters, invent new warnings, or exaggerate beyond the supplied official alert.
2. ONLY simplify, clarify, and personalize the exact official alert provided below.
3. Keep instructions short, concrete, calm, and easy to read under stress (6th-grade reading level).
4. Personalize actions directly for the household members listed (age, children, elderly, pets, mobility needs).
5. Output ONLY valid JSON in ${langLabel} matching the schema.

OFFICIAL ALERT:
- Title: ${alert.title}
- Source: ${alert.source}
- Severity: ${alert.severity}
- Is Test Simulation: ${alert.isTest ? 'YES (clearly note this is a TEST simulation)' : 'NO'}
- Official Raw Text: ${alert.officialText}
- Effective Window: ${alert.countdownMinutes} minutes

HOUSEHOLD PROFILE:
- City: ${profile.city}
- Primary User Age: ${profile.age}
- Household Members: ${JSON.stringify(profile.members)}
- Has Pets: ${profile.hasPets ? 'Yes' : 'No'}
- Mobility Notes: ${profile.mobilityNotes || 'None'}

Respond with JSON containing:
{
  "headline": "Short clear 1-sentence headline in ${langLabel}",
  "plainSummary": "2 calm sentences explaining what is happening and why it matters to this household",
  "spokenScript": "A natural 20-second voice announcement in ${langLabel} reading the top 3 actions aloud",
  "steps": [
    {
      "id": "step-1",
      "title": "Action title (3-6 words)",
      "detail": "Clear personalized instruction",
      "priority": "now" | "soon" | "prepare",
      "forWho": "Household member(s) this applies to",
      "suppliesToGrab": ["item1", "item2"]
    }
  ]
}
Include 4 to 5 prioritized steps.`;

    const response = await ai.interactions.create({
      model: MODEL,
      input: prompt,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
      },
    });

    const parsed = safeJsonParse(response.output_text);
    if (!parsed || !Array.isArray(parsed.steps)) {
      return res.status(502).json({ error: 'Unexpected Gemini response format', raw: response.output_text });
    }

    res.json({
      mode: 'live-gemini',
      model: MODEL,
      result: parsed,
    });
  } catch (err) {
    res.status(502).json({
      error: 'Gemini translation failed',
      detail: err instanceof Error ? err.message : String(err),
      mode: 'fallback',
    });
  }
});

app.post('/api/audit-stock-photo', async (req, res) => {
  const { imageBase64, mimeType, profile, language } = req.body || {};
  if (!imageBase64 || !profile) {
    return res.status(400).json({ error: 'Missing imageBase64 or profile.' });
  }

  const langLabel = language === 'hi' ? 'Hindi (Devanagari script)' : language === 'de' ? 'German' : 'English';

  if (!ai) {
    return res.json({
      mode: 'demo',
      model: 'local-vision-demo',
      result: {
        summary:
          language === 'hi'
            ? 'डेमो स्कैन पूरा हुआ: पानी की बोतलें, सूखा राशन और प्राथमिक चिकित्सा किट जैसी ज़रूरी चीज़ें देखें। लाइव फ़ोटो विश्लेषण के लिए .env में GEMINI_API_KEY जोड़ें।'
            : language === 'de'
            ? 'Demo-Scan abgeschlossen: Für die echte KI-Fotoanalyse Ihres Vorrats bitte GEMINI_API_KEY in .env eintragen.'
            : 'Demo scan complete: add GEMINI_API_KEY in .env to enable live Gemini multimodal inspection of your pantry or emergency kit photo.',
        detected: [
          { name: 'Bottled Water', estimatedQty: 6, unit: 'L', category: 'water' },
          { name: 'Canned Food', estimatedQty: 4, unit: 'cans', category: 'food' },
          { name: 'First-Aid Supplies', estimatedQty: 1, unit: 'kit', category: 'medical' },
        ],
        recommendations: [
          `Add ${Math.max(3, (profile.members?.length || 1) * 9 - 6)}L more drinking water for a 72-hour reserve.`,
          'Verify battery charge on flashlights and a portable power bank.',
          'Check expiration dates on prescription medicine every 30 days.',
        ],
      },
    });
  }

  try {
    const cleanB64 = imageBase64.replace(/^data:[^;]+;base64,/, '');
    const prompt = `Inspect this photo of household emergency supplies or pantry shelves.
Household size: ${profile.members?.length || 1} people. Pets: ${profile.hasPets ? 'Yes' : 'No'}.
Write in ${langLabel}. Return ONLY JSON:
{
  "summary": "1-2 sentence assessment of visible preparedness items",
  "detected": [
    { "name": "item name", "estimatedQty": 2, "unit": "L | cans | packs | kit | pcs", "category": "water" | "food" | "medical" | "power" | "documents" | "pets" }
  ],
  "recommendations": ["specific missing item or expiry reminder 1", "reminder 2", "reminder 3"]
}`;

    const response = await ai.interactions.create({
      model: MODEL,
      input: [
        {
          type: 'image',
          mime_type: mimeType || 'image/jpeg',
          data: cleanB64,
        },
        {
          type: 'text',
          text: prompt,
        },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
      },
    });

    const parsed = safeJsonParse(response.output_text);
    if (!parsed) {
      return res.status(502).json({ error: 'Could not parse Gemini vision response', raw: response.output_text });
    }
    res.json({ mode: 'live-gemini', model: MODEL, result: parsed });
  } catch (err) {
    res.status(502).json({
      error: 'Gemini vision audit failed',
      detail: err instanceof Error ? err.message : String(err),
    });
  }
});

app.listen(PORT, () => {
  console.log(`ClearAlert API listening on http://localhost:${PORT} (Gemini live: ${hasGeminiKey})`);
});

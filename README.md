# ClearAlert

> A warning only saves lives if people understand it and act.

ClearAlert turns dense official emergency warnings from government agencies into calm, plain-language steps tailored to the people in your home, spoken aloud in **English, Hindi, and German**, with live in-app street routing and verified local emergency numbers.

Built for the **Gemini New Year Hackathon** (Cerebral Valley & Google DeepMind).

---

## Core Features

- **US-first + Global Official Alert Feeds (Zero invented predictions)**
  - **United States (`Los Angeles`, `New York`):** Live **NOAA / National Weather Service** (`api.weather.gov/alerts/active`)
  - **Germany (`Paderborn`):** Live **DWD BrightSky API** (`api.brightsky.dev/alerts`)
  - **Worldwide (`Mumbai`, `Tokyo`, any coordinates):** Live **UN/EC GDACS** + **USGS Earthquakes** + **NASA EONET v3**
- **Sub-3-Second Gemini Translation (`gemini-3.5-flash-lite`)**
  - Converts official warning text into clear, household-specific action steps using `thinking_level: "minimal"` (~2.3 s response time).
  - Verbatim official alert text stays one tap away beside every translated plan.
- **Live Gemini Voice Readout (`gemini-3.8-flash-lite-tts`, fallback `gemini-3.8-flash-tts`, voice `Kore`)**
  - Speaks calm directions in English, Hindi, and German on `v1beta` using `speech_metadata` clarity annotations, with honest status reporting and browser speech fallback when unavailable.
- **Safe Map & Shelter Routing**
  - Displays nearby hospitals, fire stations, and shelters via **Google Maps Places API** (OpenStreetMap Overpass fallback).
  - Dark monochrome Leaflet tiles with hazard perimeter rings and direct turn-by-turn directions.
- **Environmental & Seismic Monitor**
  - Live **Open-Meteo** weather, rainfall, wind gusts, and **USGS** earthquakes (24 h, 600 km radius).
  - Transparent deterministic exposure formula strictly separated from official warnings.
- **Household Supply Ledger & Photo Check**
  - Tracks 72-hour readiness, expiry dates, check reminders, and one-click CSV export.
  - Upload a pantry photo for Gemini Vision item detection and gap checks.
- **Family Check-In Board**
  - Mark household members `Safe` or `Needs help` and copy a clean status summary.

---

## Safety Rules

1. Never predicts disasters or invents warnings.
2. Shows the original official alert text verbatim alongside every simplified plan.
3. Labels every practice scenario clearly as a **Test simulation**.
4. Uses only verified emergency numbers (`911`, `112`, `110`, `116117`, `100`, `108`, `119`).
5. Keeps all API keys strictly server-side in environment variables.

---

## Quick Start

```bash
npm install
npm run dev
```

Set `GEMINI_API_KEY` and `GOOGLE_MAPS_API_KEY` in `.env` (never commit `.env`).
Build for production:

```bash
npm run build
```

---

## Companion Mobile App

The native iOS/Android Expo SDK 58 app (`ClearAlert Mobile`) includes full-screen GPS turn-by-turn routing, GPS country auto-detect, Slide-to-Call `911`/`112`, offline emergency cards, and liquid-glass Apple HIG navigation. See [`clearalert-mobile`](https://github.com/DepresseDeeZ/clearalert-mobile).

## Design & Credits

- Brand mark and favicon generated with Nano Banana.
- Web UI styled with dark zinc Aceternity-inspired primitives (`Spotlight`, `SpotlightCard`, `MovingTabs` via `framer-motion`) and guided by `unslop`, `impeccable`, and `superdesign`.

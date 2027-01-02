# ClearAlert

> A warning only saves lives if people understand it and act.

ClearAlert turns dense official emergency warnings from government agencies into calm, plain-language action steps tailored to the people in your home, spoken aloud in **English, Hindi, and German**, with live grounding checks, verified local emergency numbers, and honest nearby facility maps.

Built newly between December 31, 2026 and January 10, 2027 for **Build the future with the Gemini API (New Year Virtual Hackathon)** hosted by Google DeepMind and Cerebral Valley (**Communities and daily life** focus area).

---

## Why It Matters

During floods, heatwaves, storms, or earthquakes, official bulletins are often technical or written in a language residents do not read fluently. ClearAlert keeps the original agency wording right beside a personalized action plan so households can understand what to do first, verify every recommendation, and check in with family.

---

## Runtime Gemini API Architecture

Every live alert explanation runs server-side through the official `@google/genai` SDK (never exposing API keys in client code):

- **Structured Translation & Personalization (`gemini-3.5-flash-lite`)**
  - Uses the Interactions API with `thinking_level: "minimal"` and prompt-injection delimiters (`<untrusted_official_alert>`) to turn official alerts into **Do Now / Do Soon / Prepare** steps, **What not to do**, **Uncertainties**, and **Missing info**.
  - Includes exponential backoff with jitter on transient HTTP `429` / `503` responses.
- **Automated Safety & Grounding Gate (`gemini-decision-2`)**
  - Zero-output-token pass evaluating every generated plan against 3 binary checks before display: grounded in the official alert text, no clinical/medical advice, and no invented emergency phone numbers.
  - Displayed live as a **Decision 2 verified** pill and logged in the **Gemini Evidence** table.
- **Grounded Q&A & Hazard Photo Check (`gemini-3.5-flash-lite`)**
  - **Ask about this alert** answers strictly from the official wording and quotes the exact sentence, or explicitly refuses guesses.
  - **Hazard scene photo check** and **72-hour supply photo check** describe only clearly visible items with strict MIME/5 MB validation.
- **Low-Latency Native Voice Readout (`gemini-3.8-flash-tts`, fallback `gemini-3.8-flash-lite-tts`)**
  - Uses native Extended Voice Library speakers per language (`en: Kore`, `de: de-de-advisor-3`, `hi: hi-in-advisor-1`) with `speech_metadata` annotations, on-demand generation (zero wasted mount prefetch), SHA-256 WAV disk caching, a 16 s client timeout, and a native-language-checked device speech fallback.

---

## How Judges Can Verify Runtime Gemini Calls

1. Open the app, click **Open Active Alert**, and switch between **Live Feed** (NOAA NWS, DWD BrightSky, GDACS/USGS) and clearly labeled **Simulation** drills.
2. Switch **EN / HI / DE** in the header and watch Gemini regenerate the personalized plan live.
3. Click **Gemini evidence** at the bottom of the Active Alert view to inspect real API call logs (capability, model ID, status, latency ms, cache hit/miss, and request ID, with zero secrets or PII logged).
4. In **Ask about this alert**, test an in-scope question (`"What should we move or avoid first?"`) and an out-of-scope question (`"How deep will water be on Main Street tomorrow?"`) to see both grounded quotation and explicit refusal.
5. Inspect `GET /api/health` on the backend to confirm `textModel`, `decisionModel`, `ttsModel`, `ttsVoice`, and `safetyRuleCount`.

---

## Core Features & Safety Rules

- **Official Alert Feeds:** NOAA National Weather Service (`US`), DWD BrightSky (`DE`), and UN/EC GDACS + USGS (`global`).
- **Honest Maps:** Draws hazard shapes only when an official GeoJSON boundary is supplied. Never draws artificial circles around a user's coordinates and never falls back to another city's shelters.
- **Gliding Spotlight Tour:** 14-step interactive web tour (13-step native mobile tour) that circles each exact button, switches tabs automatically, and explains what to press, what happens, and where to see the result.
- **Region-Strict Weather & News:** Open-Meteo forecasts, GloFAS river flow, USGS earthquakes, and regional Google News RSS (`gl`/`hl`/`ceid`) scoped to the user's selected city or live GPS location.
- **Multi-Hazard Crisis Guides:** Combines official FEMA, BBK, WHO, CDC, and ICRC playbooks for overlapping events (for example, Earthquake + Tsunami or Flood + Blackout).
- **Accounts & Family Room Sync:** Optional scrypt + HMAC bearer accounts (plus Supabase Google OAuth migration ready at `supabase/migrations/001_clearalert_schema.sql`) and shared Family Room Codes for cross-device `Safe` / `Need help` check-ins.
- **Strict Safety Guardrails:** Never predicts disasters, never invents warnings or phone numbers, never provides clinical or medical advice, visibly labels simulations as **DEMO DATA: NOT AN OFFICIAL EMERGENCY WARNING**, and keeps official wording accessible at all times.

---

## Quick Start

```bash
npm install
npm run dev
```

Set `GEMINI_API_KEY` and `GOOGLE_MAPS_API_KEY` in `.env` (never commit `.env`).
Run the automated backend safety and API contract suite:

```bash
node --test server/server.test.mjs
```

Build for production (code-split):

```bash
npm run build
```

Deploy via `Dockerfile` (Cloud Run / container hosts) or `render.yaml` (Render).

---

## Companion Mobile App & Disclosures

- **Mobile App (`clearalert-mobile`):** React Native / Expo SDK 58 with native Android Studio project support, gliding spotlight tour, GPS auto-detect, full-screen in-app map with Google Routes turn-by-turn navigation, and offline emergency card.
- **Third-Party APIs & Open-Source Libraries:** `@google/genai`, React, Vite, Tailwind CSS, Framer Motion, Leaflet, OpenStreetMap, Open-Meteo, GloFAS Flood API, NOAA NWS, DWD BrightSky, UN/EC GDACS, USGS Earthquake API, Google Maps Places & Routes APIs, Google News RSS, `@supabase/supabase-js`.

# ClearAlert — Complete Repository Audit Report

**Audit date:** 2027-01-02  
**Scope:**
- Web repository: `https://github.com/DepresseDeeZ/clearalert` (local `clearalert/`, branch `main`)
- Mobile + Server repository: `https://github.com/DepresseDeeZ/clearalert-mobile` (local `clearalert-mobile/`, branch `rework/v2-calm-mobile`)
- Deployed web URL: `https://clearalert.umangraval.me/`

---

## 1. Internal Architecture Map

### Web Application (`clearalert/`)
- **Framework:** React 19 + Vite 8 + Tailwind CSS v4 + TypeScript + Framer Motion + Leaflet.
- **Entry & Shell:** `src/App.tsx` (tabs: `Alert`, `Safe Map`, `Supplies`, `Weather & News`, `Guides`, `Family`).
- **Views:** `LandingPage.tsx`, `AlertCommandView.tsx`, `SafeMapView.tsx`, `SuppliesView.tsx`, `MonitorView.tsx`, `GuidesView.tsx`, `FamilyView.tsx`, `ProfileDialog.tsx`.
- **UI Primitives:** `src/components/ui/PremiumUI.tsx`, `AceternityPrimitives.tsx`, `AnimatedWeatherIcon.tsx`, `ExposureGauge.tsx`.
- **Local persistence:** `localStorage` (`clearalert_state_v2`).
- **Backend (`clearalert/server/index.mjs`):** Stale v1 Express server (ONLY 4 routes: `/api/health`, `/api/live-hazards`, `/api/shelters`, `/api/translate-alert`, `/api/audit-stock-photo` with deprecated/unverified `gemini-helium` string).

### Mobile Application & Active Server (`clearalert-mobile/`)
- **Framework:** Expo SDK 58 + React Native 0.88 + TypeScript + Reanimated 4 + WebView (Leaflet) + `expo-location` + `expo-speech` + `AsyncStorage`.
- **Entry & Shell:** `App.tsx` (tabs: `Now`, `Prepare`, `Guides`, `Family`, plus `WelcomeScreen`, `SettingsSheet`).
- **Sheets:** `OfficialSheet.tsx`, `AskVoiceSheet.tsx`, `InAppMapSheet.tsx`, `AdvancedSensorsSheet.tsx`, `OfflineCardSheet.tsx`.
- **API Client:** `src/lib/api.ts`, `src/lib/geo.ts`, `src/lib/voice.ts`, `src/lib/polyline.ts`.
- **Backend (`clearalert-mobile/server/index.mjs`):** Active v2 Express server (routes: `/api/health`, `/api/official-alerts`, `/api/live-hazards`, `/api/news`, `/api/shelters`, `/api/route`, `/api/global-events`, `/api/translate-alert`, `/api/ask-alert`, `/api/analyze-hazard-photo`, `/api/audit-stock-photo`, `/api/tts`, `/api/pi-relay-status`).
- **Database schema:** Optional `supabase/family_checkin.sql` (not currently wired to live two-phone sync in UI).

### External APIs & Gemini Calls
- **Official Alert Feeds:** NOAA NWS (`api.weather.gov`), DWD BrightSky (`api.brightsky.dev`), UN/EC GDACS (`gdacs.org`), USGS Earthquakes (`earthquake.usgs.gov`), NASA EONET v3 (`eonet.gsfc.nasa.gov`).
- **Weather / Hydrology / News:** Open-Meteo Forecast & Flood (GloFAS), Google News RSS.
- **Mapping & Routing:** Google Maps Places API (New), Google Routes API, OpenStreetMap Overpass, OSRM (`router.project-osrm.org`).
- **Gemini Models (verified against official Gemini API docs MCP):**
  - Text / Structured JSON / Multimodal: `gemini-3.5-flash-lite` (`thinking_level: 'minimal'`).
  - TTS primary: `gemini-3.8-flash-lite-tts` (`v1beta`, voice `Kore`, `speech_metadata` annotations).
  - TTS fallback: `gemini-3.8-flash-tts` (`v1beta`, voice `Kore`).

### Web vs Mobile Parity Summary
| Capability | Web (`clearalert`) | Mobile (`clearalert-mobile`) |
|---|---|---|
| Live official alerts | Calls `/api/official-alerts` (broken field mapping) | Calls `/api/official-alerts` + direct NWS/DWD fallback |
| Gemini alert explanation | Calls `/api/translate-alert` | Uses deterministic local plans on-device (Q&A uses Gemini) |
| Grounded Ask Q&A | Text Q&A in `AlertCommandView.tsx` | Voice + text Q&A in `AskVoiceSheet.tsx` |
| Hazard photo analysis | Upload in `AlertCommandView.tsx` | Not yet on mobile |
| Pantry photo check | Upload in `SuppliesView.tsx` | Upload/camera in `PrepareScreen.tsx` |
| Gemini TTS voice | `AlertCommandView.tsx` (`gemini-3.8-flash-lite-tts`) | `src/lib/voice.ts` (web audio only; native uses `expo-speech`) |
| Turn-by-turn safe map | Leaflet + Google Maps link | WebView Leaflet + Google Routes/OSRM + Google Maps link |
| Weather & News | `MonitorView.tsx` | `AdvancedSensorsSheet.tsx` |
| Crisis Guides & Union | `GuidesView.tsx` | `GuidesScreen.tsx` |

---

## 2. Verified Findings by Severity

### P0 — Critical Safety, Security, or Functionality Failures
| ID | Finding | Location | Status Before Fix |
|---|---|---|---|
| **P0-1** | `clearalert/server/index.mjs` is stale v1: missing `/api/official-alerts`, `/api/tts`, `/api/ask-alert`, `/api/analyze-hazard-photo`, `/api/news`, `/api/route`, `/api/global-events`, `/api/pi-relay-status`, and still uses `gemini-helium`. Running `npm run dev` in `clearalert` breaks those web features. | `clearalert/server/index.mjs` | Broken |
| **P0-2** | Fabricated fallback weather readings (`12.4°C`, `68%`, `14.2 km/h`) returned when Open-Meteo fails, and fabricated supply items returned by `/api/audit-stock-photo` when `!ai`. | `clearalert/server/index.mjs` | Unsafe |
| **P0-3** | Unconditional Paderborn shelter fallback returned for unrelated cities/coordinates (Mumbai, Tokyo, Los Angeles, etc.). Mobile `App.tsx` also initializes state with `FALLBACK_SHELTERS` (Paderborn) and `loadCachedShelters()` does not validate geographic proximity. | `clearalert-mobile/server/index.mjs`, `clearalert/server/index.mjs`, `clearalert-mobile/src/lib/api.ts`, `clearalert-mobile/App.tsx` | Unsafe |
| **P0-4** | Synthetic hazard circles rendered on both maps around the user's location or a hardcoded offset, risking misinterpretation as an official hazard perimeter. | `clearalert/src/components/SafeMapView.tsx`, `clearalert-mobile/src/components/InAppMapSheet.tsx` | Misleading |
| **P0-5** | `/api/official-alerts` contract mismatch: backend returns `headlineEn`/`descriptionEn`/`onset`/`expires` without canonical `headline`/`description`/`sent`/`issuingAuthority`/`url`/`geometry` expected by web `App.tsx`. | `clearalert-mobile/server/index.mjs`, `clearalert/src/App.tsx` | Contract mismatch |
| **P0-6** | Live site `https://clearalert.umangraval.me/` returns HTTP `200` for static frontend, but `/api/health` returns HTTP `404` because no backend server is deployed behind that domain yet. | Deployment (`clearalert.umangraval.me`) | Requires backend hosting |
| **P0-7** | Historical `.env` file (`340` bytes) was committed in `clearalert-mobile` commit `4f787da` before being untracked in `81d5a14`. Keys remain in git history until history is rewritten and keys are rotated. | `clearalert-mobile` git history (`4f787da`) | Secret exposure risk — **rotate API keys** |

### P1 — Major Functionality, Reliability & Security Issues
| ID | Finding | Location |
|---|---|---|
| **P1-1** | Unrestricted `cors()`, no rate limiting, no `X-Request-Id`, no strict lat/lon/MIME/5 MB upload validation, no XML prompt-injection delimiters around untrusted external alert text, and no bounded retry helper. | Both `server/index.mjs` |
| **P1-2** | `/api/translate-alert` lacks `whatIsHappening`, `whoMayBeAffected`, `whatNotToDo`, `uncertainties`, `missingInfo` schema fields and strict validation. | `server/index.mjs`, `clearalert/src/lib/types.ts`, `AlertCommandView.tsx` |
| **P1-3** | Simulation banners need explicit `"DEMO DATA — NOT AN OFFICIAL EMERGENCY WARNING"` text; failed Gemini requests must display an honest failure + retry state rather than silently displaying fallback guidance as AI output. | `AlertCommandView.tsx`, `App.tsx` |
| **P1-4** | No developer-visible Gemini Execution Evidence panel showing capability, trigger, model ID, status, latency, cache hit, and `requestId`. | `AlertCommandView.tsx` |
| **P1-5** | TTS error handling returns `mode: 'device-speech'` instead of clearly reporting `unavailable` when Gemini TTS fails. | `server/index.mjs`, `AlertCommandView.tsx`, `voice.ts` |
| **P1-6** | Mobile `geo.ts` and `InAppMapSheet.tsx` do not distinguish permanently denied permissions (`canAskAgain === false`), disabled location services, and timeouts. | `clearalert-mobile/src/lib/geo.ts`, `InAppMapSheet.tsx` |
| **P1-7** | README files have stale model names (`gemini-3.8-flash-tts` listed instead of primary `gemini-3.8-flash-lite-tts` + `Kore` voice) and stale mobile tab count (3 tabs instead of 4 with `Guides`). | Both `README.md` |
| **P1-8** | No automated backend/contract test suite (`node:test`) exists in either repository. | Both repos |

### P2 — Important UX, Accessibility & Performance Improvements
| ID | Finding | Location |
|---|---|---|
| **P2-1** | Web `SafeMapView` needs explicit source/authority/issued/expires metadata and an accessible empty state when no shelters are returned. | `clearalert/src/components/SafeMapView.tsx` |
| **P2-2** | Web `MonitorView` and `SuppliesView` need clean unavailable states when `weather === null` or photo check returns `503`. | `clearalert/src/components/MonitorView.tsx`, `SuppliesView.tsx` |
| **P2-3** | Add `aria-live="polite"` status announcements, explicit non-color status badges, and verify 44px touch targets on primary emergency controls. | `AlertCommandView.tsx`, `App.tsx` |
| **P2-4** | Vite config triggers CommonJS ESM warning; production bundle (`682 kB` JS) has no route/tab code splitting (optional optimization). | `clearalert/vite.config.ts` |

### P3 — Optional Polish
| ID | Finding | Location |
|---|---|---|
| **P3-1** | Wire optional Supabase Realtime two-phone check-in using existing `supabase/family_checkin.sql`. | `clearalert-mobile` |
| **P3-2** | Play Gemini TTS WAV files on native iOS/Android using `expo-audio` / `expo-file-system` (currently web preview uses Gemini WAV, native uses `expo-speech`). | `clearalert-mobile/src/lib/voice.ts` |

# ClearAlert Design Research

Evidence-based evaluation of UI libraries, animation engines, typography systems, and visual references considered for ClearAlert Web and Mobile.

## 1. UI & Component Libraries Evaluated

| Library | Platform | Adopted? | Decision & Rationale |
| --- | --- | --- | --- |
| **Aceternity UI patterns** | Web (React + Tailwind) | Yes | Built `Spotlight`, `SpotlightCard`, `MovingTabs`, and subtle grid vignette directly in `src/components/ui/AceternityPrimitives.tsx` using `framer-motion` for crisp `#09090B` dark polish without bloat. |
| **beUI Native (`starc007/beui-native`)** | Mobile (Expo / RN) | Yes (adapted) | Only true Expo/React Native library among evaluated kits. Adapted `AnimatedStatusDot`, `AnimatedSparkline`, and haptic `SlideToCall` without `uniwind` lock-in. |
| **shadcn/ui + Radix UI** | Web | Selective pattern | Adopted accessible semantics, native `<dialog>`, hairline zinc hierarchy, and focus-visible rings without adding unneeded wrapper dependencies. |
| **Magic UI / React Bits / Motion Primitives** | Web | Inspired | Avoided heavy glowing beams or distracting text effects during emergencies; borrowed restrained entrance cadence and tabular metric presentation only. |
| **Origin UI / Base UI / Mantine / HeroUI / Ark UI** | Web | Deferred | Not needed for a focused 5-view command center; adding another component runtime increases bundle size without improving clarity. |
| **Superdesign / unslop / impeccable** | Agent design skills | Yes | Installed into `.agents/skills/` to audit typography, spacing, contrast, em dashes, nested cards, and decorative AI tropes. |
| **Cosmos.so / Mobbin / Dribbble / Awwwards** | Inspiration | Reference only | Informed monochrome floating turn-by-turn navigation card structure and generous whitespace discipline. |

## 2. Animation & Graphics Engines

| Tool | Decision & Rationale |
| --- | --- |
| **framer-motion** | Installed in `clearalert` web for GPU-accelerated `layoutId` tab transitions (`MovingTabs`) and calm hero entrances. |
| **react-native-reanimated** | Already present in Expo SDK 58; drives native 60 fps `AnimatedStatusDot`, `AnimatedSparkline`, and `SlideToCall` gesture tracking. |
| **GSAP / Lenis / R3F / Theatre.js** | Skipped. Heavy WebGL/scroll-jacking adds latency and drains battery on mid-range phones during emergencies. |
| **Leaflet + OpenStreetMap** | Free, zero-watermark monochrome street tiles (`grayscale(100%) invert(94%)` on dark web, `grayscale(100%)` on daylight mobile) paired with live **Google Routes API** decoded polylines and **Google Places API** shelters. |

## 3. Typography Evaluation
- **Web:** `Inter` + `JetBrains Mono` (Google Fonts) chosen for crisp Vercel/Linear/Aceternity precision, dense numeric scanability, and strong contrast across emergency alert cards.
- **Mobile:** Native system sans (`SF Pro` / `Roboto`) preserves OS accessibility scaling, zero network font delay offline, and reliable Devanagari Hindi rendering.

## 4. Real Live Data Sources Verified
- **US Official Alerts:** NOAA / National Weather Service (`api.weather.gov/alerts/active`)
- **Germany Official Alerts:** DWD BrightSky API (`api.brightsky.dev/alerts`)
- **Global Disaster Events:** UN/EC GDACS (`gdacs.org/gdacsapi`) + USGS Earthquakes + NASA EONET v3
- **Hydrology & Weather:** Open-Meteo Forecast + GloFAS Flood Discharge API
- **Routing & Facilities:** Google Maps Places API (New) + Google Routes API (with OSM Overpass fallback)
- **Gemini Models:** `gemini-3.5-flash-lite` (`thinking_level: "minimal"`, ~2.3 s JSON latency) and `gemini-3.8-flash-tts` (`v1beta`, WAV voice narration)

## 5. Key Lesson
Using web DOM libraries inside Expo Go breaks native rendering and inflates bundles. Keeping **two cohesive, platform-appropriate design systems** (Aceternity dark zinc on web; Apple HIG Light/Dark on mobile) powered by one unified API server delivers both hackathon showcase impact and real mid-range phone speed.

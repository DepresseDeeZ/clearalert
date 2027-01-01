# ClearAlert Design Principles

Durable rules guiding every product, layout, copy, and interaction decision across **ClearAlert Web** and **ClearAlert Mobile**.

## 1. Five-Second Clarity Under Stress
During a flood, severe thunderstorm, or tsunami advisory, a non-technical reader must understand three facts within five seconds:
- Is this a live official alert or a test simulation?
- What should my household do next?
- How do I call emergency services right now (`911`, `112`, `119`)?

## 2. Source Truth Over Invention
ClearAlert never predicts disasters or invents warnings. Every simplified action plan sits one tap away from the verbatim government bulletin (`NOAA / NWS`, `DWD`, or `UN/EC GDACS`). Statistical sensor metrics (Open-Meteo, GloFAS, USGS) live in their own Monitor view and are labeled strictly as public summaries.

## 3. Platform-Native Craft (Two Distinct Experiences)
- **Web (`clearalert`):** Precision dark command center and editorial showcase inspired by Linear, Vercel, and Aceternity UI (`#09090B` obsidian canvas, subtle Spotlight beam, `SpotlightCard` radial cursor illumination, `framer-motion` `layoutId` tab choreography, monochrome dark Leaflet map).
- **Mobile (`clearalert-mobile`):** Calm Apple HIG Light/Dark iPhone app with `BlurView` Liquid Glass navigation chrome, one-handed bottom action bar (`Call 911/112` + `Ask question`), and full-screen turn-by-turn street routing.

## 4. Hierarchy Through Space, Scale, and Hairlines
Avoid card-inside-card nesting, glowing blobs, rainbow badges, and rounded-square icon boxes. Use consistent 4 px spacing steps, hairline dividers (`rgba(255,255,255,0.08)` on dark, `StyleSheet.hairlineWidth` on mobile), and size/contrast contrast instead of heavy borders.

## 5. Human, Calm Copy
Write plain short sentences. Never use em dashes, exclamation-heavy hype, sparkle icons, or phrases like "AI-powered" or "Demo Engine". Refusals stay honest: when an official alert does not answer a question, ClearAlert says so plainly.

## 6. Motion With Restraint
Animate only GPU-composited properties (`transform`, `opacity`) using one exponential ease-out curve (`cubic-bezier(0.22, 1, 0.36, 1)`) or tuned zero-bounce springs. Honor `prefers-reduced-motion` everywhere.

## 7. Multilingual & Accessibility First
Support English, Hindi (Devanagari line-height compensation), and German with full dynamic text scaling, `>= 4.5:1` body contrast, keyboard focus rings on web, and `>= 44 px` touch targets on mobile.

# ClearAlert Design Patterns

This document records the architecture, visual tokens, motion physics, and library decisions shared across the ClearAlert web app and mobile app.

## 1. Visual Philosophy
ClearAlert serves people under stress. Interfaces stay calm, structured, and high-contrast. Refractive glass and 3D lighting decorate discovery and telemetry frames, while official warning wording and action checklists sit on solid, glare-free surfaces.

## 2. Color System (OKLab via Culori)
Severity transitions interpolate smoothly in OKLab space using `culori/fn` (`modeOklab`, `modeRgb`, `interpolate`, `formatHex`) so brightness stays even when shifting from calm teal (`#2DD4BF`) to advisory amber (`#F59E0B`) to emergency red (`#EF4444`).

- **Dark theme (`[data-theme="dark"]` default):**
  - Background: `#09090B`
  - Surface 1: `#111113`
  - Surface 2: `#161618`
  - Border: `rgba(255, 255, 255, 0.08)`
  - Primary text: `#FAFAFA`
  - Secondary text: `#A1A1AA`
  - Muted text: `#71717A`
- **Light theme (`[data-theme="light"]`):**
  - Background: `#F5F6F8`
  - Surface 1: `#FFFFFF`
  - Surface 2: `#ECEEF2`
  - Border: `rgba(15, 23, 42, 0.10)`
  - Primary text: `#0F172A`
  - Secondary text: `#475569`
  - Muted text: `#64748B`

All primary text tokens are validated for readable contrast against their matching surface backgrounds using Culori `wcagContrast`.

## 3. 10-Library Implementation Map

| Library | Platform | Usage in ClearAlert | Guardrail |
| --- | --- | --- | --- |
| React Bits patterns | Web | Spring-stacked scenario cards on the landing page | Copied cleanly with `framer-motion`; no distortion filters over text |
| Glassy Liquid CSS | Web + Mobile | Floating frosted navbar and pill controls | Standard CSS fallback where optical blur is unsupported |
| Motion (`framer-motion@15.1.0`) | Web | Spring transitions, layout indicators, `<MotionConfig reducedMotion="user">` | Do not install `motion` alongside `framer-motion` |
| Damped 85-tick SVG Dial | Web | Controls alert pose/intensity preview on the 3D stage | Replaces unmaintained `input-knob` 0.0.11; uses pointer capture and spring damping |
| NumberFlow (`@number-flow/react@0.6.2`) | Web | Rolling tabular telemetry digits | Mobile uses custom `RollingNumber` with `tabular-nums` |
| Three.js (`three@0.188.0`) | Web | 18-prism glass beacon morphing across calm, advisory, emergency poses | `transmissionResolutionScale = 0.5`, DPR `<= 2`, full `.dispose()` cleanup, SVG fallback |
| Embree principles | Web | Studio softbox plus dual narrow rim lighting | Implemented procedurally via Three.js `PMREMGenerator` and directional lights |
| Culori (`culori@4.0.2`) | Web + Mobile | OKLab color interpolation and WCAG contrast checks | Uses tree-shakable `culori/fn` imports |
| Magic UI ripple toggle | Web | Circular View Transitions theme ripple from toggle coordinates | Falls back to instant switch when `startViewTransition` is missing or reduced motion is on |
| Lucide (`1.98.0`) | Web + Mobile | Stroke-drawn progress-ring to checkmark button micro-interactions | Keeps icon sizing consistent on 4px grid |

## 4. Language Toggle Pattern
- Both web and mobile default to a compact two-way toggle: **`EN | <REGIONAL>`**, where `<REGIONAL>` automatically matches the user's detected country or active city (for example `EN | DE` in Germany, `EN | HI` in India, `EN | JA` in Japan).
- A secondary globe picker unlocks all 20 supported languages with verified Gemini 3.8 Extended Voice Library IDs.
- Regional alert translations cache offline on-device so the selected pair remains readable without connectivity.

## 5. One-Click AR Escape HUD (Mobile)
- One tap on **AR Escape** from `NowScreen` or `InAppMapSheet` opens a full-screen camera HUD powered by `expo-camera`, `expo-location` (`watchPositionAsync` + `watchHeadingAsync`), and `expo-sensors` (`DeviceMotion`).
- Closest verified facility from `/api/shelters` is locked automatically so users never fumble through nested menus under stress.
- Floating perspective chevrons align with the next Google Routes or OSRM polyline waypoint, transitioning to an `ENTER HERE · ARRIVED` beacon within 60 meters.
- Safety directive strip quotes only active official alert wording. If camera permission is denied, an obsidian radar HUD stays usable with live compass bearing, distance, and route guidance.

## 6. Blip Assistant
- Blip is a friendly floating vector mascot with blinking eyes, an OKLab mood antenna, and lip-sync animation driven by real TTS audio playback.
- Consumer labels stay warm and clear ("Ask Blip", "Safety verified", "Natural voice (on tap)"). Engine details remain accessible inside a collapsible "System details" disclosure.

## 7. Safety and Prose Rules
- Never invent warnings, hazard zones, shelters, or emergency phone numbers.
- Label simulated examples clearly as `DEMO DATA: NOT AN OFFICIAL EMERGENCY WARNING`.
- Keep all copy free of em dashes and en dashes.

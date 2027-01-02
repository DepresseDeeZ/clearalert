---
name: liquid-glass-3d-craft
description: Design system skill for ClearAlert combining 10 audited UI, physics, 3D, color, and motion libraries with strict humanizer prose and emergency-readability rules.
---

# Liquid Glass and 3D Craft Skill

Use this skill whenever redesigning, extending, or auditing ClearAlert web or mobile interfaces so visual polish never harms clarity during an emergency.

## Core Design Stance
- Calm authority over spectacle. Emergency steps stay high-contrast, opaque or high-alpha, and readable in bright sunlight and low light.
- Optical effects stay on hero stages, navigation rails, telemetry headers, and interactive drawers, never layered over critical evacuation text.
- Respect `prefers-reduced-motion` on web and `AccessibilityInfo.isReduceMotionEnabled()` on mobile.
- Write UI copy in direct, plain sentences. Avoid em dashes, en dashes, filler buzzwords, and forced hype.

## Blip Assistant Identity
- Blip is ClearAlert's friendly vector companion that explains alerts, reads safety steps aloud on tap, and opens the Safe Map or tour.
- Keep consumer-facing labels human ("Ask Blip", "Refresh plan", "Safety verified", "Natural voice (on tap)"). Keep underlying model names, latency, and voice IDs inside `/api/health`, `README.md`, and a collapsible "System details" panel.

## The 10 Audited Libraries (Compatibility Rules)
1. **React Bits (`DavidHDev/react-bits`, MIT + Commons Clause v1.0):** Use copy-paste card stack and spring interaction patterns only. Rewrite `motion/react` imports to `framer-motion`. Do not put SVG displacement distortion over alert text.
2. **Glassy Liquid (`9und30/glassy-liquid`, MIT):** Apply frosted translucent rails (`backdrop-filter: blur(...)`) and convex lens cues sparingly on navigation and non-critical chips with solid CSS fallbacks on Safari and Firefox.
3. **Motion (`framer-motion@15.1.0`):** Never install `motion` alongside `framer-motion` in the same React app. Wrap the web root in `<MotionConfig reducedMotion="user">` and guard springs with `useReducedMotion()`.
4. **Damped Radial Dial (replacing `input-knob` 0.0.11):** Build an 85-tick SVG damped dial using `PointerEvent`, `setPointerCapture`, and `framer-motion` spring physics for smooth zero-crossing drags.
5. **NumberFlow (`@number-flow/react@0.6.2`, MIT):** Web-only tabular digit rolling for telemetry readouts (temperature, wind, rain, discharge, distance, ETA). On React Native, use the custom `RollingNumber` component with `tabular-nums`.
6. **Three.js (`three@0.188.0`, MIT):** Web hero stage with 18 sculpted `MeshPhysicalMaterial` glass prisms interpolating between calm, advisory, and emergency poses via `Quaternion.slerp`. Keep `transmissionResolutionScale = 0.5`, DPR `<= 2`, and call `.dispose()` on geometries, materials, textures, and renderer on unmount. On mobile, avoid `expo-gl` transmission shaders; build AR HUD overlays with `expo-camera`, `expo-location`, `expo-sensors`, `react-native-svg`, and Reanimated.
7. **Embree (`RenderKit/embree`, Apache-2.0):** Native offline C++ ray tracer, not a browser package. Translate its softbox plus dual narrow rim-light look into procedural Three.js `PMREMGenerator` room lighting and directional rim lights with zero network HDRI requests.
8. **Culori (`culori@4.0.2`, MIT):** Pure JS color engine shared by web and mobile (`culori/fn` with `modeOklab`, `modeRgb`, `interpolate`, `formatHex`, and `wcagContrast`). Blend severity states in OKLab and enforce WCAG contrast checks.
9. **Magic UI (`magicuidesign/magicui`, MIT):** Use circular View Transitions ripple for dark/light theme toggles (`document.startViewTransition` + `flushSync`, reduced-motion safe). Reserve shimmer/border-beam accents for landing CTAs, never for active danger banners.
10. **Lucide (`lucide-react` / `lucide-react-native` 1.98.0, ISC):** Animate icon stroke paths (`pathLength` -> spinner -> checkmark) on refresh, copy, and save actions.

## Verification Checklist
- Confirm zero em or en dashes (`\u2014`, `\u2013`) in edited copy.
- Confirm dark and light themes pass contrast checks with Culori `wcagContrast`.
- Verify Three.js cleans up WebGL resources cleanly and degrades gracefully when WebGL is unavailable.
- Inspect real rendered views at `1440x900` desktop and `390x844` mobile before finishing.

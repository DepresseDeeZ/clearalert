# ClearAlert Design System

Single source of truth for typography, color tokens, spacing, radii, icons, components, and motion.

## 1. Typography

### Web (`clearalert`)
- **Interface & Display:** `Inter` (`400`, `500`, `600`, `700`), display tracking `-0.03em` to `-0.04em`.
- **Technical / Data:** `JetBrains Mono` (`400`, `500`) with `font-variant-numeric: tabular-nums` for countdowns, coordinates, rainfall, wind speeds, magnitudes, and emergency dial numbers.
- **Fluid Scale:** Hero headline `clamp(2.5rem, 5.2vw, 4.35rem)`, view titles `22px`, card headlines `16px-22px`, body `13.5px-14.5px`, meta `11.5px-12px`.

### Mobile (`clearalert-mobile`)
- Native system sans (`SF Pro` on iOS, `Roboto` on Android) with `allowFontScaling` enabled and Devanagari vertical-metric adjustment via `lineHeightFor(fontSize, language)`.

## 2. Color Tokens

### Web Dark Zinc (Aceternity-Inspired)
| Token | Value | Usage |
| --- | --- | --- |
| `--bg-canvas` | `#09090B` | Page background, inputs, map ground |
| `--bg-surface` | `#111113` | `SpotlightCard` panels, control shells |
| `--bg-subtle` | `#18181B` | Secondary hover surfaces |
| `--border-subtle` | `rgba(255,255,255,0.08)` | Hairlines and dividers |
| `--border-strong` | `rgba(255,255,255,0.16)` | Hover & dialog borders |
| `--ink-primary` | `#FAFAFA` | Headlines, active text |
| `--ink-secondary` | `#A1A1AA` | Body descriptions |
| `--ink-muted` | `#71717A` | Metadata, inactive labels |
| `--accent-urgent` | `#EF4444` | Emergency dial (`911`/`112`/`119`), warning state |
| `--accent-watch` | `#F59E0B` | Watch / advisory state |
| `--accent-ready` | `#10B981` | All-clear, safe check-in, readiness fill |
| `--accent-official` | `#60A5FA` | Hospital markers, official links |

### Mobile Apple HIG Light / Dark
- **Light:** `#F2F2F7` canvas, `#FFFFFF` grouped surface, `#007AFF` SF Blue, `#FF3B30` SF Red, `#34C759` SF Green, `#FF9500` SF Orange.
- **Dark:** `#000000` canvas, `#1C1C1E` grouped surface, automatic system switching via `userInterfaceStyle: "automatic"`.

## 3. Spacing & Radii
- Base grid: `4px` (`4, 8, 12, 16, 20, 24, 32, 48, 64`).
- Nested radius rule: `inner = outer - padding` (minimum `4px`).
  - Controls & inputs: `8px`
  - Buttons: `8px-10px`
  - Cards (`SpotlightCard`): `16px`
  - Dialogs & sheets: `20px`
  - Small pills / status dots: full radius

## 4. Brand Assets (Nano Banana)
Two flat concentric beacon arcs cradling a single signal-vermilion dot (`#E54835`) on matte charcoal (`#0B0C0E`), legible down to `16px`:
- Web: `public/logo.png` (`512px`), `public/logo-light.png` (`512px`), `public/favicon.png` (`64px`).
- Mobile: `assets/icon.png` (`1024px`), `assets/favicon.png` (`64px`), adaptive background `#0B0C0E`.

## 5. Iconography & Components
- **One icon set:** `lucide-react` (web) / `lucide-react-native` (mobile), `14-18px`, `1.5-2.0` stroke. Zero emoji icons, zero sparkle icons.
- **Core primitives:** `Spotlight`, `SpotlightCard`, `MovingTabs` (`framer-motion` `layoutId`), native `<dialog>` modal, monochrome dark Leaflet map, and mobile `ScalePressable`, `AnimatedStatusDot`, `AnimatedSparkline`, `SlideToCall`.

## 6. Motion Standards
- Single ease curve: `cubic-bezier(0.22, 1, 0.36, 1)`.
- Tab morph spring: `stiffness: 420, damping: 36`.
- Micro-interactions: `120-180ms`. Entrances: `300-500ms`.
- Disabled automatically when `prefers-reduced-motion: reduce` is active.

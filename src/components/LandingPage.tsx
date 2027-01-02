import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import NumberFlow from '@number-flow/react';
import {
  ArrowRight,
  Compass,
  Download,
  ExternalLink,
  Globe,
  Layers,
  MapPin,
  ShieldCheck,
  Smartphone,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import {
  BeaconPose,
  intensityToPose,
  poseToIntensity,
  severityColorOklab,
} from '../lib/colorTheme';
import { LANGUAGES } from '../lib/languages';
import { CityPreset } from '../lib/types';
import {
  BorderBeamContainer,
  ResizableNavbar,
  ShimmerButton,
  SubtleDotBeams,
  TracingBeamSteps,
} from './ui/PremiumUI';
import { ThreeGlassBeacon } from './ui/ThreeGlassBeacon';
import { DampedRadialDial } from './ui/DampedRadialDial';
import { ThemeRippleToggle } from './ui/ThemeRippleToggle';
import { BlipAvatar } from './BlipAssistant';

interface LandingPageProps {
  onLaunchApp: () => void;
  activeCity?: CityPreset;
  liveTemp?: number;
  liveWind?: number;
  liveRain?: number;
}

const SCENARIO_STACK = [
  {
    id: 'flood',
    label: 'Urban Flood',
    tag: 'SAMPLE PREVIEW',
    tone: '#EF4444',
    agency: 'NOAA NWS · Los Angeles',
    headline: 'Move medications and documents above street level.',
    note: 'Stay out of basements and underground parking. Pack prescribed medicine in a waterproof bag first.',
    dial: '911',
  },
  {
    id: 'tsunami',
    label: 'Coastal Wave',
    tag: 'SAMPLE PREVIEW',
    tone: '#F59E0B',
    agency: 'UN/EC GDACS · Tokyo',
    headline: 'Walk inland to high ground now. Leave the car parked.',
    note: 'Follow posted evacuation routes on foot. Traffic stalls rapidly near coastal roads.',
    dial: '119',
  },
  {
    id: 'heat',
    label: 'Extreme Heat',
    tag: 'SAMPLE PREVIEW',
    tone: '#F59E0B',
    agency: 'German Weather Service (DWD) · Germany',
    headline: 'Stay indoors from 11:00 to 17:00 and sip water hourly.',
    note: 'Close sunlit blinds early and check on older relatives even if they feel fine.',
    dial: '112',
  },
  {
    id: 'clear',
    label: 'All Clear',
    tag: 'QUIET WINDOW',
    tone: '#2DD4BF',
    agency: 'Official Feeds Standby',
    headline: 'No active warnings. Good moment to check 72-hour stock.',
    note: 'Verify sealed water, spare power bank charge, and family check-in room code.',
    dial: '112',
  },
];

const COVERAGE = [
  { city: 'Germany', country: 'DE', source: 'German Weather Service (DWD)', dial: '112', status: 'Live DWD' },
  { city: 'Los Angeles', country: 'US', source: 'NOAA National Weather Service', dial: '911', status: 'Live CAP' },
  { city: 'New York', country: 'US', source: 'NOAA National Weather Service', dial: '911', status: 'Live CAP' },
  { city: 'Mumbai', country: 'IN', source: 'UN/EC GDACS and USGS', dial: '112', status: 'Global watch' },
  { city: 'Tokyo', country: 'JP', source: 'UN/EC GDACS and USGS', dial: '119', status: 'Global watch' },
];

const WORKFLOW = [
  {
    number: '01',
    title: 'Pull official alerts verbatim',
    detail: 'ClearAlert reads warnings straight from NWS, DWD, GDACS, and USGS. Original agency wording stays visible next to every simplified step.',
    meta: 'Zero prediction',
  },
  {
    number: '02',
    title: 'Fit steps to your household',
    detail: 'Guidance adapts to who lives with you: older relatives, kids, mobility aids, prescribed medicines, and pets. Every step links back to its source quote.',
    meta: 'Safety verified',
  },
  {
    number: '03',
    title: 'Speak clearly in 20 languages',
    detail: 'Toggle between English and your regional language in one tap. Human-like audio plays only when you press Listen, then caches offline.',
    meta: 'EN + Regional',
  },
  {
    number: '04',
    title: 'Guide your walk with map or AR',
    detail: 'Open monochrome street routing on web or launch one-click AR Escape on Android and iOS to follow live arrows to the closest verified shelter.',
    meta: 'Offline cached',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onLaunchApp,
  activeCity,
  liveTemp = 16.4,
  liveWind = 18,
  liveRain = 0.0,
}) => {
  const [pose, setPose] = useState<BeaconPose>('calm');
  const [intensity, setIntensity] = useState<number>(12);
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [iosModalOpen, setIosModalOpen] = useState<boolean>(false);
  const iosDialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = iosDialogRef.current;
    if (!dialog) return;
    if (iosModalOpen && !dialog.open) dialog.showModal();
    else if (!iosModalOpen && dialog.open) dialog.close();
  }, [iosModalOpen]);

  const ANDROID_APK_URL =
    'https://github.com/DepresseDeeZ/clearalert-mobile/releases/latest/download/ClearAlert-Android.apk';

  const activeAccent = severityColorOklab(intensity / 100);
  const currentCard = SCENARIO_STACK[cardIndex];

  const handlePosePick = (nextPose: BeaconPose) => {
    setPose(nextPose);
    setIntensity(poseToIntensity(nextPose));
  };

  const handleDialChange = (val: number) => {
    setIntensity(val);
    setPose(intensityToPose(val));
  };

  const cycleCard = () => {
    setCardIndex((prev) => (prev + 1) % SCENARIO_STACK.length);
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <SubtleDotBeams />

      {/* Aceternity-style Resizable Liquid Glass Navbar (shrinks smoothly on scroll) */}
      <ResizableNavbar
        logo={
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="ClearAlert" className="h-7 w-7 rounded-lg object-cover ring-1 ring-white/10" />
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
              ClearAlert
            </span>
          </div>
        }
        links={[
          { label: 'Scenarios', href: '#scenarios' },
          { label: 'Coverage', href: '#coverage' },
          { label: 'How it works', href: '#workflow' },
        ]}
        cta={
          <div className="flex items-center gap-2">
            <ThemeRippleToggle className="!h-9 !w-9" />
            <button
              type="button"
              onClick={onLaunchApp}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--ink-primary)] px-3.5 text-[12.5px] font-semibold text-[var(--bg-canvas)] transition-opacity hover:opacity-90 cursor-pointer"
            >
              Open App
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        }
      />

      <main className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6">
        {/* Top Mobile App Download Strip (Android APK + Apple iOS) */}
        <div className="pt-5 sm:pt-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-xl px-4 py-3.5 sm:px-5">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#2DD4BF]/30 bg-[#2DD4BF]/12 text-[#2DD4BF]">
                <Smartphone className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <div className="text-[13.5px] font-semibold text-[var(--ink-primary)]">
                  Get more features on the ClearAlert mobile app
                </div>
                <p className="text-[12px] text-[var(--ink-secondary)]">
                  Live camera AR Escape, turn-by-turn voice directions, compass radar, and offline alerts.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={ANDROID_APK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl bg-[var(--ink-primary)] px-3.5 text-[12.5px] font-semibold text-[var(--bg-canvas)] transition-opacity hover:opacity-90 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                Android
              </a>
              <button
                type="button"
                onClick={() => setIosModalOpen(true)}
                className="inline-flex h-9 flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-[12.5px] font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-surface-2)] cursor-pointer whitespace-nowrap"
              >
                <Smartphone className="h-3.5 w-3.5" />
                Apple (iOS)
              </button>
            </div>
          </div>
        </div>

        {/* Fresh Full-Width Interactive 3D Stage Hero */}
        <section className="pt-8 pb-14 sm:pt-12 sm:pb-20">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1 font-mono-data text-[10.5px] sm:text-[11px] uppercase tracking-[0.05em] text-[var(--ink-secondary)] whitespace-nowrap">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: activeAccent }} />
              20 languages · Mobile AR Escape
            </div>
            <h1 className="mt-5 text-[clamp(2.25rem,5.2vw,4.15rem)] font-semibold leading-[1.04] tracking-[-0.032em] text-[var(--ink-primary)]">
              Clear instructions before the storm hits home.
            </h1>
            <p className="mx-auto mt-4 max-w-[56ch] text-[16px] leading-[1.62] text-[var(--ink-secondary)]">
              ClearAlert reads live warnings from NWS, DWD, and GDACS, keeps the original source visible, and turns dense bulletins into calm steps you can read, hear, or follow in AR.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <ShimmerButton onClick={onLaunchApp}>
                Launch Command Center
                <ArrowRight className="h-4 w-4" />
              </ShimmerButton>
              <a
                href="#scenarios"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 text-[13.5px] font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors"
              >
                Explore scenarios
              </a>
            </div>
          </div>

          {/* 18-Prism Three.js Sculpture + 85-Tick Damped Dial + Rolling Telemetry */}
          <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-12 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6">
            <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
                  {(['calm', 'advisory', 'emergency'] as BeaconPose[]).map((p) => {
                    const active = pose === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => handlePosePick(p)}
                        className={`rounded-lg px-3 py-1.5 text-[12px] font-medium capitalize transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono-data text-[11px] text-[var(--ink-muted)]">
                  18-prism glass beacon · drag dial to morph
                </span>
              </div>

              <ThreeGlassBeacon pose={pose} intensity={intensity} />
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between gap-5 p-2 sm:p-3">
              <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
                <DampedRadialDial
                  value={intensity}
                  onChange={handleDialChange}
                  label="Posture dial"
                />
                <div className="flex-1 space-y-2.5">
                  <div className="font-mono-data text-[11px] uppercase tracking-[0.06em]" style={{ color: activeAccent }}>
                    {pose === 'emergency' ? 'High urgency' : pose === 'advisory' ? 'Watch active' : 'Calm monitoring'}
                  </div>
                  <p className="text-[13.5px] leading-relaxed text-[var(--ink-secondary)]">
                    {pose === 'emergency'
                      ? 'Alert surfaces snap to crisp high-contrast guidance, one-tap dial, and closest verified shelter routing.'
                      : pose === 'advisory'
                      ? 'Checks household mobility, battery reserve, and weather trend before conditions intensify.'
                      : 'Quiet standby mode keeps supplies, local emergency numbers, and offline card ready.'}
                  </p>
                </div>
              </div>

              {/* NumberFlow Live Telemetry Readout */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono-data text-[var(--ink-muted)]">
                  <span>{activeCity ? `${activeCity.name}${activeCity.country && activeCity.country !== activeCity.name ? `, ${activeCity.countryCode}` : ''}` : 'Germany'}</span>
                  <span>Live telemetry</span>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-3.5">
                  <div className="text-[11px] text-[var(--ink-muted)]">Temp</div>
                  <div className="mt-1 text-[22px] font-semibold font-mono-data text-[var(--ink-primary)]">
                    <NumberFlow value={Number(liveTemp.toFixed(1))} suffix="°" />
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-3.5">
                  <div className="text-[11px] text-[var(--ink-muted)]">Wind</div>
                  <div className="mt-1 text-[22px] font-semibold font-mono-data text-[var(--ink-primary)]">
                    <NumberFlow value={Math.round(liveWind)} suffix=" km/h" />
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-3.5">
                  <div className="text-[11px] text-[var(--ink-muted)]">Rain</div>
                  <div className="mt-1 text-[22px] font-semibold font-mono-data text-[var(--ink-primary)]">
                    <NumberFlow value={Number(liveRain.toFixed(1))} suffix=" mm" />
                  </div>
                </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-[var(--ink-muted)]">
                <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-[#2DD4BF]" /> Never predicts disasters</span>
                <span className="inline-flex items-center gap-1.5"><WifiOff className="h-3.5 w-3.5 text-[var(--ink-secondary)]" /> Offline cached</span>
              </div>
            </div>
          </div>
        </section>

        {/* React Bits Spring-Stacked Scenario Cards + Blip Introduction */}
        <section id="scenarios" className="scroll-mt-24 border-t border-[var(--border-subtle)] py-16 sm:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-5">
              <div className="flex items-center gap-3">
                <BlipAvatar accent={currentCard.tone} speaking={false} size={42} />
                <div>
                  <div className="text-[15px] font-semibold text-[var(--ink-primary)]">Meet Blip</div>
                  <div className="text-[12.5px] text-[var(--ink-muted)]">Your calm voice and alert guide</div>
                </div>
              </div>
              <h2 className="text-[clamp(1.65rem,3vw,2.35rem)] font-semibold leading-[1.15] tracking-[-0.025em] text-[var(--ink-primary)]">
                Flip through real-world warning formats.
              </h2>
              <p className="text-[14.5px] leading-[1.65] text-[var(--ink-secondary)]">
                Whether a city faces flooding, coastal surge, extreme heat, or calm standby, ClearAlert strips away legal jargon while keeping the original agency wording one click away.
              </p>
              <div className="flex flex-wrap gap-2">
                {SCENARIO_STACK.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setCardIndex(idx)}
                    className={`rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                      cardIndex === idx
                        ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 relative h-[280px] sm:h-[260px]">
              <AnimatePresence mode="popLayout">
                {SCENARIO_STACK.map((card, idx) => {
                  const depth = (idx - cardIndex + SCENARIO_STACK.length) % SCENARIO_STACK.length;
                  if (depth > 2) return null;
                  const isFront = depth === 0;
                  return (
                    <motion.div
                      key={card.id}
                      onClick={cycleCard}
                      initial={{ opacity: 0, scale: 0.92, y: 26 }}
                      animate={{
                        opacity: 1 - depth * 0.24,
                        scale: 1 - depth * 0.045,
                        y: depth * 18,
                        zIndex: 10 - depth,
                      }}
                      exit={{ opacity: 0, y: -32, scale: 0.95 }}
                      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                      style={{ position: 'absolute', left: 0, right: 0, top: 0 }}
                      className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-7 shadow-xl shadow-black/25 ${
                        isFront ? 'cursor-pointer' : 'pointer-events-none'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border-subtle)]">
                        <span className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.06em]" style={{ color: card.tone }}>
                          {card.tag}
                        </span>
                        <span className="font-mono-data text-[11.5px] text-[var(--ink-muted)]">{card.agency}</span>
                      </div>
                      <h3 className="mt-4 text-[20px] sm:text-[22px] font-semibold leading-[1.28] text-[var(--ink-primary)]">
                        {card.headline}
                      </h3>
                      <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                        {card.note}
                      </p>
                      <div className="mt-5 flex items-center justify-between text-[12px]">
                        <span className="inline-flex items-center gap-1.5 text-[var(--ink-muted)]">
                          <Layers className="h-3.5 w-3.5" /> Tap card to flip next
                        </span>
                        <span className="font-mono-data font-semibold text-[#EF4444]">Emergency {card.dial}</span>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* Global Coverage Matrix + Mobile AR Escape + 20 Languages */}
        <section id="coverage" className="scroll-mt-24 border-t border-[var(--border-subtle)] py-16 sm:py-20">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-5">
              <p className="font-mono-data text-[12px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                Global readiness
              </p>
              <h2 className="text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] text-[var(--ink-primary)]">
                Verified feeds, 20 voices, and camera AR on mobile.
              </h2>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--ink-primary)]">
                  <Smartphone className="h-4 w-4 text-[#2DD4BF]" />
                  One-click AR Escape (Android &amp; iOS)
                </div>
                <p className="text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                  When seconds count, tap AR Escape to open the live camera compass, perspective direction arrows along street routes, and an ARRIVED beacon within 60 meters of the closest verified shelter.
                </p>
                <div className="flex flex-wrap gap-3 pt-1 text-[11.5px] font-mono-data text-[var(--ink-muted)]">
                  <span className="inline-flex items-center gap-1"><Compass className="h-3.5 w-3.5 text-[#2DD4BF]" /> Live GPS heading</span>
                  <span className="inline-flex items-center gap-1"><Volume2 className="h-3.5 w-3.5 text-[#818CF8]" /> Voice turns &amp; mute</span>
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-[var(--ink-secondary)]" /> 2D map toggle</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <a
                    href={ANDROID_APK_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--ink-primary)] px-3.5 text-[12.5px] font-semibold text-[var(--bg-canvas)] hover:opacity-90"
                  >
                    <Download className="h-3.5 w-3.5" /> Download Android APK
                  </a>
                  <button
                    type="button"
                    onClick={() => setIosModalOpen(true)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-2)] px-3.5 text-[12.5px] font-semibold text-[var(--ink-primary)] hover:border-[var(--ink-primary)]/40 cursor-pointer"
                  >
                    <Smartphone className="h-3.5 w-3.5" /> Get on Apple (iOS)
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-1 gap-2.5">
                {COVERAGE.map((row) => (
                  <button
                    key={`${row.city}-${row.country}`}
                    type="button"
                    onClick={onLaunchApp}
                    className="flex w-full items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3.5 text-left transition-colors hover:border-[var(--border-strong)] cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[#2DD4BF]" />
                      <div className="min-w-0">
                        <div className="text-[14.5px] font-medium text-[var(--ink-primary)]">
                          {row.city}, {row.country}
                        </div>
                        <div className="text-[12px] text-[var(--ink-muted)] truncate">{row.source}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="hidden sm:inline font-mono-data text-[11px] text-[var(--ink-secondary)]">
                        {row.status}
                      </span>
                      <span className="font-mono-data w-10 text-right text-[13.5px] font-semibold text-[#EF4444]">
                        {row.dial}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex items-center gap-2 text-[12px] font-medium text-[var(--ink-secondary)] mb-2.5">
                  <Globe className="h-3.5 w-3.5 text-[#2DD4BF]" />
                  20 supported languages with EN | Regional switch
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {LANGUAGES.map((l) => (
                    <span
                      key={l.code}
                      className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-2.5 py-0.5 text-[11.5px] text-[var(--ink-secondary)]"
                    >
                      {l.short} · {l.native}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works: Tracing Beam */}
        <section id="workflow" className="scroll-mt-24 border-t border-[var(--border-subtle)] py-16 sm:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4 space-y-4">
              <p className="font-mono-data text-[12px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                Workflow
              </p>
              <h2 className="text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] text-[var(--ink-primary)]">
                Grounded boundaries around every alert
              </h2>
              <p className="text-[14px] leading-[1.6] text-[var(--ink-secondary)]">
                Every action checklist stays traceable to official wording, with honest refusals whenever data is missing.
              </p>
              <details className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-[12px] text-[var(--ink-muted)]">
                <summary className="cursor-pointer font-medium text-[var(--ink-secondary)]">System details</summary>
                <div className="mt-2 space-y-1 font-mono-data text-[11px]">
                  <div>Text: gemini-3.5-flash-lite</div>
                  <div>Safety gate: gemini-decision-2</div>
                  <div>Voice: gemini-3.8-flash-tts (20 locales)</div>
                </div>
              </details>
            </div>
            <div className="lg:col-span-8">
              <TracingBeamSteps steps={WORKFLOW} />
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-10 pb-20">
          <BorderBeamContainer>
            <div className="px-6 py-12 text-center sm:px-12 sm:py-16">
              <h2 className="mx-auto max-w-2xl text-[clamp(1.65rem,3vw,2.35rem)] font-semibold leading-[1.15] tracking-[-0.025em] text-[var(--ink-primary)]">
                Open the live dashboard and test it yourself.
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
                Switch between official feeds and labeled drills, talk with Blip, flip dark and light themes with a ripple transition, and explore safe shelter routing.
              </p>
              <div className="mt-8 flex justify-center">
                <ShimmerButton onClick={onLaunchApp}>
                  Open Active Alert
                  <ArrowRight className="h-4 w-4" />
                </ShimmerButton>
              </div>
            </div>
          </BorderBeamContainer>
        </section>

        <footer className="flex flex-col items-start justify-between gap-3 border-t border-[var(--border-subtle)] py-8 text-[12.5px] text-[var(--ink-muted)] sm:flex-row sm:items-center">
          <span>ClearAlert · Grounded multilingual emergency guidance</span>
          <span>NOAA NWS · German Weather Service (DWD) · UN/EC GDACS · USGS · Open-Meteo · Google Maps</span>
        </footer>
      </main>

      <dialog
        ref={iosDialogRef}
        className="clear-dialog"
        onCancel={(e) => {
          e.preventDefault();
          setIosModalOpen(false);
        }}
        onClick={(e) => {
          if (e.target === iosDialogRef.current) setIosModalOpen(false);
        }}
        aria-labelledby="ios-modal-title"
      >
        <div className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="ios-modal-title" className="text-[18px] font-semibold text-[#FAFAFA]">
                ClearAlert for iPhone &amp; iPad
              </h2>
              <p className="text-[12.5px] text-[#A1A1AA] mt-0.5">
                The App Store build is in preparation. Two ways to use ClearAlert on Apple devices today:
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIosModalOpen(false)}
              aria-label="Close Apple iOS dialog"
              className="h-8 w-8 rounded-lg border border-white/[0.10] flex items-center justify-center text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl border border-white/[0.08] bg-[#161618] p-4 space-y-1">
              <div className="text-[13.5px] font-semibold text-[#FAFAFA]">1. Install the Web App via Safari</div>
              <p className="text-[12.5px] leading-relaxed text-[#A1A1AA]">
                Open <strong className="text-[#FAFAFA]">clearalert.umangraval.me</strong> in Safari, tap <strong className="text-[#FAFAFA]">Share</strong>, then tap <strong className="text-[#FAFAFA]">Add to Home Screen</strong> for instant full-screen offline access.
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#161618] p-4 space-y-2">
              <div className="text-[13.5px] font-semibold text-[#FAFAFA]">2. Native AR Escape preview (Expo Go / Xcode)</div>
              <p className="text-[12.5px] leading-relaxed text-[#A1A1AA]">
                Clone the open-source mobile app to run the live camera AR HUD and turn-by-turn voice navigation directly on iOS.
              </p>
              <a
                href="https://github.com/DepresseDeeZ/clearalert-mobile"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/[0.14] bg-[#09090B] px-3.5 text-[12.5px] font-medium text-[#FAFAFA] hover:border-white/[0.28]"
              >
                View iOS / Mobile source
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={() => setIosModalOpen(false)}
              className="h-9 rounded-xl bg-[#FAFAFA] px-4 text-[13px] font-semibold text-[#09090B] hover:bg-white cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
};

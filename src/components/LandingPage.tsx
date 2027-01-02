import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Camera,
  Check,
  Cpu,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Users,
  Volume2,
  WifiOff,
} from 'lucide-react';
import {
  BorderBeamContainer,
  GlareCard,
  GroundedBadge,
  ResizableNavbar,
  ShimmerButton,
  StatusBadge,
  SubtleDotBeams,
  TracingBeamSteps,
} from './ui/PremiumUI';

interface LandingPageProps {
  onLaunchApp: () => void;
  liveTemp?: number;
  liveWind?: number;
  liveRain?: number;
}

const COVERAGE = [
  {
    city: 'Los Angeles',
    country: 'US',
    source: 'NOAA National Weather Service',
    dial: '911',
    status: 'Live CAP feed',
  },
  {
    city: 'New York',
    country: 'US',
    source: 'NOAA National Weather Service',
    dial: '911',
    status: 'Live CAP feed',
  },
  {
    city: 'Paderborn',
    country: 'DE',
    source: 'DWD BrightSky API',
    dial: '112',
    status: 'Live DWD feed',
  },
  {
    city: 'Mumbai',
    country: 'IN',
    source: 'UN/EC GDACS and USGS',
    dial: '112',
    status: 'Global watch',
  },
  {
    city: 'Tokyo',
    country: 'JP',
    source: 'UN/EC GDACS and USGS',
    dial: '119',
    status: 'Global watch',
  },
];

const HOW_IT_WORKS = [
  {
    number: '01',
    title: 'Ingest the official bulletin verbatim',
    detail:
      'ClearAlert pulls structured warnings directly from NOAA NWS, Germany DWD, UN/EC GDACS, and USGS. Original agency text is always preserved and displayed next to any guidance.',
    meta: 'Zero prediction',
  },
  {
    number: '02',
    title: 'Ground guidance to your household',
    detail:
      'Gemini 3.5 Flash Lite maps the alert against who lives at home (age groups, mobility, medications, children, pets) into Do Now, Do Soon, and Prepare steps with source quotes.',
    meta: 'Structured JSON',
  },
  {
    number: '03',
    title: 'Deliver calmly in text and voice',
    detail:
      'Read or listen in English, Hindi, or German via Gemini 3.8 Flash TTS with cached offline playback and a LAN webhook contract formatted for a Raspberry Pi audio relay.',
    meta: 'EN · HI · DE',
  },
  {
    number: '04',
    title: 'Verify, ask, and route without leaving',
    detail:
      'Ask follow-up questions strictly bounded to the warning, analyze a scene photo in alert context, and route to nearby shelters on monochrome street tiles with verified emergency numbers.',
    meta: 'Offline cached',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onLaunchApp,
  liveTemp = 16.4,
  liveWind = 18,
  liveRain = 0.0,
}) => {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#09090B] text-[#FAFAFA]">
      {/* Aceternity UI: Background Beams + Dot Pattern (pure CSS, zero flicker) */}
      <SubtleDotBeams />

      {/* Aceternity UI: Resizable Navbar: Logo + 3 links + primary CTA */}
      <ResizableNavbar
        logo={
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="ClearAlert"
              className="h-7 w-7 rounded-lg object-cover ring-1 ring-white/10"
            />
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#FAFAFA]">
              ClearAlert
            </span>
          </div>
        }
        links={[
          { label: 'Capabilities', href: '#capabilities' },
          { label: 'Coverage', href: '#coverage' },
          { label: 'How it works', href: '#how-it-works' },
        ]}
        cta={
          <button
            onClick={onLaunchApp}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#FAFAFA] px-3.5 text-[12.5px] font-semibold text-[#09090B] transition-colors hover:bg-white cursor-pointer"
          >
            Open App
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        }
      />

      <main className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6">
        {/* Hero Section: Calm Authority + Operational GlareCard Preview */}
        <section className="grid grid-cols-1 items-center gap-10 pt-10 pb-16 sm:pt-14 sm:pb-20 lg:grid-cols-12 lg:gap-12 lg:pt-20 lg:pb-24">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 min-w-0"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#111113] px-3 py-1 font-mono-data text-[11.5px] text-[#A1A1AA]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2DD4BF]" />
              Offline-first · Grounded in official feeds
            </div>

            <h1 className="mt-5 text-[clamp(2.2rem,5vw,3.95rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-[#FAFAFA]">
              Official warnings, calm and personal in every language.
            </h1>

            <p className="mt-5 max-w-[52ch] text-[16px] leading-[1.65] text-[#A1A1AA]">
              Official alerts are dense and generic. ClearAlert transforms live warnings from NWS, DWD, and GDACS into household-specific steps in English, Hindi, and German, with voice playback, offline caching, and verbatim source attribution.
            </p>

            {/* Magic UI: Shimmer Button + Secondary Action */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ShimmerButton onClick={onLaunchApp}>
                Open Active Alert
                <ArrowRight className="h-4 w-4" />
              </ShimmerButton>
              <ShimmerButton
                variant="secondary"
                onClick={() => {
                  document.getElementById('coverage')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                View official sources
              </ShimmerButton>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.08] pt-5 text-[12.5px] text-[#71717A]">
              <span>Never predicts disasters</span>
              <span>Verbatim text always shown</span>
              <span>Verified emergency numbers</span>
            </div>
          </motion.div>

          {/* Aceternity UI: GlareCard / Card Spotlight: Operational Live Alert Preview */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <GlareCard className="p-6 sm:p-7 shadow-2xl shadow-black/50">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
                <div className="flex items-center gap-2.5">
                  <StatusBadge level="emergency" label="WARNING · TEST" />
                  <span className="font-mono-data text-[11.5px] text-[#71717A]">
                    NWS · Los Angeles
                  </span>
                </div>
                <GroundedBadge label="Sample preview" />
              </div>

              <h2 className="mt-5 text-[21px] font-semibold leading-[1.28] tracking-[-0.02em] text-[#FAFAFA]">
                Move medications and documents upstairs before heavy runoff reaches ground floors.
              </h2>

              <p className="mt-2 font-mono-data text-[11.5px] text-[#71717A]">
                Based on NOAA NWS bulletin · Tailored for 3 people, limited mobility, 1 dog
              </p>

              <div className="mt-5 space-y-2">
                <div className="rounded-xl border border-white/[0.08] bg-[#161618] p-3.5">
                  <div className="flex items-center justify-between gap-2 text-[11.5px]">
                    <span className="font-mono-data font-medium text-[#EF4444]">DO NOW</span>
                    <span className="font-mono-data text-[#71717A]">Dadi (Walker)</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2.5 text-[13.5px] font-medium text-[#FAFAFA]">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2DD4BF]/15 text-[#2DD4BF]">
                      <Check className="h-3 w-3" />
                    </span>
                    Move heart medication and ID folder above street level
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#161618]/70 p-3.5">
                  <div className="flex items-center justify-between gap-2 text-[11.5px]">
                    <span className="font-mono-data font-medium text-[#F59E0B]">DO SOON</span>
                    <span className="font-mono-data text-[#71717A]">Whole household</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2.5 text-[13.5px] text-[#E4E4E7]">
                    <span className="font-mono-data flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/[0.14] text-[10px] text-[#71717A]">
                      2
                    </span>
                    Stay out of basements and underground parking garages
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-[#09090B]/60 p-3 text-[12px] leading-relaxed text-[#71717A]">
                  <span className="font-medium text-[#A1A1AA]">Official text: </span>
                  “Avoid underground garages, basements, and submerged roadways. Move vulnerable persons and essential medical supplies to elevated floors.”
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2.5">
                <button
                  onClick={onLaunchApp}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-[#EF4444] text-[13.5px] font-semibold text-white transition-colors hover:bg-[#DC2626] cursor-pointer"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call 911
                </button>
                <button
                  onClick={onLaunchApp}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-white/[0.10] bg-[#161618] text-[13.5px] font-medium text-[#FAFAFA] transition-colors hover:border-white/[0.20] cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5 text-[#A1A1AA]" />
                  Listen (TTS)
                </button>
              </div>
            </GlareCard>
          </motion.div>
        </section>

        {/* Aceternity UI / Magic UI: Asymmetric Bento Grid */}
        <section id="capabilities" className="scroll-mt-24 border-t border-white/[0.08] py-16 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="font-mono-data text-[12px] uppercase tracking-[0.06em] text-[#71717A]">
                System architecture
              </p>
              <h2 className="mt-2.5 text-[clamp(1.65rem,3vw,2.35rem)] font-semibold leading-[1.15] tracking-[-0.025em] text-[#FAFAFA]">
                Clear instructions when every minute counts.
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-white/[0.08] bg-[#111113] px-4 py-2.5 font-mono-data text-[12px] text-[#A1A1AA]">
              <span>Temp <strong className="text-[#FAFAFA]">{liveTemp.toFixed(1)}°C</strong></span>
              <span>Wind <strong className="text-[#FAFAFA]">{Math.round(liveWind)} km/h</strong></span>
              <span>Rain <strong className="text-[#FAFAFA]">{liveRain.toFixed(1)} mm</strong></span>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-6">
            {/* Large Primary Bento: Deep Grounding & Household Engine */}
            <GlareCard className="p-6 md:col-span-4 flex flex-col justify-between min-h-[220px]">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#A1A1AA]">
                    <ShieldCheck className="h-4 w-4 text-[#818CF8]" />
                    Deep grounding &amp; attribution
                  </span>
                  <GroundedBadge label="Gemini 3.5 Flash Lite" />
                </div>
                <h3 className="mt-4 text-[21px] font-semibold tracking-[-0.02em] text-[#FAFAFA]">
                  Every action step traces back to the official alert
                </h3>
                <p className="mt-2 max-w-[58ch] text-[14px] leading-[1.6] text-[#A1A1AA]">
                  Structured JSON outputs pair each recommendation with a one-sentence explanation and verbatim excerpt, grouped into Do Now, Do Soon, and Prepare based on age, mobility, medications, children, and pets.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.08] pt-4 font-mono-data text-[11.5px] text-[#A1A1AA]">
                <span>Safety Gate: <strong className="text-[#2DD4BF]">gemini-decision-2</strong></span>
                <span>Voice: <strong className="text-[#FAFAFA]">gemini-3.8-flash-tts</strong></span>
                <span>Languages: <strong className="text-[#FAFAFA]">EN · HI · DE</strong></span>
              </div>
            </GlareCard>

            {/* Offline + Raspberry Pi Audio Relay */}
            <GlareCard className="p-6 md:col-span-2 flex flex-col justify-between min-h-[220px]">
              <div>
                <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#A1A1AA]">
                  <Cpu className="h-4 w-4 text-[#2DD4BF]" />
                  Offline &amp; hardware relay
                </span>
                <h3 className="mt-4 text-[19px] font-semibold tracking-[-0.015em] text-[#FAFAFA]">
                  Local cache &amp; Raspberry Pi audio
                </h3>
                <p className="mt-2 text-[13.5px] leading-[1.6] text-[#A1A1AA]">
                  Latest alert, plan, and voice audio cache locally on the device. Includes a ready-to-pair LAN JSON payload for Raspberry Pi speaker alerts.
                </p>
              </div>
              <div className="mt-5 inline-flex items-center gap-2 font-mono-data text-[11.5px] text-[#2DD4BF]">
                <WifiOff className="h-3.5 w-3.5" />
                Graceful offline fallback
              </div>
            </GlareCard>

            {/* Ask About This Alert */}
            <GlareCard className="p-6 md:col-span-2">
              <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#A1A1AA]">
                <MessageSquare className="h-4 w-4 text-[#818CF8]" />
                Grounded Q&amp;A
              </span>
              <h3 className="mt-3.5 text-[18px] font-semibold text-[#FAFAFA]">
                Ask about this alert
              </h3>
              <p className="mt-2 text-[13.5px] leading-[1.6] text-[#A1A1AA]">
                Answers strictly from the active official alert in English, Hindi, or German. Speculative questions are refused transparently with response latency shown.
              </p>
            </GlareCard>

            {/* Multimodal Scene Photo Check */}
            <GlareCard className="p-6 md:col-span-2">
              <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#A1A1AA]">
                <Camera className="h-4 w-4 text-[#A1A1AA]" />
                Multimodal Gemini
              </span>
              <h3 className="mt-3.5 text-[18px] font-semibold text-[#FAFAFA]">
                Hazard scene &amp; kit check
              </h3>
              <p className="mt-2 text-[13.5px] leading-[1.6] text-[#A1A1AA]">
                Upload a photo of a flooded street or emergency pantry. Gemini describes visible conditions in alert context with explicit responder disclaimers.
              </p>
            </GlareCard>

            {/* Safe Routing + Family */}
            <GlareCard className="p-6 md:col-span-2">
              <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#A1A1AA]">
                <MapPin className="h-4 w-4 text-[#A1A1AA]" />
                In-app routing &amp; family
              </span>
              <h3 className="mt-3.5 text-[18px] font-semibold text-[#FAFAFA]">
                Safe maps &amp; check-ins
              </h3>
              <p className="mt-2 text-[13.5px] leading-[1.6] text-[#A1A1AA]">
                Google Places finds nearby hospitals and shelters, Google Routes draws turn-by-turn paths, and family members mark status in one tap.
              </p>
            </GlareCard>
          </div>
        </section>

        {/* Coverage Section: Clean shadcn-style scannable cards */}
        <section id="coverage" className="scroll-mt-24 border-t border-white/[0.08] py-16 sm:py-20">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono-data text-[12px] uppercase tracking-[0.06em] text-[#71717A]">
                Verified feeds
              </p>
              <h2 className="mt-2.5 text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] text-[#FAFAFA]">
                Regional alert coverage
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.6] text-[#A1A1AA]">
                Built with live public feeds across the United States, Germany, India, and Japan, with verified local emergency dial numbers.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 lg:col-span-8">
              {COVERAGE.map((row) => (
                <button
                  key={`${row.city}-${row.country}`}
                  onClick={onLaunchApp}
                  className="flex w-full items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#111113] px-5 py-4 text-left transition-colors hover:border-white/[0.16] hover:bg-[#161618] cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#2DD4BF]" />
                    <div className="min-w-0">
                      <div className="text-[14.5px] font-medium text-[#FAFAFA]">
                        {row.city}, {row.country}
                      </div>
                      <div className="text-[12.5px] text-[#71717A] truncate">{row.source}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-5 shrink-0">
                    <span className="hidden sm:inline font-mono-data text-[11.5px] text-[#A1A1AA]">
                      {row.status}
                    </span>
                    <span className="font-mono-data w-11 text-right text-[13.5px] font-semibold text-[#EF4444]">
                      {row.dial}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works: Aceternity UI Tracing Beam */}
        <section id="how-it-works" className="scroll-mt-24 border-t border-white/[0.08] py-16 sm:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono-data text-[12px] uppercase tracking-[0.06em] text-[#71717A]">
                Workflow
              </p>
              <h2 className="mt-2.5 text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] text-[#FAFAFA]">
                How ClearAlert handles every warning
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.6] text-[#A1A1AA]">
                Calm, deterministic boundaries around Gemini so families receive guidance they can verify in seconds.
              </p>
              <div className="mt-6 rounded-xl border border-white/[0.08] bg-[#111113] p-4 text-[13px] leading-[1.55] text-[#A1A1AA]">
                <div className="flex items-center gap-2 font-medium text-[#FAFAFA]">
                  <Users className="h-4 w-4 text-[#2DD4BF]" />
                  Safety commitment
                </div>
                <p className="mt-1.5 text-[12.5px] text-[#71717A]">
                  ClearAlert never replaces official civil defense sirens, emergency services, or agency instructions.
                </p>
              </div>
            </div>

            <div className="lg:col-span-8">
              <TracingBeamSteps steps={HOW_IT_WORKS} />
            </div>
          </div>
        </section>

        {/* Final CTA: Magic UI Border Beam */}
        <section className="py-10 pb-20">
          <BorderBeamContainer>
            <div className="px-6 py-12 text-center sm:px-12 sm:py-16">
              <h2 className="mx-auto max-w-2xl text-[clamp(1.65rem,3vw,2.35rem)] font-semibold leading-[1.15] tracking-[-0.025em] text-[#FAFAFA]">
                See how an official warning becomes a clear household plan.
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-[15px] leading-[1.6] text-[#A1A1AA]">
                Toggle between live NOAA/DWD feeds and labeled test simulations, inspect side-by-side source attribution, ask grounded follow-up questions, and test hazard photo analysis.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <ShimmerButton onClick={onLaunchApp}>
                  Open Active Alert
                  <ArrowRight className="h-4 w-4" />
                </ShimmerButton>
              </div>
            </div>
          </BorderBeamContainer>
        </section>

        <footer className="flex flex-col items-start justify-between gap-3 border-t border-white/[0.08] py-8 text-[12.5px] text-[#71717A] sm:flex-row sm:items-center">
          <span>ClearAlert · Grounded multilingual emergency guidance</span>
          <span>NOAA NWS · DWD BrightSky · UN/EC GDACS · USGS · Open-Meteo · Google Maps</span>
        </footer>
      </main>
    </div>
  );
};

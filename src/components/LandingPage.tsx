import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin, Mic, Phone, ShieldCheck, Volume2, WifiOff } from 'lucide-react';
import { Spotlight, SpotlightCard } from './ui/AceternityPrimitives';
import { BeaconMotionGraphic } from './ui/BeaconMotionGraphic';

interface LandingPageProps {
  onLaunchApp: () => void;
  liveTemp?: number;
  liveWind?: number;
  liveRain?: number;
}

const REGIONS = [
  { city: 'Los Angeles, US', source: 'NOAA National Weather Service', dial: '911' },
  { city: 'New York, US', source: 'NOAA National Weather Service', dial: '911' },
  { city: 'Paderborn, DE', source: 'DWD BrightSky API', dial: '112' },
  { city: 'Mumbai, IN', source: 'UN/EC GDACS and USGS', dial: '112' },
  { city: 'Tokyo, JP', source: 'UN/EC GDACS and USGS', dial: '119' },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onLaunchApp,
  liveTemp = 2.5,
  liveWind = 29,
  liveRain = 10.6,
}) => {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#09090B] text-zinc-100">
      {/* Pure CSS Aceternity Spotlight + Subtle Fading Grid (zero flicker) */}
      <Spotlight />
      <div className="ac-grid-bg pointer-events-none fixed inset-0 z-0" />

      {/* Crisp Dark Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#09090B]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="ClearAlert"
              className="h-7 w-7 rounded-lg object-cover ring-1 ring-white/10"
            />
            <span className="text-[15px] font-semibold tracking-tight text-white">ClearAlert</span>
          </div>

          <nav className="hidden items-center gap-7 text-[13.5px] text-zinc-400 md:flex">
            <a href="#bento" className="transition-colors hover:text-white">Platform</a>
            <a href="#coverage" className="transition-colors hover:text-white">Coverage</a>
            <a href="#safety" className="transition-colors hover:text-white">Safety rule</a>
          </nav>

          <button
            onClick={onLaunchApp}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zinc-100 px-4 text-[13px] font-semibold text-zinc-950 transition-colors hover:bg-white cursor-pointer"
          >
            Open App
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6">
        {/* Aceternity Asymmetric Hero */}
        <section className="grid grid-cols-1 items-center gap-10 pt-10 pb-12 sm:pt-16 sm:pb-16 lg:grid-cols-12 lg:gap-12 lg:pt-24 lg:pb-20">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 min-w-0"
          >
            <h1 className="text-[clamp(2.05rem,5.2vw,4.35rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-white break-words">
              Official disaster alerts, translated for your home.
            </h1>

            <p className="mt-6 max-w-[54ch] text-[17px] leading-[1.6] text-zinc-400">
              ClearAlert reads live warnings from the US National Weather Service, Germany DWD, and UN/EC GDACS, then turns them into calm steps in English, Hindi, and German with in-app street routing and verified local emergency numbers.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <button
                onClick={onLaunchApp}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-[14px] font-semibold text-zinc-950 transition-colors hover:bg-zinc-200 cursor-pointer"
              >
                Launch Command Center
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#coverage"
                className="inline-flex h-11 items-center rounded-lg border border-white/[0.12] bg-zinc-900/60 px-5 text-[14px] font-medium text-zinc-200 transition-colors hover:border-white/[0.22] hover:text-white"
              >
                Global alert feeds
              </a>
            </div>
          </motion.div>

          {/* Interactive Aceternity SpotlightCard Live Alert Preview */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <SpotlightCard className="p-6 shadow-2xl shadow-black/50">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5 text-[12px]">
                <span className="inline-flex items-center gap-2 font-medium text-zinc-300">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  NWS Los Angeles
                </span>
                <span className="font-mono-data text-zinc-500">2.3 s Gemini</span>
              </div>

              <h2 className="mt-5 text-[22px] font-semibold leading-[1.22] tracking-[-0.025em] text-white">
                Severe thunderstorm warning. Shelter indoors away from windows.
              </h2>

              <div className="mt-5 divide-y divide-white/[0.07] border-t border-b border-white/[0.07]">
                {[
                  { n: '1', label: 'Move away from glass doors and skylights' },
                  { n: '2', label: 'Keep phones and backup batteries charged' },
                  { n: '3', label: 'Confirm elderly family members are inside' },
                ].map((step) => (
                  <div key={step.n} className="flex items-baseline gap-3 py-3 text-[13.5px]">
                    <span className="font-mono-data text-[11.5px] text-zinc-500">{step.n}</span>
                    <span className="text-zinc-200">{step.label}</span>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center gap-2.5">
                <button
                  onClick={onLaunchApp}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 text-[13.5px] font-semibold text-white transition-colors hover:bg-red-500 cursor-pointer"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call 911
                </button>
                <button
                  onClick={onLaunchApp}
                  className="inline-flex h-10 flex-1 items-center justify-center rounded-lg border border-white/[0.10] bg-zinc-900 text-[13.5px] font-medium text-zinc-200 transition-colors hover:bg-zinc-800 cursor-pointer"
                >
                  Official text
                </button>
              </div>
            </SpotlightCard>
          </motion.div>
        </section>

        {/* Aceternity Bento Grid — Varied Weights & Real Data */}
        <section id="bento" className="grid grid-cols-1 gap-4 pb-16 md:grid-cols-6">
          <SpotlightCard className="p-6 md:col-span-4 flex flex-col justify-between min-h-[210px]">
            <div className="flex items-start justify-between gap-4">
              <div className="max-w-lg">
                <div className="inline-flex items-center gap-2 text-[12px] font-medium text-zinc-400">
                  <MapPin className="h-4 w-4 text-zinc-300" />
                  In-app navigation
                </div>
                <h3 className="mt-2.5 text-[22px] font-semibold tracking-[-0.02em] text-white">
                  Full-screen Google Routes street guidance
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-zinc-400">
                  Finds nearby hospitals and shelters with Google Places, renders monochrome street tiles with hazard avoidance zones, and guides you turn by turn without leaving ClearAlert.
                </p>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-4 border-t border-white/[0.08] pt-4">
              <div>
                <div className="text-[11.5px] text-zinc-500">Temperature</div>
                <div className="font-mono-data mt-1 text-[20px] font-medium text-white">{liveTemp.toFixed(1)}°C</div>
              </div>
              <div>
                <div className="text-[11.5px] text-zinc-500">Wind</div>
                <div className="font-mono-data mt-1 text-[20px] font-medium text-white">{Math.round(liveWind)} km/h</div>
              </div>
              <div>
                <div className="text-[11.5px] text-zinc-500">Daily rain</div>
                <div className="font-mono-data mt-1 text-[20px] font-medium text-white">{liveRain.toFixed(1)} mm</div>
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-6 md:col-span-2 flex flex-col justify-between min-h-[210px]">
            <div>
              <div className="inline-flex items-center gap-2 text-[12px] font-medium text-zinc-400">
                <Volume2 className="h-4 w-4 text-zinc-300" />
                Live audio
              </div>
              <h3 className="mt-2.5 text-[20px] font-semibold tracking-[-0.02em] text-white">
                Gemini 3.8 Flash TTS
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-zinc-400">
                Speaks calm household directions in English, Hindi, and German with automatic device voice fallback.
              </p>
            </div>
            <div className="mt-6 font-mono-data text-[12px] text-emerald-400">
              EN · HI · DE verified
            </div>
          </SpotlightCard>

          {/* One crisp GPU-safe motion graphic inside Bento */}
          <SpotlightCard className="p-6 md:col-span-2 flex flex-col justify-between gap-4">
            <div>
              <h3 className="text-[18px] font-semibold text-white">Live beacon radar</h3>
              <p className="mt-1 text-[13px] text-zinc-400">
                Continuously polls public feeds and merges simultaneous warnings into one clear plan.
              </p>
            </div>
            <BeaconMotionGraphic activeCity="Global watch" statusLabel="NOAA · DWD · GDACS" />
          </SpotlightCard>

          <SpotlightCard className="p-6 md:col-span-2">
            <div className="inline-flex items-center gap-2 text-[12px] font-medium text-zinc-400">
              <Mic className="h-4 w-4 text-zinc-300" />
              Grounded answers
            </div>
            <h3 className="mt-2.5 text-[18px] font-semibold text-white">Ask about this alert</h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-zinc-400">
              Answers strictly from official alert text. Anything outside the source gets a plain refusal instead of speculation.
            </p>
          </SpotlightCard>

          <SpotlightCard className="p-6 md:col-span-2">
            <div className="inline-flex items-center gap-2 text-[12px] font-medium text-zinc-400">
              <WifiOff className="h-4 w-4 text-zinc-300" />
              Zero-signal backup
            </div>
            <h3 className="mt-2.5 text-[18px] font-semibold text-white">Offline emergency card</h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-zinc-400">
              Caches the latest official warning, steps, household notes, and local emergency numbers right on the device.
            </p>
          </SpotlightCard>
        </section>

        {/* Global Official Coverage Ledger */}
        <section id="coverage" className="border-t border-white/[0.08] py-16">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="text-[28px] font-semibold leading-[1.15] tracking-[-0.03em] text-white">
                Built for the US and live worldwide
              </h2>
              <p className="mt-3 text-[14.5px] leading-relaxed text-zinc-400">
                Select any city inside the app or let mobile GPS auto-detect your country alert feed and local emergency number.
              </p>
            </div>

            <div className="divide-y divide-white/[0.07] border-t border-b border-white/[0.07] lg:col-span-8">
              {REGIONS.map((r) => (
                <button
                  key={r.city}
                  onClick={onLaunchApp}
                  className="flex w-full items-center justify-between gap-4 px-2 py-4 text-left transition-colors hover:bg-zinc-900/60 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    <span className="text-[14.5px] font-medium text-zinc-100">{r.city}</span>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="hidden text-[13px] text-zinc-400 sm:inline">{r.source}</span>
                    <span className="font-mono-data w-10 text-right text-[13px] font-semibold text-red-400">
                      {r.dial}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Final Call to Action */}
        <section
          id="safety"
          className="flex flex-col items-start justify-between gap-6 border-t border-white/[0.08] py-16 md:flex-row md:items-center"
        >
          <div className="max-w-xl">
            <h2 className="text-[26px] font-semibold tracking-[-0.03em] text-white">
              Ready to try the live command center?
            </h2>
            <p className="mt-2 text-[14.5px] text-zinc-400">
              Switch between live US NWS alerts, Germany DWD warnings, flood simulations, safe routing, supplies, and family check-in.
            </p>
          </div>
          <button
            onClick={onLaunchApp}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-white px-5 text-[14px] font-semibold text-zinc-950 transition-colors hover:bg-zinc-200 cursor-pointer"
          >
            Open ClearAlert
            <ArrowRight className="h-4 w-4" />
          </button>
        </section>

        <footer className="flex flex-col items-start justify-between gap-3 border-t border-white/[0.07] py-8 text-[12.5px] text-zinc-500 sm:flex-row sm:items-center">
          <span>ClearAlert</span>
          <span>NOAA NWS · DWD BrightSky · UN/EC GDACS · USGS · Open-Meteo · Google Maps</span>
        </footer>
      </main>
    </div>
  );
};

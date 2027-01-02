import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';

export type TourTabId = 'alert' | 'map' | 'supplies' | 'monitor' | 'guides' | 'family';

interface TourStep {
  key: string;
  tab: TourTabId;
  target: string;
  title: string;
  press: string;
  happens: string;
  see: string;
}

const STEPS: TourStep[] = [
  {
    key: 'lang',
    tab: 'alert',
    target: 'lang-switch',
    title: 'Switch your language anytime',
    press: 'Tap EN, HI, or DE in the top bar.',
    happens: 'ClearAlert translates the screen, action plan, and voice narration into English, Hindi, or German.',
    see: 'Look at the headline, action steps, and voice label right below the header.',
  },
  {
    key: 'profile',
    tab: 'alert',
    target: 'profile-btn',
    title: 'Set your city and household',
    press: 'Tap Edit profile in the top right.',
    happens: 'You pick your city, mobility needs, medical notes, and pets so warnings fit who lives with you.',
    see: 'Household chips and emergency numbers update on the Alert tab immediately.',
  },
  {
    key: 'auth',
    tab: 'alert',
    target: 'auth-btn',
    title: 'Sign in to sync across devices',
    press: 'Tap Sign in in the top right.',
    happens: 'Opens Google Sign-In (Supabase) and email sign-in so your profile, supplies, and room code stay synced. Alerts always work without signing in.',
    see: 'Your display name appears on this button and your Family Room Code stays linked.',
  },
  {
    key: 'feed',
    tab: 'alert',
    target: 'feed-live',
    title: 'Live official alert vs practice simulation',
    press: 'Tap Live Feed to pull real warnings, or Simulation to test flood, tsunami, or heatwave drills.',
    happens: 'Live Feed queries NOAA NWS, Germany DWD, or GDACS and USGS for your area. Simulation loads clearly marked practice drills.',
    see: 'An amber DEMO DATA banner appears whenever you are testing a practice alert.',
  },
  {
    key: 'listen',
    tab: 'alert',
    target: 'listen-btn',
    title: 'Hear calm spoken instructions',
    press: 'Tap Listen.',
    happens: 'Plays cached Gemini voice audio right away. If the voice API is slow or offline, instant device speech starts in under 4.5 seconds.',
    see: 'The button switches to Stop and the audio source label shows right next to the action timer.',
  },
  {
    key: 'steps',
    tab: 'alert',
    target: 'plan-steps',
    title: 'Follow steps beside the official text',
    press: 'Check off each numbered step, or tap Why this recommendation under any step.',
    happens: 'Shows how Gemini linked that step to the exact official agency sentence without inventing instructions.',
    see: 'Progress updates at top right, and the verbatim official bulletin stays visible beside your steps.',
  },
  {
    key: 'ask',
    tab: 'alert',
    target: 'ask-alert',
    title: 'Ask about this alert or check a photo',
    press: 'Type a question in Ask about this alert, or pick a scene photo on the right.',
    happens: 'Gemini answers only from the official wording and refuses guesses. Photo check reports only clearly visible conditions.',
    see: 'Each reply shows a Grounded or Refused badge along with the exact source quote.',
  },
  {
    key: 'dial',
    tab: 'alert',
    target: 'emergency-dial',
    title: 'Call verified local emergency numbers',
    press: 'Tap 911, 112, or any verified number listed here.',
    happens: 'Opens your device dialer directly with the correct emergency line for your selected country.',
    see: 'The red primary row always matches the country shown beneath the official bulletin.',
  },
  {
    key: 'map',
    tab: 'map',
    target: 'map-panel',
    title: 'Check verified shelters and official zones',
    press: 'Open the Safe Map tab (or click Safe Map beside Listen).',
    happens: 'Loads nearby facilities from verified directories and draws a hazard shape only when an official GeoJSON boundary exists.',
    see: 'No fake red circles appear. If no verified shelters exist nearby, the map states that honestly.',
  },
  {
    key: 'supplies',
    tab: 'supplies',
    target: 'supplies-panel',
    title: 'Track 72-hour emergency supplies',
    press: 'Use +, -, Scan pantry photo, or Export CSV.',
    happens: 'Updates your readiness percentage, checks what seems missing from a photo, and exports a spreadsheet copy.',
    see: 'Your readiness bar and item counts save locally and sync to your account.',
  },
  {
    key: 'monitor',
    tab: 'monitor',
    target: 'monitor-panel',
    title: 'Live weather, local news, and live GPS',
    press: 'Tap Use live location or Refresh, and expand What these metrics mean.',
    happens: 'Pulls Open-Meteo forecasts, GloFAS river flow, USGS earthquakes, and regional news strictly for your current city and country.',
    see: 'Local headlines match your region edition and every formula stays explained in plain English.',
  },
  {
    key: 'guides',
    tab: 'guides',
    target: 'guides-union',
    title: 'Combine crisis guides for overlapping events',
    press: 'Tap two or more hazards (for example Earthquake + Tsunami) or pick a preset.',
    happens: 'Merges FEMA, BBK, CDC, WHO, and ICRC steps into one deduplicated checklist with a grounded Q&A box.',
    see: 'The unified plan updates immediately with combined first 5 minutes, kit priorities, and warnings.',
  },
  {
    key: 'family-room',
    tab: 'family',
    target: 'family-room',
    title: 'Sync status with your family room code',
    press: 'Enter a shared code (like CA-4829), tap Join code, then tap Sync room.',
    happens: 'Links phones and laptops to the same family check-in room so everyone sees Safe and Need help updates.',
    see: 'The sync status line confirms when the room last updated from the server.',
  },
  {
    key: 'family-add',
    tab: 'family',
    target: 'family-add',
    title: 'Add a family member or pet',
    press: 'Fill in Name, role, age, and any medicine or mobility note, then tap Add member.',
    happens: 'Adds that person to your check-in list and updates the personalized alert plan for your household.',
    see: 'Their card appears on the left with one-tap Safe and Need help buttons.',
  },
];

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface OnboardingTutorialProps {
  open: boolean;
  onClose: () => void;
  activeTab: TourTabId;
  onSelectTab: (tab: TourTabId) => void;
}

export const OnboardingTutorial: React.FC<OnboardingTutorialProps> = ({
  open,
  onClose,
  activeTab,
  onSelectTab,
}) => {
  const prefersReduced = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [viewport, setViewport] = useState({ w: 1440, h: 900 });

  const step = STEPS[idx];
  const isLast = idx === STEPS.length - 1;
  const pct = ((idx + 1) / STEPS.length) * 100;

  useEffect(() => {
    if (open) {
      setIdx(0);
    } else {
      setRect(null);
    }
  }, [open]);

  const measureTarget = useCallback(
    (shouldScroll = false) => {
      if (!open) return;
      setViewport({ w: window.innerWidth, h: window.innerHeight });
      const el = document.querySelector(`[data-tour="${step.target}"]`) as HTMLElement | null;
      if (!el) {
        setRect(null);
        return;
      }
      if (shouldScroll) {
        el.scrollIntoView({
          behavior: prefersReduced ? 'auto' : 'smooth',
          block: 'center',
          inline: 'nearest',
        });
      }
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) {
        setRect(null);
        return;
      }
      const pad = 6;
      const top = Math.max(4, r.top - pad);
      const left = Math.max(4, r.left - pad);
      const width = Math.min(window.innerWidth - 8 - left, r.width + pad * 2);
      const height = Math.min(window.innerHeight - 8 - top, r.height + pad * 2);
      setRect({ top, left, width: Math.max(24, width), height: Math.max(24, height) });
    },
    [open, prefersReduced, step.target]
  );

  // Switch tab automatically when needed, wait for mount, scroll into view, and measure
  useEffect(() => {
    if (!open) return;
    if (activeTab !== step.tab) {
      onSelectTab(step.tab);
    }
    const t1 = window.setTimeout(() => measureTarget(true), activeTab !== step.tab ? 180 : 60);
    const t2 = window.setTimeout(() => measureTarget(false), activeTab !== step.tab ? 520 : 360);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [open, step.tab, step.target, activeTab, onSelectTab, measureTarget]);

  useEffect(() => {
    if (!open) return;
    const onResizeOrScroll = () => measureTarget(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('resize', onResizeOrScroll);
    window.addEventListener('scroll', onResizeOrScroll, true);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('resize', onResizeOrScroll);
      window.removeEventListener('scroll', onResizeOrScroll, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, measureTarget, onClose]);

  if (!open) return null;

  const isMobile = viewport.w < 640;
  const cardWidth = isMobile ? viewport.w - 24 : 368;
  let cardStyle: React.CSSProperties;

  if (isMobile || !rect) {
    cardStyle = {
      left: isMobile ? 12 : Math.max(16, (viewport.w - cardWidth) / 2),
      right: isMobile ? 12 : undefined,
      bottom: isMobile ? 14 : undefined,
      top: isMobile ? undefined : Math.max(24, (viewport.h - 290) / 2),
      width: isMobile ? undefined : cardWidth,
    };
  } else {
    const spaceBelow = viewport.h - (rect.top + rect.height);
    const placeBelow = spaceBelow >= 310 || rect.top < 310;
    const topPos = placeBelow
      ? Math.min(viewport.h - 320, rect.top + rect.height + 20)
      : Math.max(14, rect.top - 320);
    const leftPos = Math.min(
      Math.max(16, rect.left + rect.width / 2 - cardWidth / 2),
      viewport.w - cardWidth - 16
    );
    cardStyle = { top: Math.max(14, topPos), left: leftPos, width: cardWidth };
  }

  return (
    <div
      className="fixed inset-0 z-50 pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spotlight-tour-title"
    >
      {/* Fallback backdrop when no target is mounted */}
      {!rect && (
        <div
          className="fixed inset-0 bg-black/72"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Gliding Spotlight Cutout Ring */}
      {rect && (
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
          }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { type: 'spring', stiffness: 320, damping: 32, mass: 0.7 }
          }
          className="fixed pointer-events-none rounded-2xl"
          style={{
            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.72), 0 0 0 2px #2DD4BF, 0 0 24px rgba(45, 212, 191, 0.45)',
          }}
        >
          <span
            className="absolute -inset-1 rounded-[18px] border border-[#2DD4BF]/60 animate-ping"
            style={{ animationDuration: '2.2s' }}
          />
        </motion.div>
      )}

      {/* Click outside ring closes tour gracefully */}
      <button
        type="button"
        aria-label="Close guided tour"
        onClick={onClose}
        className="fixed inset-0 bg-transparent cursor-default"
        style={{ zIndex: 1 }}
      />

      {/* Coach-Mark Tooltip Card */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        style={{ ...cardStyle, zIndex: 2 }}
        className="fixed rounded-2xl border border-white/[0.14] bg-[#111113] p-5 shadow-2xl space-y-3.5"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-mono-data text-[11px] uppercase tracking-[0.06em] text-[#2DD4BF]">
              Step {idx + 1} of {STEPS.length}
            </div>
            <h2
              id="spotlight-tour-title"
              className="mt-0.5 text-[16.5px] font-semibold tracking-[-0.02em] text-[#FAFAFA]"
            >
              {step.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Skip guided tour"
            className="h-7 w-7 shrink-0 rounded-lg border border-white/[0.10] flex items-center justify-center text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
          <motion.div
            className="h-full rounded-full bg-[#2DD4BF]"
            animate={{ width: `${pct}%` }}
            transition={{ duration: prefersReduced ? 0 : 0.25 }}
          />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step.key}
            initial={prefersReduced ? false : { opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, x: -8 }}
            transition={{ duration: 0.16 }}
            className="space-y-2 text-[12.5px] leading-[1.5]"
          >
            <div>
              <span className="font-semibold text-[#FAFAFA]">Press this: </span>
              <span className="text-[#D4D4D8]">{step.press}</span>
            </div>
            <div>
              <span className="font-semibold text-[#FAFAFA]">What happens: </span>
              <span className="text-[#A1A1AA]">{step.happens}</span>
            </div>
            <div>
              <span className="font-semibold text-[#FAFAFA]">How to see it: </span>
              <span className="text-[#A1A1AA]">{step.see}</span>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-white/[0.08]">
          <button
            type="button"
            onClick={onClose}
            className="text-[12.5px] font-medium text-[#71717A] hover:text-[#FAFAFA] cursor-pointer"
          >
            Skip tour
          </button>
          <div className="flex items-center gap-1.5">
            {idx > 0 && (
              <button
                type="button"
                onClick={() => setIdx((v) => Math.max(0, v - 1))}
                className="inline-flex h-8.5 items-center gap-1 rounded-lg border border-white/[0.12] bg-[#161618] px-2.5 text-[12.5px] font-medium text-[#FAFAFA] hover:border-white/[0.24] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isLast) onClose();
                else setIdx((v) => Math.min(STEPS.length - 1, v + 1));
              }}
              className="inline-flex h-8.5 items-center gap-1 rounded-lg bg-[#FAFAFA] px-3.5 text-[12.5px] font-semibold text-[#09090B] hover:bg-white cursor-pointer"
            >
              {isLast ? 'Finish' : 'Next'}
              {!isLast && <ArrowRight className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

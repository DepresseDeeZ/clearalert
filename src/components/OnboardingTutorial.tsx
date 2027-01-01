import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity, ArrowLeft, ArrowRight, MapPin, ShieldCheck, Volume2, X } from 'lucide-react';

interface OnboardingTutorialProps {
  open: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    key: 'safety',
    icon: <ShieldCheck className="h-5 w-5 text-[#2DD4BF]" />,
    eyebrow: 'Step 1 of 4 · Safety rule',
    title: 'Live official alerts vs labeled demo mode',
    body: 'ClearAlert pulls real bulletins from NOAA NWS, Germany DWD, UN/EC GDACS, and USGS. Whenever you try a practice scenario, the amber DEMO DATA banner clearly marks it as not an official warning. Original wording always remains visible beside any explanation.',
  },
  {
    key: 'gemini',
    icon: <Volume2 className="h-5 w-5 text-[#818CF8]" />,
    eyebrow: 'Step 2 of 4 · Grounded Gemini & voice',
    title: 'Household plans and spoken guidance (EN / HI / DE)',
    body: 'Set your household profile once (mobility, medical notes, children, pets). Gemini 3.5 Flash Lite structures Do Now, Do Soon, and Prepare steps with What not to do and Missing info. Tap Listen to hear calm Gemini 3.8 Flash-Lite TTS narration in English, Hindi, or German.',
  },
  {
    key: 'maps',
    icon: <MapPin className="h-5 w-5 text-[#F59E0B]" />,
    eyebrow: 'Step 3 of 4 · Honest maps & family sync',
    title: 'Verified nearby facilities and shared family check-ins',
    body: 'Safe Map never draws artificial hazard circles and never shows shelters from another city if live lookup fails. Use your Family Room Code on the Family tab to sync "Safe" and "Need help" statuses across devices.',
  },
  {
    key: 'metrics',
    icon: <Activity className="h-5 w-5 text-[#2DD4BF]" />,
    eyebrow: 'Step 4 of 4 · Understanding telemetry',
    title: 'Sensors summarize current conditions without predicting disasters',
    body: 'Open Weather & News to see Open-Meteo temperature, gusts, river discharge ratios, 7-day forecasts, and USGS earthquakes. Expand "What these metrics mean" anytime for plain-language explanations.',
  },
];

export const OnboardingTutorial: React.FC<OnboardingTutorialProps> = ({ open, onClose }) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [idx, setIdx] = useState(0);
  const [dir, setDir] = useState(1);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setIdx(0);
      setDir(1);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const step = STEPS[idx];
  const isLast = idx === STEPS.length - 1;
  const pct = ((idx + 1) / STEPS.length) * 100;

  return (
    <dialog
      ref={dialogRef}
      className="clear-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="tutorial-title"
    >
      <div className="p-6 space-y-5 overflow-hidden">
        <div className="flex items-start justify-between gap-3">
          <div className="inline-flex items-center gap-2 font-mono-data text-[11.5px] text-[#A1A1AA]">
            {step.icon}
            <span>{step.eyebrow}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Skip tutorial"
            className="h-8 w-8 rounded-lg border border-white/[0.10] flex items-center justify-center text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Animated progress bar */}
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
          <motion.div
            className="h-full rounded-full bg-[#2DD4BF]"
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step.key}
            initial={{ opacity: 0, x: dir * 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -18 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-2.5 min-h-[120px]"
          >
            <h2 id="tutorial-title" className="text-[20px] font-semibold tracking-[-0.02em] text-[#FAFAFA]">
              {step.title}
            </h2>
            <p className="text-[14px] leading-[1.65] text-[#A1A1AA]">{step.body}</p>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/[0.08]">
          <button
            type="button"
            onClick={onClose}
            className="text-[13px] font-medium text-[#71717A] hover:text-[#FAFAFA] cursor-pointer"
          >
            Skip tour
          </button>
          <div className="flex items-center gap-2">
            {idx > 0 && (
              <button
                type="button"
                onClick={() => {
                  setDir(-1);
                  setIdx((v) => v - 1);
                }}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-white/[0.12] bg-[#161618] px-3 text-[13px] font-medium text-[#FAFAFA] hover:border-white/[0.22] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isLast) onClose();
                else {
                  setDir(1);
                  setIdx((v) => v + 1);
                }
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#FAFAFA] px-4 text-[13px] font-semibold text-[#09090B] hover:bg-white cursor-pointer"
            >
              {isLast ? 'Start using ClearAlert' : 'Next'}
              {!isLast && <ArrowRight className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
};

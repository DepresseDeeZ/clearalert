import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ExternalLink,
  MapPin,
  Phone,
  RefreshCw,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import {
  CityPreset,
  ClearAlertPlan,
  HazardScenarioId,
  Language,
  OfficialAlert,
} from '../lib/types';
import { LANGUAGE_OPTIONS, UI_COPY } from '../lib/i18n';
import { SpotlightCard } from './ui/AceternityPrimitives';

interface AlertCommandViewProps {
  alert: OfficialAlert;
  plan: ClearAlertPlan;
  city: CityPreset;
  language: Language;
  scenario: HazardScenarioId;
  onScenarioChange: (id: HazardScenarioId) => void;
  onRefreshGemini: () => void;
  loadingPlan: boolean;
  checkedSteps: Record<string, boolean>;
  onToggleStep: (stepId: string) => void;
  onResetSteps: () => void;
  onOpenMap: () => void;
  geminiConfigured: boolean;
}

const SCENARIO_ITEMS: { id: HazardScenarioId; label: string; dot: string }[] = [
  { id: 'flood', label: 'Flood warning', dot: 'bg-red-500' },
  { id: 'tsunami', label: 'Tsunami advisory', dot: 'bg-red-600' },
  { id: 'heatwave', label: 'Heatwave watch', dot: 'bg-amber-400' },
  { id: 'clear', label: 'All clear', dot: 'bg-emerald-400' },
];

export const AlertCommandView: React.FC<AlertCommandViewProps> = ({
  alert,
  plan,
  city,
  language,
  scenario,
  onScenarioChange,
  onRefreshGemini,
  loadingPlan,
  checkedSteps,
  onToggleStep,
  onResetSteps,
  onOpenMap,
  geminiConfigured,
}) => {
  const copy = UI_COPY[language];
  const [secondsLeft, setSecondsLeft] = useState(alert.countdownMinutes * 60);
  const [speaking, setSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ttsCacheRef = useRef<Map<string, string>>(new Map());
  const cacheKey = `${language}:${plan.spokenScript}`;

  // Pre-fetch Gemini TTS WAV in the background so tapping Listen plays instantly
  useEffect(() => {
    if (!plan.spokenScript || ttsCacheRef.current.has(cacheKey)) return;
    let cancelled = false;
    fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: plan.spokenScript, language }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.mode === 'live-tts' && data?.audioBase64) {
          ttsCacheRef.current.set(
            cacheKey,
            `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`
          );
        }
      })
      .catch(() => {
        // Silent background pre-fetch failure falls back on click
      });
    return () => {
      cancelled = true;
    };
  }, [cacheKey, language, plan.spokenScript]);

  useEffect(() => {
    setSecondsLeft(alert.countdownMinutes * 60);
  }, [alert.id, alert.countdownMinutes, city.id]);

  useEffect(() => {
    if (alert.countdownMinutes <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [alert.countdownMinutes]);

  const stopSpeech = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  useEffect(() => () => stopSpeech(), []);

  const formattedTime = useMemo(() => {
    const hrs = Math.floor(secondsLeft / 3600);
    const mins = Math.floor((secondsLeft % 3600) / 60);
    const secs = secondsLeft % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [secondsLeft]);

  const completedCount = plan.steps.filter((s) => checkedSteps[s.id]).length;
  const isUrgent = alert.severity === 'warning';
  const isWatch = alert.severity === 'watch';
  const statusTone = isUrgent ? 'text-red-400' : isWatch ? 'text-amber-400' : 'text-emerald-400';
  const dotTone = isUrgent ? 'bg-red-500' : isWatch ? 'bg-amber-400' : 'bg-emerald-400';

  const handleToggleSpeech = async () => {
    if (speaking) {
      stopSpeech();
      return;
    }
    setSpeaking(true);
    const cachedSrc = ttsCacheRef.current.get(cacheKey);
    if (cachedSrc) {
      try {
        const audio = new Audio(cachedSrc);
        audioRef.current = audio;
        audio.onended = () => setSpeaking(false);
        audio.onerror = () => setSpeaking(false);
        await audio.play();
        return;
      } catch {
        // fallback below
      }
    }
    try {
      const resp = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: plan.spokenScript, language }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.mode === 'live-tts' && data.audioBase64) {
          const src = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
          ttsCacheRef.current.set(cacheKey, src);
          const audio = new Audio(src);
          audioRef.current = audio;
          audio.onended = () => setSpeaking(false);
          audio.onerror = () => setSpeaking(false);
          await audio.play();
          return;
        }
      }
    } catch {
      // fall through to browser speech
    }
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(plan.spokenScript);
      const langMeta = LANGUAGE_OPTIONS.find((l) => l.code === language);
      utterance.lang = langMeta?.bcp47 || 'en-US';
      utterance.rate = 0.96;
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setSpeaking(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Quiet Simulation Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] text-zinc-500 mr-1">Simulation:</span>
          {SCENARIO_ITEMS.map((item) => {
            const active = scenario === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  stopSpeech();
                  onScenarioChange(item.id);
                }}
                className={`inline-flex h-8 items-center gap-2 rounded-lg border px-3 text-[12.5px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-white/25 bg-zinc-100 text-zinc-950'
                    : 'border-white/[0.08] bg-[#111113] text-zinc-400 hover:border-white/[0.16] hover:text-zinc-100'
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} />
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          onClick={onRefreshGemini}
          disabled={loadingPlan}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#111113] px-3 text-[12.5px] font-medium text-zinc-300 transition-colors hover:border-white/[0.20] hover:text-white cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loadingPlan ? 'animate-spin' : ''}`} />
          Re-translate
        </button>
      </div>

      {/* Primary Hero Alert Surface */}
      <SpotlightCard className="p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="space-y-4 max-w-2xl">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-zinc-400">
              <span className={`inline-flex items-center gap-2 font-medium ${statusTone}`}>
                <span className={`h-2 w-2 rounded-full ${dotTone}`} />
                {alert.isTest ? 'Test simulation' : 'Official warning'}
              </span>
              <span className="text-zinc-500">{alert.source}</span>
              <span className="font-mono-data text-zinc-500">
                {plan.mode === 'live-gemini'
                  ? `Live · ${plan.model}`
                  : geminiConfigured
                  ? 'Gemini ready'
                  : 'Built-in plan'}
              </span>
            </div>

            <h1 className="text-[clamp(1.6rem,3vw,2.35rem)] font-semibold leading-[1.15] tracking-[-0.03em] text-white">
              {plan.headline}
            </h1>
            {loadingPlan && (
              <p className="font-mono-data text-[11.5px] text-zinc-500">
                Updating plan with Gemini...
              </p>
            )}

            <p className="text-[14.5px] leading-relaxed text-zinc-400">
              {plan.plainSummary}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                onClick={handleToggleSpeech}
                className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-[13.5px] font-semibold transition-colors cursor-pointer ${
                  speaking
                    ? 'bg-red-600 text-white hover:bg-red-500'
                    : 'bg-zinc-100 text-zinc-950 hover:bg-white'
                }`}
              >
                {speaking ? <Square className="h-3.5 w-3.5 fill-current" /> : <Volume2 className="h-4 w-4" />}
                <span>{speaking ? copy.stopVoice || 'Stop' : copy.listenLabel || 'Listen aloud'}</span>
              </button>

              <button
                onClick={onOpenMap}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/[0.12] bg-zinc-900 px-4 text-[13.5px] font-medium text-zinc-100 transition-colors hover:border-white/[0.24] hover:bg-zinc-800 cursor-pointer"
              >
                <MapPin className="h-4 w-4 text-zinc-400" />
                {copy.tabs.map}
              </button>
            </div>
          </div>

          {/* Minimal Action Window Readout */}
          {alert.countdownMinutes > 0 && (
            <div className="shrink-0 border-t border-white/[0.08] pt-5 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
              <div className="text-[12px] text-zinc-500">Action window</div>
              <div className={`font-mono-data mt-1.5 text-[42px] font-semibold leading-none tracking-[-0.03em] ${statusTone}`}>
                {formattedTime}
              </div>
              <div className="mt-2 font-mono-data text-[12px] text-zinc-500">
                {completedCount}/{plan.steps.length} steps complete
              </div>
            </div>
          )}
        </div>
      </SpotlightCard>

      {/* Main Split: Action Plan (left) + Verbatim Official Text & Numbers (right) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <SpotlightCard className="p-6 lg:col-span-7">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-white">Action steps for your household</h2>
            {completedCount > 0 && (
              <button
                onClick={onResetSteps}
                className="inline-flex items-center gap-1 text-[12px] text-zinc-500 hover:text-zinc-200 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>

          <div className="mt-3 divide-y divide-white/[0.07] border-t border-b border-white/[0.07]">
            {plan.steps.map((step, idx) => {
              const done = Boolean(checkedSteps[step.id]);
              return (
                <button
                  key={step.id}
                  onClick={() => onToggleStep(step.id)}
                  className="flex w-full items-start gap-4 py-4 text-left transition-colors hover:bg-zinc-900/50 px-2 -mx-2 rounded-lg cursor-pointer"
                >
                  <div
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11.5px] font-mono-data transition-colors ${
                      done
                        ? 'border-emerald-500 bg-emerald-500 text-zinc-950'
                        : 'border-white/20 text-zinc-400'
                    }`}
                  >
                    {done ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : idx + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span
                        className={`text-[14.5px] font-medium ${
                          done ? 'text-zinc-500 line-through' : 'text-zinc-100'
                        }`}
                      >
                        {step.title}
                      </span>
                      <span className="font-mono-data text-[11px] text-zinc-500">
                        {step.priority} · {step.forWho}
                      </span>
                    </div>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-zinc-400">
                      {step.detail}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </SpotlightCard>

        <div className="space-y-4 lg:col-span-5">
          <SpotlightCard className="p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[14.5px] font-semibold text-white">Official alert text (verbatim)</h3>
              <a
                href={alert.officialUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[12px] text-zinc-400 hover:text-white"
              >
                Source <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <p className="rounded-xl border border-white/[0.07] bg-[#09090B] p-4 text-[13px] leading-relaxed text-zinc-300">
              {alert.officialText}
            </p>
            <div className="flex items-center justify-between font-mono-data text-[11.5px] text-zinc-500">
              <span>{city.name}, {city.countryCode}</span>
              <span>{new Date(alert.issuedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-6">
            <h3 className="mb-3 text-[14.5px] font-semibold text-white">Verified emergency numbers</h3>
            <div className="divide-y divide-white/[0.07] border-t border-b border-white/[0.07]">
              {city.emergencyNumbers.map((num) => (
                <a
                  key={num.number}
                  href={`tel:${num.number}`}
                  className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-zinc-900/50 px-2 -mx-2 rounded-lg"
                >
                  <div>
                    <div className="text-[13.5px] font-medium text-zinc-100">{num.label}</div>
                    <div className="text-[12px] text-zinc-500">{num.note}</div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-mono-data text-[15px] font-semibold text-red-400">
                    <Phone className="h-3.5 w-3.5" />
                    {num.number}
                  </span>
                </a>
              ))}
            </div>
          </SpotlightCard>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Cpu,
  ExternalLink,
  HardDriveDownload,
  HelpCircle,
  MapPin,
  MessageSquare,
  Phone,
  RefreshCw,
  RotateCcw,
  Send,
  Square,
  Volume2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  AskAlertMessage,
  CityPreset,
  ClearAlertPlan,
  GeminiEvidenceEntry,
  HazardPhotoResult,
  HazardScenarioId,
  HouseholdProfile,
  Language,
  OfficialAlert,
  PiRelayStatus,
} from '../lib/types';
import { apiUrl } from '../lib/apiBase';
import { LANGUAGE_OPTIONS, UI_COPY } from '../lib/i18n';
import {
  GlareCard,
  GroundedBadge,
  PendingVerificationBadge,
  RefusedBadge,
  StatusBadge,
} from './ui/PremiumUI';

interface AlertCommandViewProps {
  alert: OfficialAlert;
  plan: ClearAlertPlan;
  city: CityPreset;
  profile: HouseholdProfile;
  language: Language;
  feedMode: 'live' | 'simulation';
  onFeedModeChange: (mode: 'live' | 'simulation') => void;
  liveAlertStatus: string;
  loadingLiveAlert: boolean;
  onRefreshLiveAlert: () => void;
  scenario: HazardScenarioId;
  onScenarioChange: (id: HazardScenarioId) => void;
  onRefreshGemini: () => void;
  loadingPlan: boolean;
  checkedSteps: Record<string, boolean>;
  onToggleStep: (stepId: string) => void;
  onResetSteps: () => void;
  onOpenMap: () => void;
  geminiConfigured: boolean;
  geminiError?: string | null;
  geminiEvidence?: GeminiEvidenceEntry[];
  onRecordEvidence?: (entry: Omit<GeminiEvidenceEntry, 'id' | 'timestamp'>) => void;
  isOnline: boolean;
  lastCachedAt: string | null;
}

const SCENARIO_ITEMS: { id: HazardScenarioId; label: string; dot: string }[] = [
  { id: 'flood', label: 'Flood', dot: 'bg-[#EF4444]' },
  { id: 'tsunami', label: 'Tsunami', dot: 'bg-[#EF4444]' },
  { id: 'heatwave', label: 'Heatwave', dot: 'bg-[#F59E0B]' },
  { id: 'clear', label: 'All clear', dot: 'bg-[#2DD4BF]' },
];

const PRIORITY_GROUPS: {
  id: 'now' | 'soon' | 'prepare';
  label: string;
  tone: string;
}[] = [
  { id: 'now', label: 'Do Now', tone: 'text-[#EF4444]' },
  { id: 'soon', label: 'Do Soon', tone: 'text-[#F59E0B]' },
  { id: 'prepare', label: 'Prepare', tone: 'text-[#2DD4BF]' },
];

export const AlertCommandView: React.FC<AlertCommandViewProps> = ({
  alert,
  plan,
  city,
  profile,
  language,
  feedMode,
  onFeedModeChange,
  liveAlertStatus,
  loadingLiveAlert,
  onRefreshLiveAlert,
  scenario,
  onScenarioChange,
  onRefreshGemini,
  loadingPlan,
  checkedSteps,
  onToggleStep,
  onResetSteps,
  onOpenMap,
  geminiConfigured,
  geminiError = null,
  geminiEvidence = [],
  onRecordEvidence,
  isOnline,
  lastCachedAt,
}) => {
  const copy = UI_COPY[language];
  const [secondsLeft, setSecondsLeft] = useState(alert.countdownMinutes * 60);
  const [speaking, setSpeaking] = useState(false);
  const [ttsCached, setTtsCached] = useState(false);
  const [ttsLoading, setTtsLoading] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [ttsSourceLabel, setTtsSourceLabel] = useState<string>('Gemini 3.8 native voice (on tap)');
  const [expandedWhy, setExpandedWhy] = useState<Record<string, boolean>>({});
  const [showEvidence, setShowEvidence] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ttsCacheRef = useRef<Map<string, { src: string; label: string; model: string }>>(new Map());
  const cacheKey = `${language}:${plan.spokenScript}`;

  // Grounded Q&A state
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [askHistory, setAskHistory] = useState<AskAlertMessage[]>([]);

  // Multimodal Hazard Photo state
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoResult, setPhotoResult] = useState<HazardPhotoResult | null>(null);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  // Raspberry Pi Relay preview state
  const [piRelay, setPiRelay] = useState<PiRelayStatus | null>(null);
  const [showPiPayload, setShowPiPayload] = useState(false);

  // Update cached badge state without auto-calling /api/tts on mount (preserves daily TTS quota)
  useEffect(() => {
    const existing = ttsCacheRef.current.get(cacheKey);
    setTtsCached(Boolean(existing));
    if (existing) {
      setTtsSourceLabel(existing.label);
    } else {
      const nativeHint =
        language === 'de' ? 'de-de-advisor-3' : language === 'hi' ? 'hi-in-advisor-1' : 'Kore';
      setTtsSourceLabel(`Gemini 3.8 (${nativeHint}) on tap`);
    }
    setTtsError(null);
  }, [cacheKey, language]);

  // Fetch honest Raspberry Pi local relay preview contract
  useEffect(() => {
    fetch(
      apiUrl(`/api/pi-relay-status?city=${encodeURIComponent(city.name)}&lang=${language}&severity=${alert.severity}`)
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setPiRelay(d);
      })
      .catch(() => {});
  }, [city.name, language, alert.severity]);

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
  const statusLevel: 'safe' | 'warning' | 'emergency' =
    alert.severity === 'warning'
      ? 'emergency'
      : alert.severity === 'watch' || alert.severity === 'advisory'
      ? 'warning'
      : 'safe';

  const statusColorClass =
    statusLevel === 'emergency'
      ? 'text-[#EF4444]'
      : statusLevel === 'warning'
      ? 'text-[#F59E0B]'
      : 'text-[#2DD4BF]';

  const statusBorderClass =
    statusLevel === 'emergency'
      ? 'border-l-2 border-l-[#EF4444]'
      : statusLevel === 'warning'
      ? 'border-l-2 border-l-[#F59E0B]'
      : 'border-l-2 border-l-[#2DD4BF]';

  const attributionText =
    plan.sourceAttribution ||
    `Based on ${alert.source} issued at ${new Date(alert.issuedAt).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })}`;

  const pickNativeBrowserVoice = (lang: Language): SpeechSynthesisVoice | null => {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    const matches = voices.filter((v) => v.lang.toLowerCase().startsWith(lang));
    if (matches.length === 0) return null;
    const preferred = matches.find((v) =>
      lang === 'de'
        ? /google deutsch|hedda|katja|anna|stefan/i.test(v.name)
        : lang === 'hi'
        ? /google .*hindi|हिन्दी|hemant|kalpana|swara/i.test(v.name)
        : /google|aria|samantha|natural/i.test(v.name)
    );
    return preferred || matches[0];
  };

  const handleToggleSpeech = async () => {
    if (speaking) {
      stopSpeech();
      return;
    }
    setTtsError(null);
    setSpeaking(true);
    const cached = ttsCacheRef.current.get(cacheKey);
    if (cached) {
      try {
        const audio = new Audio(cached.src);
        audioRef.current = audio;
        audio.onended = () => setSpeaking(false);
        audio.onerror = () => setSpeaking(false);
        await audio.play();
        onRecordEvidence?.({
          capability: 'tts',
          trigger: 'Listen button',
          model: cached.model,
          status: 'success',
          latencyMs: 0,
          cached: true,
        });
        return;
      } catch {
        // fallback below
      }
    }
    setTtsLoading(true);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 16000);
    let rateLimited = false;
    try {
      const resp = await fetch(apiUrl('/api/tts'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: plan.spokenScript, language }),
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      const data = await resp.json();
      setTtsLoading(false);
      if (resp.ok && data.mode === 'live-tts' && data.audioBase64) {
        const src = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
        const modelLabel = data.model || 'gemini-3.8-flash-tts';
        const voiceLabel = data.voice || 'Kore';
        const label = data.cached
          ? `${modelLabel} · ${voiceLabel} (cached)`
          : `${modelLabel} · ${voiceLabel}`;
        ttsCacheRef.current.set(cacheKey, { src, label, model: modelLabel });
        setTtsCached(true);
        setTtsSourceLabel(label);
        onRecordEvidence?.({
          capability: 'tts',
          trigger: 'Listen button',
          model: modelLabel,
          status: 'success',
          latencyMs: Number(data.latencyMs || 0),
          cached: Boolean(data.cached),
          requestId: data.requestId,
        });
        const audio = new Audio(src);
        audioRef.current = audio;
        audio.onended = () => setSpeaking(false);
        audio.onerror = () => setSpeaking(false);
        await audio.play();
        return;
      }
      rateLimited = Boolean(data?.rateLimited);
      setTtsSourceLabel(rateLimited ? 'Gemini TTS quota reached' : 'Gemini TTS unavailable');
      onRecordEvidence?.({
        capability: 'tts',
        trigger: 'Listen button',
        model: 'gemini-3.8-flash-tts',
        status: 'unavailable',
        latencyMs: 0,
        cached: false,
        requestId: data.requestId,
      });
    } catch {
      window.clearTimeout(timer);
      setTtsLoading(false);
      setTtsSourceLabel('Gemini TTS timed out');
    }

    const nativeVoice = pickNativeBrowserVoice(language);
    if ('speechSynthesis' in window && (language === 'en' || nativeVoice)) {
      const utterance = new SpeechSynthesisUtterance(plan.spokenScript);
      const langMeta = LANGUAGE_OPTIONS.find((l) => l.code === language);
      utterance.lang = nativeVoice?.lang || langMeta?.bcp47 || 'en-US';
      if (nativeVoice) utterance.voice = nativeVoice;
      utterance.rate = 0.95;
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      setTtsError(
        rateLimited
          ? `Gemini TTS daily quota reached. Using native device voice (${nativeVoice?.name || utterance.lang}).`
          : `Gemini audio unavailable right now. Using native device voice (${nativeVoice?.name || utterance.lang}).`
      );
      setTtsSourceLabel(`Device voice (${utterance.lang})`);
      window.speechSynthesis.speak(utterance);
      return;
    }

    const langName = language === 'de' ? 'German' : 'Hindi';
    setTtsError(
      rateLimited
        ? `Gemini TTS daily quota reached and this device has no native ${langName} browser voice installed. Read the steps above or retry later.`
        : `Gemini TTS is unavailable and this device has no native ${langName} browser voice installed. Read the steps above or retry later.`
    );
    setSpeaking(false);
  };

  const handleAsk = async (presetQuestion?: string) => {
    const q = (presetQuestion ?? question).trim();
    if (!q || asking) return;
    setAsking(true);
    setQuestion('');
    try {
      const resp = await fetch(apiUrl('/api/ask-alert'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          officialText: alert.officialText,
          title: alert.title,
          source: alert.source,
          household: {
            mobilityLevel: profile.mobilityLevel,
            livingAlone: profile.livingAlone,
            medicalConditions: profile.medicalConditions,
            hasPets: profile.hasPets,
            members: profile.members.map((m) => ({
              name: m.name,
              role: m.role,
              age: m.age,
              note: m.note,
            })),
          },
          language,
        }),
      });
      const data = await resp.json();
      setAskHistory((prev) => [
        {
          id: `q-${Date.now()}`,
          question: q,
          answer: data.answer || data.error || 'No answer returned.',
          grounded: Boolean(data.grounded),
          refused: Boolean(data.refused || !data.grounded),
          quote: data.quote,
          reason: data.reason,
          latencyMs: data.latencyMs,
          model: data.model,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      onRecordEvidence?.({
        capability: 'ask-alert',
        trigger: 'Ask Q&A',
        model: data.model || 'gemini-3.5-flash-lite',
        status: !resp.ok ? 'error' : data.refused || !data.grounded ? 'refused' : 'success',
        latencyMs: Number(data.latencyMs || 0),
        cached: false,
        requestId: data.requestId,
      });
    } catch {
      setAskHistory((prev) => [
        {
          id: `q-${Date.now()}`,
          question: q,
          answer: 'Could not reach the backend server right now. Check connection and try again.',
          grounded: false,
          refused: true,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    } finally {
      setAsking(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    setPhotoResult(null);
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      setPhotoPreview(dataUrl);
      setPhotoLoading(true);
      try {
        const resp = await fetch(apiUrl('/api/analyze-hazard-photo'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: dataUrl,
            mimeType: file.type || 'image/jpeg',
            officialText: alert.officialText,
            title: alert.title,
            source: alert.source,
            language,
          }),
        });
        const data = await resp.json();
        if (!resp.ok || !data.result) {
          setPhotoError(data.error || 'Could not analyze scene photo.');
          onRecordEvidence?.({
            capability: 'analyze-hazard-photo',
            trigger: 'Hazard photo upload',
            model: data.model || 'gemini-3.5-flash-lite',
            status: resp.status === 503 ? 'unavailable' : 'error',
            latencyMs: Number(data.latencyMs || 0),
            cached: false,
            requestId: data.requestId,
          });
        } else {
          setPhotoResult({
            ...data.result,
            latencyMs: data.latencyMs,
            model: data.model,
            grounded: Boolean(data.grounded),
          });
          onRecordEvidence?.({
            capability: 'analyze-hazard-photo',
            trigger: 'Hazard photo upload',
            model: data.model || 'gemini-3.5-flash-lite',
            status: 'success',
            latencyMs: Number(data.latencyMs || 0),
            cached: false,
            requestId: data.requestId,
          });
        }
      } catch {
        setPhotoError('Backend unavailable. Ensure server is running on port 3001.');
      } finally {
        setPhotoLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const starterQuestions = [
    'What should we move or avoid first?',
    'How does this affect elderly family?',
    'How deep will water be on Main Street tomorrow?',
  ];

  const householdChips = [
    `${profile.members.length} members`,
    profile.mobilityLevel ? `Mobility: ${profile.mobilityLevel}` : null,
    profile.livingAlone ? 'Living alone' : null,
    profile.hasPets ? 'Pets' : null,
    profile.medicalConditions ? 'Medical notes set' : null,
  ].filter(Boolean) as string[];

  return (
    <div className="space-y-6">
      {/* Unmistakable DEMO DATA banner when simulating */}
      {alert.isTest && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-4 py-2.5 text-center font-mono-data text-[12px] font-semibold tracking-[0.04em] text-[#F59E0B]"
        >
          DEMO DATA: NOT AN OFFICIAL EMERGENCY WARNING
        </div>
      )}

      {/* Honest Gemini error banner with Retry */}
      {geminiError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-4 py-3 text-[13px] text-[#FCA5A5]"
        >
          <span>{geminiError} Showing local fallback guidance below instead of live Gemini output.</span>
          <button
            type="button"
            onClick={onRefreshGemini}
            className="rounded-lg border border-[#EF4444]/40 bg-[#161618] px-3 py-1.5 text-[12px] font-medium text-[#FAFAFA] hover:bg-[#1C1C1F] cursor-pointer"
          >
            Retry Gemini
          </button>
        </div>
      )}

      {/* Judge Demo Mode Bar: Live Official Feed vs Test Simulation */}
      <div
        data-tour="feed-live"
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#111113] p-2.5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-white/[0.08] bg-[#09090B] p-0.5">
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                onFeedModeChange('live');
              }}
              className={`rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                feedMode === 'live'
                  ? 'bg-[#2DD4BF]/15 text-[#2DD4BF]'
                  : 'text-[#71717A] hover:text-[#FAFAFA]'
              }`}
            >
              Live Feed
            </button>
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                onFeedModeChange('simulation');
              }}
              className={`rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                feedMode === 'simulation'
                  ? 'bg-[#F59E0B]/15 text-[#F59E0B]'
                  : 'text-[#71717A] hover:text-[#FAFAFA]'
              }`}
            >
              Simulation
            </button>
          </div>

          {feedMode === 'simulation' ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {SCENARIO_ITEMS.map((item) => {
                const active = scenario === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      stopSpeech();
                      onScenarioChange(item.id);
                    }}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-white/25 bg-[#FAFAFA] text-[#09090B]'
                        : 'border-white/[0.08] bg-[#161618] text-[#A1A1AA] hover:text-[#FAFAFA]'
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <span className="font-mono-data text-[12px] text-[#A1A1AA] px-1">
              {loadingLiveAlert ? 'Polling official agency...' : liveAlertStatus}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {feedMode === 'live' && (
            <button
              type="button"
              onClick={onRefreshLiveAlert}
              disabled={loadingLiveAlert}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#161618] px-3 text-[12px] font-medium text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingLiveAlert ? 'animate-spin' : ''}`} />
              Poll Feed
            </button>
          )}
          <button
            type="button"
            onClick={onRefreshGemini}
            disabled={loadingPlan}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#818CF8]/25 bg-[#818CF8]/10 px-3 text-[12px] font-medium text-[#C7D2FE] hover:bg-[#818CF8]/15 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingPlan ? 'animate-spin' : ''}`} />
            {copy.refreshGemini}
          </button>
        </div>
      </div>

      {/* Primary Status Header (SAFE / WARNING / EMERGENCY) */}
      <motion.div
        key={`${alert.id}-${statusLevel}`}
        initial={{ opacity: 0.85, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      >
        <GlareCard className={`p-6 sm:p-8 ${statusBorderClass}`}>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div className="space-y-4 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  level={statusLevel}
                  label={
                    alert.isTest
                      ? `${statusLevel.toUpperCase()} · ${copy.testBadge}`
                      : `${statusLevel.toUpperCase()} · OFFICIAL`
                  }
                />
                {plan.mode === 'live-gemini' ? (
                  <GroundedBadge label="Grounded" latencyMs={plan.latencyMs} />
                ) : (
                  <PendingVerificationBadge
                    label={
                      loadingPlan
                        ? 'Gemini syncing...'
                        : geminiError
                        ? 'Fallback local plan (retry ready)'
                        : geminiConfigured
                        ? 'Local plan ready'
                        : 'Local deterministic plan'
                    }
                  />
                )}
                {plan.safetyVerification && (
                  <span
                    title={`Grounded: ${plan.safetyVerification.scores.grounded ?? 'n/a'} | No medical advice: ${plan.safetyVerification.scores.noMedicalAdvice ?? 'n/a'} | No invented numbers: ${plan.safetyVerification.scores.noInventedNumbers ?? 'n/a'}`}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono-data text-[11px] ${
                      plan.safetyVerification.passed
                        ? 'border-[#2DD4BF]/30 bg-[#2DD4BF]/10 text-[#2DD4BF]'
                        : 'border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#F59E0B]'
                    }`}
                  >
                    {plan.safetyVerification.passed ? 'Decision 2 verified' : 'Decision 2 flagged'} · {plan.safetyVerification.latencyMs} ms
                  </span>
                )}
                {!isOnline && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#F59E0B]/25 bg-[#F59E0B]/10 px-2.5 py-0.5 font-mono-data text-[11px] text-[#F59E0B]">
                    <WifiOff className="h-3 w-3" />
                    Offline cache
                  </span>
                )}
              </div>

              <div>
                <h1 className="text-[clamp(1.65rem,3vw,2.35rem)] font-semibold leading-[1.15] tracking-[-0.03em] text-[#FAFAFA]">
                  {plan.headline}
                </h1>
                <p className="mt-2 font-mono-data text-[12px] text-[#71717A]">
                  {attributionText}
                </p>
              </div>

              <p className="text-[14.5px] leading-[1.6] text-[#A1A1AA]">
                {plan.plainSummary}
              </p>

              {(plan.whatIsHappening || plan.whoMayBeAffected) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl border border-white/[0.08] bg-[#161618]/80 p-3.5 text-[12.5px]">
                  {plan.whatIsHappening && (
                    <div>
                      <div className="font-mono-data text-[10.5px] uppercase tracking-[0.05em] text-[#71717A]">
                        What is happening
                      </div>
                      <div className="mt-0.5 text-[#E4E4E7]">{plan.whatIsHappening}</div>
                    </div>
                  )}
                  {plan.whoMayBeAffected && (
                    <div>
                      <div className="font-mono-data text-[10.5px] uppercase tracking-[0.05em] text-[#71717A]">
                        Who may be affected
                      </div>
                      <div className="mt-0.5 text-[#E4E4E7]">{plan.whoMayBeAffected}</div>
                    </div>
                  )}
                </div>
              )}

              {/* Household Personalization Summary */}
              <div className="flex flex-wrap items-center gap-1.5">
                {householdChips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-md border border-white/[0.08] bg-[#161618] px-2.5 py-1 font-mono-data text-[11px] text-[#A1A1AA]"
                  >
                    {chip}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  data-tour="listen-btn"
                  onClick={handleToggleSpeech}
                  disabled={ttsLoading}
                  aria-label={speaking ? copy.stopBtn : copy.speakBtn}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-[13.5px] font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                    speaking
                      ? 'bg-[#EF4444] text-white hover:bg-[#DC2626]'
                      : 'bg-[#FAFAFA] text-[#09090B] hover:bg-white'
                  }`}
                >
                  {speaking ? (
                    <Square className="h-3.5 w-3.5 fill-current" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                  <span>{ttsLoading ? 'Generating native Gemini voice...' : speaking ? copy.stopBtn : copy.speakBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenMap}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/[0.12] bg-[#161618] px-4 text-[13.5px] font-medium text-[#FAFAFA] transition-colors hover:border-white/[0.22] cursor-pointer"
                >
                  <MapPin className="h-4 w-4 text-[#A1A1AA]" />
                  {copy.tabs.map}
                </button>
              </div>
              {ttsError && (
                <p role="status" className="text-[12px] text-[#F59E0B]">
                  {ttsError}
                </p>
              )}
            </div>

            {/* Action Window */}
            <div className="shrink-0 border-t border-white/[0.08] pt-5 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0 min-w-[180px]">
              {alert.countdownMinutes > 0 ? (
                <>
                  <div className="text-[12px] text-[#71717A]">{copy.countdownLabel}</div>
                  <div
                    className={`font-mono-data mt-1 text-[40px] font-semibold leading-none tracking-[-0.03em] ${statusColorClass}`}
                  >
                    {formattedTime}
                  </div>
                </>
              ) : (
                <>
                  <div className="text-[12px] text-[#71717A]">Current status</div>
                  <div className="mt-1 text-[28px] font-semibold leading-none text-[#2DD4BF]">
                    Clear
                  </div>
                </>
              )}
              <div className="mt-3 font-mono-data text-[12px] text-[#A1A1AA]">
                {completedCount}/{plan.steps.length} steps complete
              </div>
              <div className="mt-1 font-mono-data text-[11px] text-[#71717A]">
                {ttsCached ? `${ttsSourceLabel} (cached)` : ttsSourceLabel}
              </div>
            </div>
          </div>
        </GlareCard>
      </motion.div>

      {/* Side-by-Side Comparison: Personalized Plan (left) + Verbatim Official Text & Verified Numbers (right) */}
      <div data-tour="plan-steps" className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <GlareCard className="p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/[0.08]">
            <div>
              <h2 className="text-[16px] font-semibold text-[#FAFAFA]">
                {copy.clearAlertLabel}
              </h2>
              <p className="text-[12.5px] text-[#71717A] mt-0.5">
                Grouped by urgency and personalized for your household.
              </p>
            </div>
            {completedCount > 0 && (
              <button
                type="button"
                onClick={onResetSteps}
                className="inline-flex items-center gap-1 text-[12px] text-[#71717A] hover:text-[#FAFAFA] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                {copy.resetChecklist}
              </button>
            )}
          </div>

          <div className="mt-5 space-y-6">
            {PRIORITY_GROUPS.map((group) => {
              const items = plan.steps.filter((s) => s.priority === group.id);
              if (items.length === 0) return null;
              return (
                <div key={group.id} className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className={`font-mono-data text-[11.5px] font-semibold uppercase tracking-[0.06em] ${group.tone}`}>
                      {group.label}
                    </span>
                    <span className="font-mono-data text-[11px] text-[#71717A]">
                      {items.length} {items.length === 1 ? 'step' : 'steps'}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {items.map((step) => {
                      const done = Boolean(checkedSteps[step.id]);
                      const globalIndex = plan.steps.findIndex((s) => s.id === step.id) + 1;
                      const whyOpen = Boolean(expandedWhy[step.id]);
                      return (
                        <div
                          key={step.id}
                          className="rounded-xl border border-white/[0.08] bg-[#161618] p-4 transition-colors hover:border-white/[0.14]"
                        >
                          <div className="flex items-start gap-3.5">
                            <button
                              type="button"
                              onClick={() => onToggleStep(step.id)}
                              aria-label={`Mark "${step.title}" complete`}
                              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono-data text-[11px] transition-colors cursor-pointer ${
                                done
                                  ? 'border-[#2DD4BF] bg-[#2DD4BF] text-[#09090B]'
                                  : 'border-white/20 text-[#A1A1AA] hover:border-white/40'
                              }`}
                            >
                              {done ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : globalIndex}
                            </button>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <span
                                  className={`text-[14.5px] font-medium ${
                                    done ? 'text-[#71717A] line-through' : 'text-[#FAFAFA]'
                                  }`}
                                >
                                  {step.title}
                                </span>
                                <span className="rounded bg-white/[0.05] px-2 py-0.5 font-mono-data text-[11px] text-[#A1A1AA]">
                                  {step.forWho}
                                </span>
                              </div>
                              <p className="mt-1 text-[13.5px] leading-[1.55] text-[#A1A1AA]">
                                {step.detail}
                              </p>

                              {step.suppliesToGrab?.length > 0 && (
                                <div className="mt-2.5 flex flex-wrap gap-1.5">
                                  {step.suppliesToGrab.map((item) => (
                                    <span
                                      key={item}
                                      className="rounded border border-white/[0.07] bg-[#111113] px-2 py-0.5 text-[11px] text-[#71717A]"
                                    >
                                      {item}
                                    </span>
                                  ))}
                                </div>
                              )}

                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedWhy((prev) => ({ ...prev, [step.id]: !prev[step.id] }))
                                }
                                className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-medium text-[#818CF8] hover:text-[#A5B4FC] cursor-pointer"
                              >
                                <HelpCircle className="h-3 w-3" />
                                Why this recommendation?
                                {whyOpen ? (
                                  <ChevronUp className="h-3 w-3" />
                                ) : (
                                  <ChevronDown className="h-3 w-3" />
                                )}
                              </button>

                              {whyOpen && (
                                <div className="mt-2 rounded-lg border border-[#818CF8]/20 bg-[#818CF8]/[0.06] p-3 text-[12px] leading-relaxed text-[#C7D2FE]">
                                  <p>
                                    {step.why ||
                                      `Matched directly from ${alert.source} to protect ${step.forWho.toLowerCase()}.`}
                                  </p>
                                  {step.quote && (
                                    <p className="mt-1.5 font-mono-data text-[11px] text-[#A1A1AA]">
                                      Official excerpt: “{step.quote}”
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </GlareCard>

        {/* Secondary Verbatim Official Panel + Large One-Tap Verified Numbers */}
        <div className="space-y-4 lg:col-span-5">
          <GlareCard className="p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[14.5px] font-semibold text-[#FAFAFA]">
                {copy.officialLabel}
              </h3>
              <a
                href={alert.verifiedSourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[12px] text-[#A1A1AA] hover:text-[#FAFAFA]"
              >
                Source <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#09090B] p-4 text-[13px] leading-[1.65] text-[#A1A1AA]">
              {alert.officialText}
            </div>
            <div className="flex items-center justify-between font-mono-data text-[11.5px] text-[#71717A]">
              <span>
                {city.name}, {city.countryCode}
              </span>
              <span>
                {new Date(alert.issuedAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </GlareCard>

          <div data-tour="emergency-dial">
            <GlareCard className="p-6">
              <h3 className="mb-3 text-[14.5px] font-semibold text-[#FAFAFA]">
                {copy.emergencyNumbers}
              </h3>
            <div className="space-y-2.5">
              {city.emergencyNumbers.map((num, idx) => (
                <a
                  key={num.number}
                  href={`tel:${num.number.replace(/\s+/g, '')}`}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 transition-colors ${
                    idx === 0
                      ? 'border-[#EF4444]/30 bg-[#EF4444]/10 hover:bg-[#EF4444]/15'
                      : 'border-white/[0.08] bg-[#161618] hover:border-white/[0.16]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium text-[#FAFAFA]">{num.label}</div>
                    <div className="text-[12px] text-[#71717A] truncate">{num.purpose}</div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 font-mono-data text-[17px] font-semibold ${
                      idx === 0 ? 'text-[#EF4444]' : 'text-[#FAFAFA]'
                    }`}
                  >
                    <Phone className="h-4 w-4" />
                    {num.number}
                  </span>
                </a>
              ))}
            </div>
            <p className="mt-3 text-[11.5px] text-[#71717A]">
              ClearAlert never replaces official emergency channels. Call local services first in immediate danger.
            </p>
            </GlareCard>
          </div>
        </div>
      </div>

      {/* Structured Safety Completeness (What Not To Do, Uncertainties, Missing Info) */}
      {(plan.whatNotToDo?.length || plan.uncertainties?.length || plan.missingInfo?.length) ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {plan.whatNotToDo && plan.whatNotToDo.length > 0 && (
            <GlareCard className="p-5 space-y-2">
              <div className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.06em] text-[#EF4444]">
                What not to do
              </div>
              <ul className="space-y-1.5 text-[13px] text-[#E4E4E7] list-disc pl-4">
                {plan.whatNotToDo.map((x, i) => <li key={i}>{x}</li>)}
              </ul>
            </GlareCard>
          )}
          {plan.uncertainties && plan.uncertainties.length > 0 && (
            <GlareCard className="p-5 space-y-2">
              <div className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.06em] text-[#F59E0B]">
                Uncertainties
              </div>
              <ul className="space-y-1.5 text-[13px] text-[#A1A1AA] list-disc pl-4">
                {plan.uncertainties.map((x, i) => <li key={i}>{x}</li>)}
              </ul>
            </GlareCard>
          )}
          {plan.missingInfo && plan.missingInfo.length > 0 && (
            <GlareCard className="p-5 space-y-2">
              <div className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.06em] text-[#818CF8]">
                Not stated in alert
              </div>
              <ul className="space-y-1.5 text-[13px] text-[#A1A1AA] list-disc pl-4">
                {plan.missingInfo.map((x, i) => <li key={i}>{x}</li>)}
              </ul>
            </GlareCard>
          )}
        </div>
      ) : null}

      {/* Deep Hackathon Feature Row: Grounded Q&A + Multimodal Scene Photo Analysis */}
      <div data-tour="ask-alert" className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Conversational "Ask About This Alert" */}
        <GlareCard className="p-6 lg:col-span-7 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="inline-flex items-center gap-2 text-[15.5px] font-semibold text-[#FAFAFA]">
                <MessageSquare className="h-4 w-4 text-[#818CF8]" />
                Ask about this alert
              </h3>
              <p className="mt-0.5 text-[12.5px] text-[#71717A]">
                Answers strictly from the official alert text and your household profile ({language.toUpperCase()}).
              </p>
            </div>
            <GroundedBadge label="Refusal-enforced" />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {starterQuestions.map((sq) => (
              <button
                key={sq}
                type="button"
                onClick={() => handleAsk(sq)}
                className="rounded-lg border border-white/[0.08] bg-[#161618] px-2.5 py-1.5 text-[12px] text-[#A1A1AA] hover:border-white/[0.18] hover:text-[#FAFAFA] cursor-pointer"
              >
                {sq}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a question about the current alert..."
              className="flex-1 rounded-xl border border-white/[0.08] bg-[#09090B] px-3.5 py-2.5 text-[13.5px] text-[#FAFAFA] placeholder:text-[#71717A]"
            />
            <button
              type="submit"
              disabled={asking || !question.trim()}
              className="inline-flex h-10.5 items-center gap-1.5 rounded-xl bg-[#FAFAFA] px-4 text-[13px] font-semibold text-[#09090B] hover:bg-white cursor-pointer disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {asking ? 'Checking...' : 'Ask'}
            </button>
          </form>

          {askHistory.length > 0 && (
            <div className="space-y-3 border-t border-white/[0.08] pt-4 max-h-[300px] overflow-y-auto">
              {askHistory.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-white/[0.08] bg-[#161618] p-3.5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[12.5px] font-medium text-[#FAFAFA]">
                      “{item.question}”
                    </span>
                    {item.refused ? (
                      <RefusedBadge latencyMs={item.latencyMs} />
                    ) : (
                      <GroundedBadge label="Grounded" latencyMs={item.latencyMs} />
                    )}
                  </div>
                  <p className="text-[13px] leading-relaxed text-[#A1A1AA]">{item.answer}</p>
                  {item.quote && (
                    <p className="font-mono-data text-[11px] text-[#71717A]">
                      Source quote: “{item.quote}”
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </GlareCard>

        {/* Multimodal Hazard Scene Photo Analysis */}
        <GlareCard className="p-6 lg:col-span-5 flex flex-col gap-4">
          <div>
            <h3 className="inline-flex items-center gap-2 text-[15.5px] font-semibold text-[#FAFAFA]">
              <Camera className="h-4 w-4 text-[#A1A1AA]" />
              Hazard scene photo check
            </h3>
            <p className="mt-0.5 text-[12.5px] text-[#71717A]">
              Upload a photo of flooding, wind damage, or debris. Gemini analyzes it strictly within the active alert context.
            </p>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.16] bg-[#09090B] px-4 py-6 text-center transition-colors hover:border-white/[0.28]">
            <Camera className="h-5 w-5 text-[#A1A1AA]" />
            <span className="mt-2 text-[13px] font-medium text-[#FAFAFA]">
              {photoLoading ? 'Analyzing with Gemini...' : 'Select a scene photo'}
            </span>
            <span className="mt-0.5 text-[11.5px] text-[#71717A]">
              JPG or PNG · analyzed via Gemini 3.5 Flash Lite
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </label>

          {photoPreview && (
            <img
              src={photoPreview}
              alt="Uploaded hazard scene"
              className="h-36 w-full rounded-xl object-cover border border-white/[0.08]"
            />
          )}

          {photoError && (
            <div className="rounded-xl border border-[#F59E0B]/25 bg-[#F59E0B]/10 p-3 text-[12.5px] text-[#F59E0B]">
              {photoError}
            </div>
          )}

          {photoResult && (
            <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#161618] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusBadge
                  level={
                    photoResult.riskLevel === 'elevated'
                      ? 'emergency'
                      : photoResult.riskLevel === 'moderate'
                      ? 'warning'
                      : 'safe'
                  }
                  label={`Risk: ${photoResult.riskLevel.toUpperCase()}`}
                />
                <GroundedBadge label="Visual check" latencyMs={photoResult.latencyMs} />
              </div>
              <p className="text-[13px] leading-relaxed text-[#FAFAFA]">{photoResult.summary}</p>
              {photoResult.observed.length > 0 && (
                <ul className="space-y-1 text-[12px] text-[#A1A1AA] list-disc pl-4">
                  {photoResult.observed.map((o, i) => (
                    <li key={i}>{o}</li>
                  ))}
                </ul>
              )}
              {photoResult.recommendedActions.length > 0 && (
                <div className="border-t border-white/[0.08] pt-2.5 space-y-1">
                  <div className="font-mono-data text-[11px] uppercase text-[#2DD4BF]">
                    Suggested next steps
                  </div>
                  {photoResult.recommendedActions.map((a, i) => (
                    <div key={i} className="text-[12.5px] text-[#E4E4E7]">
                      {i + 1}. {a}
                    </div>
                  ))}
                </div>
              )}
              <p className="text-[11px] text-[#71717A] border-t border-white/[0.06] pt-2">
                {photoResult.safetyDisclaimer}
              </p>
            </div>
          )}
        </GlareCard>
      </div>

      {/* Offline-First Architecture & Raspberry Pi Audio Relay Panel */}
      <GlareCard className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 text-[13px] font-medium text-[#FAFAFA]">
              {isOnline ? (
                <Wifi className="h-4 w-4 text-[#2DD4BF]" />
              ) : (
                <WifiOff className="h-4 w-4 text-[#F59E0B]" />
              )}
              {isOnline ? 'Online · syncing feeds' : 'Offline · using cached data'}
            </div>
            <div className="flex items-center gap-1.5 font-mono-data text-[11.5px] text-[#A1A1AA]">
              <HardDriveDownload className="h-3.5 w-3.5 text-[#71717A]" />
              Alert &amp; plan cached
              {lastCachedAt
                ? ` · ${new Date(lastCachedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : ''}
            </div>
            <div className="flex items-center gap-1.5 font-mono-data text-[11.5px] text-[#A1A1AA]">
              <Cpu className="h-3.5 w-3.5 text-[#71717A]" />
              Pi audio relay: {piRelay?.status || 'ready-to-pair'} (local preview)
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowEvidence((v) => !v)}
              className="inline-flex h-8.5 items-center gap-1.5 rounded-lg border border-[#818CF8]/25 bg-[#818CF8]/10 px-3 text-[12px] font-medium text-[#C7D2FE] hover:bg-[#818CF8]/15 cursor-pointer"
            >
              {showEvidence ? 'Hide Gemini evidence' : `Gemini evidence (${geminiEvidence.length})`}
            </button>
            <button
              type="button"
              onClick={() => setShowPiPayload((v) => !v)}
              className="inline-flex h-8.5 items-center gap-1.5 rounded-lg border border-white/[0.10] bg-[#161618] px-3 text-[12px] font-medium text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
            >
              {showPiPayload ? 'Hide Pi relay payload' : 'Inspect Pi relay payload'}
            </button>
          </div>
        </div>

        {showEvidence && (
          <div className="mt-4 rounded-xl border border-[#818CF8]/20 bg-[#09090B] p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <span className="font-medium text-[#FAFAFA]">
                Live Gemini API execution log (no secrets or PII logged)
              </span>
              <span className="font-mono-data text-[11px] text-[#818CF8]">
                gemini-3.5-flash-lite · gemini-3.8-flash-lite-tts (Kore)
              </span>
            </div>
            {geminiEvidence.length === 0 ? (
              <p className="text-[12px] text-[#71717A]">
                Trigger Re-run with Gemini, Ask about this alert, Listen, or Photo Check to record live call telemetry.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono-data text-[11.5px]">
                  <thead className="border-b border-white/[0.08] text-[#71717A]">
                    <tr>
                      <th className="py-1.5 pr-3">Capability</th>
                      <th className="py-1.5 pr-3">Model</th>
                      <th className="py-1.5 pr-3">Status</th>
                      <th className="py-1.5 pr-3">Latency</th>
                      <th className="py-1.5 pr-3">Cached</th>
                      <th className="py-1.5">Request ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] text-[#A1A1AA]">
                    {geminiEvidence.slice(0, 8).map((ev) => (
                      <tr key={ev.id}>
                        <td className="py-1.5 pr-3 text-[#FAFAFA]">{ev.capability}</td>
                        <td className="py-1.5 pr-3">{ev.model}</td>
                        <td className={`py-1.5 pr-3 ${ev.status === 'success' ? 'text-[#2DD4BF]' : ev.status === 'refused' ? 'text-[#F59E0B]' : 'text-[#EF4444]'}`}>
                          {ev.status}
                        </td>
                        <td className="py-1.5 pr-3">{ev.latencyMs} ms</td>
                        <td className="py-1.5 pr-3">{ev.cached ? 'yes' : 'no'}</td>
                        <td className="py-1.5 text-[#71717A]">{ev.requestId ? ev.requestId.slice(0, 12) : '--'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {showPiPayload && piRelay && (
          <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#09090B] p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <span className="font-medium text-[#FAFAFA]">
                {piRelay.transport} · {piRelay.endpointExample}
              </span>
              <span className="font-mono-data text-[11px] text-[#F59E0B]">
                Hardware not connected · JSON preview
              </span>
            </div>
            <p className="text-[12px] text-[#71717A]">{piRelay.note}</p>
            <pre className="overflow-x-auto rounded-lg border border-white/[0.06] bg-[#111113] p-3 font-mono-data text-[11.5px] text-[#A1A1AA]">
              {JSON.stringify(piRelay.samplePayload, null, 2)}
            </pre>
          </div>
        )}
      </GlareCard>
    </div>
  );
};

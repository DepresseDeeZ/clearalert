import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Compass, HelpCircle, Languages, MapPin, Send, Square, Volume2, X } from 'lucide-react';
import { apiUrl } from '../lib/apiBase';
import { BeaconPose, severityColorOklab } from '../lib/colorTheme';
import { getLanguageMeta } from '../lib/languages';
import { HouseholdMember, Language } from '../lib/types';

interface BlipAssistantProps {
  language: Language;
  regionalLang: Language;
  onToggleLanguage: (next: Language) => void;
  alertTitle: string;
  officialText: string;
  source: string;
  household: HouseholdMember[];
  severityPose: BeaconPose;
  onOpenMap: () => void;
  onStartTour?: () => void;
}

export const BlipAvatar: React.FC<{
  accent: string;
  speaking: boolean;
  size?: number;
}> = ({ accent, speaking, size = 34 }) => {
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setBlink(true);
      window.setTimeout(() => setBlink(false), 140);
    }, 3600);
    return () => window.clearInterval(id);
  }, []);

  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className="shrink-0">
      <line x1="20" y1="5" x2="20" y2="11" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="20" cy="4.5" r={speaking ? 3.2 : 2.5} fill={accent} />
      <rect x="6" y="11" width="28" height="23" rx="9" fill="#161618" stroke={accent} strokeWidth="1.6" />
      {blink ? (
        <>
          <line x1="13" y1="21" x2="17" y2="21" stroke="#FAFAFA" strokeWidth="2" strokeLinecap="round" />
          <line x1="23" y1="21" x2="27" y2="21" stroke="#FAFAFA" strokeWidth="2" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="15" cy="21" r="2.2" fill="#FAFAFA" />
          <circle cx="25" cy="21" r="2.2" fill="#FAFAFA" />
        </>
      )}
      {speaking ? (
        <motion.rect
          x="15"
          y="25.5"
          width="10"
          rx="2.5"
          fill={accent}
          animate={{ height: [2.2, 5.2, 2.5, 4.6, 2.2] }}
          transition={{ duration: 0.45, repeat: Infinity, ease: 'easeInOut' }}
        />
      ) : (
        <path d="M15.5 27 Q20 29.8 24.5 27" stroke={accent} strokeWidth="2" strokeLinecap="round" fill="none" />
      )}
    </svg>
  );
};

export const BlipAssistant: React.FC<BlipAssistantProps> = ({
  language,
  regionalLang,
  onToggleLanguage,
  alertTitle,
  officialText,
  source,
  household,
  severityPose,
  onOpenMap,
  onStartTour,
}) => {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [reply, setReply] = useState<{
    answer: string;
    grounded: boolean;
    quote?: string;
    model?: string;
    latencyMs?: number;
  } | null>(null);
  const [error, setError] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const moodT = severityPose === 'emergency' ? 0.98 : severityPose === 'advisory' ? 0.5 : 0.04;
  const accent = severityColorOklab(moodT);
  const regionalMeta = getLanguageMeta(regionalLang);
  const nextToggleLang = language === 'en' ? regionalLang : 'en';
  const nextToggleLabel = getLanguageMeta(nextToggleLang).short;

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  useEffect(() => () => stopAudio(), []);

  const askBlip = async (raw?: string) => {
    const q = (raw ?? question).trim();
    if (!q || loading) return;
    setLoading(true);
    setError('');
    setQuestion(q);
    try {
      const resp = await fetch(apiUrl('/api/ask-alert'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          officialText,
          title: alertTitle,
          source,
          household: household.map((m) => ({ name: m.name, role: m.role, age: m.age, note: m.note })),
          language,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        setError(data.error || 'Could not reach Blip right now. Read the official alert directly.');
        setReply(null);
      } else {
        setReply({
          answer: data.answer,
          grounded: Boolean(data.grounded),
          quote: data.quote || '',
          model: data.model,
          latencyMs: data.latencyMs,
        });
      }
    } catch {
      setError('Offline right now. Check the cached alert steps on screen.');
      setReply(null);
    } finally {
      setLoading(false);
    }
  };

  const speakReply = async () => {
    if (speaking) {
      stopAudio();
      return;
    }
    const text = reply?.answer || `Hi, I am Blip. Ask anything about the current warning from ${source}.`;
    setSpeaking(true);
    try {
      const resp = await fetch(apiUrl('/api/tts'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language }),
      });
      const data = await resp.json();
      if (resp.ok && data.ok && data.audioBase64) {
        const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
        audioRef.current = audio;
        audio.onended = () => setSpeaking(false);
        audio.onerror = () => setSpeaking(false);
        await audio.play();
        return;
      }
    } catch {
      // fall through to browser speech
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = getLanguageMeta(language).bcp47;
      u.onend = () => setSpeaking(false);
      u.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(u);
    } else {
      setSpeaking(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-[min(372px,calc(100vw-32px))] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 backdrop-blur-2xl p-4 shadow-2xl shadow-black/60"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2.5 min-w-0">
                <BlipAvatar accent={accent} speaking={speaking} size={32} />
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-[var(--ink-primary)]">Blip</div>
                  <div className="text-[11px] text-[var(--ink-muted)] truncate">
                    Official alert Q&amp;A
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setOpen(false);
                }}
                aria-label="Close Blip"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--ink-secondary)] hover:bg-white/10 hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onOpenMap();
                  setOpen(false);
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] cursor-pointer"
              >
                <MapPin className="h-3 w-3 text-[#2DD4BF]" /> Safe Map
              </button>
              <button
                type="button"
                onClick={() => onToggleLanguage(nextToggleLang)}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] cursor-pointer"
              >
                <Languages className="h-3 w-3 text-[#818CF8]" /> Switch to {nextToggleLabel} ({regionalMeta.short})
              </button>
              {onStartTour && (
                <button
                  type="button"
                  onClick={() => {
                    onStartTour();
                    setOpen(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                >
                  <HelpCircle className="h-3 w-3 text-[var(--ink-secondary)]" /> Tour
                </button>
              )}
            </div>

            <div className="mt-3 flex gap-2">
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') askBlip();
                }}
                placeholder="Ask about this warning..."
                className="min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
              <button
                type="button"
                onClick={() => askBlip()}
                disabled={loading || !question.trim()}
                aria-label="Send question to Blip"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--ink-primary)] text-[var(--bg-canvas)] disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {['Should we stay indoors?', 'Can we drive safely?'].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => askBlip(q)}
                  className="rounded-lg bg-[var(--bg-surface-2)] px-2.5 py-1 text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            {loading && (
              <p className="mt-3 text-[12px] text-[var(--ink-muted)]">Checking the official alert wording...</p>
            )}
            {error && (
              <p className="mt-3 rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-3 py-2 text-[12px] text-[#F59E0B]">
                {error}
              </p>
            )}

            {reply && (
              <div className="mt-3 space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-[0.05em]"
                    style={{ color: reply.grounded ? '#2DD4BF' : '#F59E0B' }}
                  >
                    <Compass className="h-3 w-3" />
                    {reply.grounded ? 'Safety verified' : 'Not stated in alert'}
                  </span>
                  <button
                    type="button"
                    onClick={speakReply}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 py-1 text-[11px] font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                  >
                    {speaking ? <Square className="h-2.5 w-2.5 fill-current text-[#EF4444]" /> : <Volume2 className="h-3 w-3" />}
                    {speaking ? 'Stop' : 'Read aloud'}
                  </button>
                </div>
                <p className="text-[13px] leading-relaxed text-[var(--ink-primary)]">{reply.answer}</p>
                {reply.quote && (
                  <p className="border-l-2 border-[#2DD4BF]/50 pl-2.5 text-[11.5px] italic text-[var(--ink-secondary)]">
                    "{reply.quote}"
                  </p>
                )}
                {(reply.model || reply.latencyMs !== undefined) && (
                  <details className="pt-1 text-[10.5px] text-[var(--ink-muted)]">
                    <summary className="cursor-pointer select-none">System details</summary>
                    <div className="mt-1 font-mono-data">
                      Model: {reply.model || 'gemini-3.5-flash-lite'} · Latency: {reply.latencyMs ?? 0} ms
                    </div>
                  </details>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setOpen((v) => !v)}
        aria-label="Ask Blip assistant"
        className="liquid-glass inline-flex items-center gap-2 rounded-full pl-2 pr-4 py-1.5 shadow-xl shadow-black/40 cursor-pointer"
      >
        <BlipAvatar accent={accent} speaking={speaking} size={30} />
        <span className="text-[13px] font-semibold text-[var(--ink-primary)]">Ask Blip</span>
      </motion.button>
    </div>
  );
};

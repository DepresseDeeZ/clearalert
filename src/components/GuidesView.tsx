import React, { useMemo, useState } from 'react';
import { BookOpen, ExternalLink, Layers, Search, Send, ShieldAlert } from 'lucide-react';
import { REFERENCE_HANDBOOKS, SURVIVAL_GUIDES, SurvivalGuide } from '../data/survivalLibrary';
import { SpotlightCard } from './ui/AceternityPrimitives';

export const GuidesView: React.FC = () => {
  const [filter, setFilter] = useState<'all' | SurvivalGuide['category']>('all');
  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>(['earthquake', 'tsunami']);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<{ text: string; source?: string } | null>(null);
  const [asking, setAsking] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SURVIVAL_GUIDES.filter((g) => {
      if (filter !== 'all' && g.category !== filter) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.first5Minutes.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [filter, query]);

  const activeGuides = useMemo(() => {
    const list = SURVIVAL_GUIDES.filter((g) => selectedIds.includes(g.id));
    return list.length > 0 ? list : [SURVIVAL_GUIDES[0]];
  }, [selectedIds]);

  const isUnion = activeGuides.length > 1;

  // Deduplicated union of actions, kit priorities, and avoidances across all active hazards
  const merged = useMemo(() => {
    const uniq = (arr: string[]) => Array.from(new Set(arr));
    return {
      title: activeGuides.map((g) => g.title.replace(' (Preparedness Drill)', '')).join(' + '),
      hasDrill: activeGuides.some((g) => g.isDrill),
      first5Minutes: uniq(activeGuides.flatMap((g) => g.first5Minutes)),
      kitPriorities: uniq(activeGuides.flatMap((g) => g.kitPriorities)),
      avoid: uniq(activeGuides.flatMap((g) => g.avoid)),
      sources: uniq(activeGuides.map((g) => g.sourceTitle)),
    };
  }, [activeGuides]);

  const toggleGuide = (id: string) => {
    setAnswer(null);
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length === 1 ? prev : prev.filter((x) => x !== id);
      }
      return [...prev, id];
    });
  };

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setAsking(true);
    setAnswer(null);
    const context = [
      `Active compound scenario: ${merged.title}`,
      `Sources: ${merged.sources.join('; ')}`,
      `First 5 minutes: ${merged.first5Minutes.join(' ')}`,
      `Kit priorities: ${merged.kitPriorities.join(', ')}`,
      `Avoid: ${merged.avoid.join(' ')}`,
    ].join('\n');
    try {
      const resp = await fetch('/api/ask-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.trim(),
          officialText: context,
          title: merged.title,
          household: [],
          language: 'en',
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        setAnswer({ text: data.answer, source: merged.sources.join(', ') });
      } else {
        setAnswer({ text: 'Could not reach the answer server right now. Follow the merged checklist shown above.' });
      }
    } catch {
      setAnswer({ text: 'Offline right now. Use the merged official checklist shown here.' });
    } finally {
      setAsking(false);
    }
  };

  const categories: { id: 'all' | SurvivalGuide['category']; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'natural', label: 'Natural' },
    { id: 'civil', label: 'War & blackout' },
    { id: 'health', label: 'Health' },
    { id: 'drill', label: 'Zombie drill' },
  ];

  const presets: { label: string; ids: string[] }[] = [
    { label: 'Earthquake + Tsunami', ids: ['earthquake', 'tsunami'] },
    { label: 'Wildfire + Blackout', ids: ['wildfire', 'blackout'] },
    { label: 'Conflict + Outbreak', ids: ['conflict', 'outbreak'] },
    { label: 'Conflict + Zombie drill', ids: ['conflict', 'zombie-drill'] },
  ];

  return (
    <div className="space-y-6">
      <div data-tour="guides-union" className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-semibold tracking-[-0.025em] text-white">
            Crisis Playbook &amp; Multi-Hazard Union
          </h2>
          <p className="mt-1 text-[13.5px] text-zinc-400">
            Select one or combine multiple simultaneous events to merge verified checklists from FEMA, BBK, CDC, WHO, and ICRC.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search flood, war, zombie..."
            className="h-9 w-full rounded-lg border border-white/[0.10] bg-[#111113] pl-9 pr-3 text-[13px] text-white placeholder:text-zinc-500 focus:border-white/[0.25] focus:outline-none"
          />
        </div>
      </div>

      {/* Quick Compound Presets + Category Filter */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-[12px] text-zinc-500 mr-1">
          <Layers className="h-3.5 w-3.5" />
          Compound:
        </span>
        {presets.map((p) => (
          <button
            key={p.label}
            onClick={() => {
              setSelectedIds(p.ids);
              setAnswer(null);
            }}
            className="h-8 rounded-lg border border-white/[0.10] bg-[#111113] px-3 text-[12px] font-medium text-zinc-300 transition-colors hover:border-white/[0.24] hover:text-white cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setFilter(cat.id)}
            className={`h-8 rounded-lg border px-3 text-[12px] font-medium transition-colors cursor-pointer ${
              filter === cat.id
                ? 'border-white/25 bg-zinc-100 text-zinc-950'
                : 'border-white/[0.08] bg-[#09090B] text-zinc-400 hover:border-white/[0.18] hover:text-zinc-100'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Multi-select list */}
        <SpotlightCard className="p-3 lg:col-span-4">
          <div className="mb-2 px-2 text-[11.5px] font-mono-data text-zinc-500">
            Toggle to merge ({selectedIds.length} active)
          </div>
          <div className="divide-y divide-white/[0.06]">
            {filtered.map((g) => {
              const selected = selectedIds.includes(g.id);
              return (
                <button
                  key={g.id}
                  onClick={() => toggleGuide(g.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-3 text-left transition-colors cursor-pointer ${
                    selected ? 'bg-zinc-800/85 text-white' : 'text-zinc-300 hover:bg-zinc-900/60'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium truncate">{g.title}</div>
                    <div className="mt-0.5 text-[11.5px] text-zinc-500 line-clamp-1">{g.summary}</div>
                  </div>
                  <span
                    className={`h-4 w-4 shrink-0 rounded border flex items-center justify-center text-[10px] ${
                      selected
                        ? 'border-zinc-100 bg-zinc-100 text-zinc-950 font-bold'
                        : 'border-white/20'
                    }`}
                  >
                    {selected ? '✓' : ''}
                  </span>
                </button>
              );
            })}
          </div>
        </SpotlightCard>

        {/* Merged Union Detail + Grounded Q&A */}
        <SpotlightCard className="p-6 lg:col-span-8 space-y-6">
          <div className="space-y-2 border-b border-white/[0.08] pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-[20px] font-semibold text-white">{merged.title}</h3>
                {isUnion && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-red-400/30 bg-red-500/10 px-2 py-0.5 font-mono-data text-[10.5px] font-medium text-red-300">
                    Union ({activeGuides.length} events)
                  </span>
                )}
                {merged.hasDrill && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 font-mono-data text-[10.5px] font-medium text-amber-300">
                    <ShieldAlert className="h-3 w-3" />
                    Includes drill
                  </span>
                )}
              </div>
              <a
                href={activeGuides[0].sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[12px] text-zinc-400 hover:text-white"
              >
                Source manual <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="font-mono-data text-[11.5px] text-zinc-500">
              Combined from: {merged.sources.join(' · ')}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <h4 className="mb-2.5 text-[13.5px] font-semibold text-white">
                Merged first 5 minutes ({merged.first5Minutes.length})
              </h4>
              <ol className="space-y-2.5">
                {merged.first5Minutes.map((step, i) => (
                  <li key={i} className="flex items-baseline gap-2.5 text-[13.5px] text-zinc-300">
                    <span className="font-mono-data text-[11.5px] text-zinc-500 shrink-0">{i + 1}.</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="space-y-5">
              <div>
                <h4 className="mb-2 text-[13.5px] font-semibold text-white">
                  Combined kit priorities ({merged.kitPriorities.length})
                </h4>
                <ul className="space-y-1.5 text-[13px] text-zinc-300">
                  {merged.kitPriorities.map((k) => (
                    <li key={k}>• {k}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="mb-2 text-[13.5px] font-semibold text-red-400">What to avoid</h4>
                <ul className="space-y-1.5 text-[13px] text-zinc-300">
                  {merged.avoid.map((a) => (
                    <li key={a}>• {a}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <form onSubmit={handleAsk} className="border-t border-white/[0.08] pt-5 space-y-3">
            <label className="block text-[13px] font-medium text-zinc-300">
              Ask about this combined scenario
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g. Should we leave on foot or stay indoors?"
                className="h-10 flex-1 rounded-lg border border-white/[0.10] bg-[#09090B] px-3 text-[13.5px] text-white placeholder:text-zinc-600 focus:border-white/[0.25] focus:outline-none"
              />
              <button
                type="submit"
                disabled={asking}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-zinc-100 px-4 text-[13px] font-semibold text-zinc-950 hover:bg-white cursor-pointer disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {asking ? 'Asking...' : 'Ask'}
              </button>
            </div>
            {answer && (
              <div className="rounded-xl border border-white/[0.08] bg-[#09090B] p-4 text-[13.5px] text-zinc-200">
                <p>{answer.text}</p>
                {answer.source && (
                  <p className="mt-2 font-mono-data text-[11px] text-zinc-500">
                    Grounded in {answer.source}
                  </p>
                )}
              </div>
            )}
          </form>
        </SpotlightCard>
      </div>

      {/* Reference Handbooks */}
      <SpotlightCard className="p-5">
        <div className="mb-3 flex items-center gap-2 text-[14.5px] font-semibold text-white">
          <BookOpen className="h-4 w-4 text-zinc-400" />
          Public Reference Manuals &amp; Handbooks
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {REFERENCE_HANDBOOKS.map((book) => (
            <a
              key={book.title}
              href={book.url}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-white/[0.07] bg-[#09090B] p-3.5 transition-colors hover:border-white/[0.20]"
            >
              <div className="text-[13px] font-medium text-zinc-100">{book.title}</div>
              <div className="mt-1 text-[11.5px] text-zinc-500">{book.publisher}</div>
            </a>
          ))}
        </div>
      </SpotlightCard>
    </div>
  );
};

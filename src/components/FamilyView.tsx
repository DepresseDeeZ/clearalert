import React, { useState } from 'react';
import { Copy, Plus, Trash2 } from 'lucide-react';
import { CheckInStatus, HouseholdMember, Language, MemberRole } from '../lib/types';
import { UI_COPY } from '../lib/i18n';
import { SpotlightCard } from './ui/AceternityPrimitives';

interface FamilyViewProps {
  members: HouseholdMember[];
  cityName: string;
  language: Language;
  onSetStatus: (id: string, status: CheckInStatus) => void;
  onAddMember: (name: string, role: MemberRole, age: number, note: string) => void;
  onRemoveMember: (id: string) => void;
}

export const FamilyView: React.FC<FamilyViewProps> = ({
  members,
  cityName,
  language,
  onSetStatus,
  onAddMember,
  onRemoveMember,
}) => {
  const copy = UI_COPY[language];
  const [name, setName] = useState('');
  const [role, setRole] = useState<MemberRole>('adult');
  const [age, setAge] = useState('30');
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  const safeCount = members.filter((m) => m.status === 'safe').length;
  const helpCount = members.filter((m) => m.status === 'need_help').length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddMember(name.trim(), role, Number(age) || 30, note.trim());
    setName('');
    setNote('');
  };

  const handleCopySummary = () => {
    const lines = [
      `ClearAlert Family Check-In: ${cityName} (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
      ...members.map(
        (m) =>
          `- ${m.name} (${m.role}): ${
            m.status === 'safe' ? 'SAFE' : m.status === 'need_help' ? 'NEEDS HELP' : 'PENDING'
          }`
      ),
    ].join('\n');
    navigator.clipboard?.writeText(lines);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-semibold tracking-[-0.025em] text-white">{copy.familyTitle}</h2>
          <p className="mt-1 font-mono-data text-[13px] text-zinc-400">
            {safeCount}/{members.length} safe
            {helpCount > 0 ? ` · ${helpCount} need help` : ''}
          </p>
        </div>

        <button
          onClick={handleCopySummary}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/[0.10] bg-[#111113] px-3.5 text-[13px] font-medium text-zinc-200 transition-colors hover:border-white/[0.22] hover:text-white cursor-pointer"
        >
          <Copy className="h-3.5 w-3.5" />
          {copied ? 'Copied' : 'Copy status summary'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <SpotlightCard className="p-5 lg:col-span-8">
          <div className="divide-y divide-white/[0.07] border-t border-b border-white/[0.07]">
            {members.map((m) => (
              <div
                key={m.id}
                className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-[15px] font-medium text-white">{m.name}</span>
                    <span className="font-mono-data text-[11.5px] text-zinc-500">
                      {m.role} · {m.age}y
                    </span>
                    <span
                      className={`text-[11.5px] font-medium ${
                        m.status === 'safe'
                          ? 'text-emerald-400'
                          : m.status === 'need_help'
                          ? 'text-red-400'
                          : 'text-zinc-500'
                      }`}
                    >
                      {m.status === 'safe' ? 'Safe' : m.status === 'need_help' ? 'Needs help' : 'Pending'}
                    </span>
                  </div>
                  {m.note && <p className="text-[13px] text-zinc-400">{m.note}</p>}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onSetStatus(m.id, 'safe')}
                    className={`h-8 rounded-lg px-3 text-[12px] font-medium transition-colors cursor-pointer ${
                      m.status === 'safe'
                        ? 'bg-emerald-500 text-zinc-950'
                        : 'border border-white/[0.10] bg-zinc-900 text-zinc-300 hover:border-white/[0.22]'
                    }`}
                  >
                    Safe
                  </button>
                  <button
                    onClick={() => onSetStatus(m.id, 'need_help')}
                    className={`h-8 rounded-lg px-3 text-[12px] font-medium transition-colors cursor-pointer ${
                      m.status === 'need_help'
                        ? 'bg-red-600 text-white'
                        : 'border border-white/[0.10] bg-zinc-900 text-zinc-300 hover:border-white/[0.22]'
                    }`}
                  >
                    Need help
                  </button>
                  {members.length > 1 && (
                    <button
                      onClick={() => onRemoveMember(m.id)}
                      aria-label={`Remove ${m.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-900 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-5 lg:col-span-4">
          <h3 className="text-[14.5px] font-semibold text-white">Add household member</h3>
          <form onSubmit={handleAdd} className="mt-4 space-y-3">
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 w-full rounded-lg border border-white/[0.10] bg-[#09090B] px-3 text-[13.5px] text-white placeholder:text-zinc-600 focus:border-white/[0.28] focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as MemberRole)}
                className="h-10 rounded-lg border border-white/[0.10] bg-[#09090B] px-3 text-[13px] text-zinc-200 focus:border-white/[0.28] focus:outline-none"
              >
                <option value="adult">Adult</option>
                <option value="elderly">Elderly</option>
                <option value="child">Child</option>
                <option value="pet">Pet</option>
              </select>
              <input
                type="number"
                min="0"
                max="120"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="h-10 rounded-lg border border-white/[0.10] bg-[#09090B] px-3 font-mono-data text-[13px] text-zinc-200 focus:border-white/[0.28] focus:outline-none"
              />
            </div>
            <input
              type="text"
              placeholder="Medicine or mobility note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="h-10 w-full rounded-lg border border-white/[0.10] bg-[#09090B] px-3 text-[13.5px] text-white placeholder:text-zinc-600 focus:border-white/[0.28] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-zinc-100 text-[13.5px] font-semibold text-zinc-950 transition-colors hover:bg-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add member
            </button>
          </form>
        </SpotlightCard>
      </div>
    </div>
  );
};

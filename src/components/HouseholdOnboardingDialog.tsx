import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Plus, Trash2, Users } from 'lucide-react';
import { HouseholdMember, HouseholdProfile, MemberRole, MobilityLevel, SupplyItem } from '../lib/types';
import { buildDefaultSupplies } from '../data/presets';

interface HouseholdOnboardingDialogProps {
  open: boolean;
  initialName: string;
  baseProfile: HouseholdProfile;
  onComplete: (profile: HouseholdProfile, supplies: SupplyItem[], displayName: string) => void;
  onSkip: () => void;
}

const MOBILITY_OPTIONS: { value: MobilityLevel; label: string; note: string }[] = [
  { value: 'independent', label: 'Independent', note: 'Can use stairs normally' },
  { value: 'limited', label: 'Limited', note: 'Walker, cane, or slow stairs' },
  { value: 'wheelchair', label: 'Wheelchair', note: 'Needs step-free route' },
];

export const HouseholdOnboardingDialog: React.FC<HouseholdOnboardingDialogProps> = ({
  open,
  initialName,
  baseProfile,
  onComplete,
  onSkip,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [name, setName] = useState(initialName);
  const [age, setAge] = useState('');
  const [livingAlone, setLivingAlone] = useState(false);
  const [hasPets, setHasPets] = useState(false);
  const [mobilityLevel, setMobilityLevel] = useState<MobilityLevel>('independent');
  const [medicalConditions, setMedicalConditions] = useState('');
  const [mobilityNotes, setMobilityNotes] = useState('');
  const [extraMembers, setExtraMembers] = useState<HouseholdMember[]>([]);
  const [mName, setMName] = useState('');
  const [mRole, setMRole] = useState<MemberRole>('adult');
  const [mAge, setMAge] = useState('');
  const [mNote, setMNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setStep(0);
      setName(initialName);
      setAge(baseProfile.age > 0 ? String(baseProfile.age) : '');
      setLivingAlone(Boolean(baseProfile.livingAlone));
      setHasPets(Boolean(baseProfile.hasPets));
      setMobilityLevel(baseProfile.mobilityLevel || 'independent');
      setMedicalConditions(baseProfile.medicalConditions || '');
      setMobilityNotes(baseProfile.mobilityNotes || '');
      setExtraMembers([]);
      setError('');
    }
  }, [open, initialName, baseProfile]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  const handleAddExtra = () => {
    const clean = mName.trim();
    if (!clean) return;
    const role: MemberRole = mRole;
    setExtraMembers((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: clean,
        role,
        age: Math.max(0, Math.min(120, Number(mAge) || 0)),
        note: mNote.trim(),
        status: 'pending',
        updatedAt: new Date().toISOString(),
      },
    ]);
    if (role === 'pet') setHasPets(true);
    setMName('');
    setMAge('');
    setMNote('');
  };

  const handleNext = () => {
    setError('');
    if (step === 0) {
      if (!name.trim()) {
        setError('Enter your name to continue.');
        return;
      }
      const nAge = Number(age);
      if (age && (Number.isNaN(nAge) || nAge < 1 || nAge > 120)) {
        setError('Enter an age between 1 and 120.');
        return;
      }
      setStep(1);
    } else if (step === 1) {
      setStep(2);
    } else {
      const now = new Date().toISOString();
      const parsedAge = Math.max(0, Math.min(120, Number(age) || 0));
      const selfMember: HouseholdMember = {
        id: 'self',
        name: name.trim(),
        role: 'self',
        age: parsedAge,
        note: medicalConditions.trim() || 'Primary household contact',
        status: 'safe',
        updatedAt: now,
      };
      const finalMembers = [selfMember, ...extraMembers];
      const nextProfile: HouseholdProfile = {
        ...baseProfile,
        name: name.trim(),
        age: parsedAge,
        livingAlone: livingAlone && extraMembers.length === 0,
        hasPets: hasPets || extraMembers.some((m) => m.role === 'pet'),
        mobilityLevel,
        medicalConditions: medicalConditions.trim(),
        mobilityNotes: mobilityNotes.trim(),
        members: finalMembers,
        onboardingCompleted: true,
        lastStockCheck: now,
      };
      const nextSupplies = buildDefaultSupplies(nextProfile);
      onComplete(nextProfile, nextSupplies, name.trim());
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="clear-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onSkip();
      }}
      aria-labelledby="onboarding-title"
    >
      <div className="max-h-[90vh] overflow-y-auto p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono-data text-[11px] uppercase tracking-wider text-[#2DD4BF]">
              Step {step + 1} of 3 · Your personal profile
            </p>
            <h2 id="onboarding-title" className="text-[19px] font-semibold text-[#FAFAFA] mt-1">
              {step === 0
                ? 'Tell us about yourself'
                : step === 1
                ? 'Mobility and medical needs'
                : 'Add household members or pets'}
            </h2>
            <p className="text-[12.5px] text-[#71717A] mt-0.5">
              Saved privately to your Supabase account. No demo names or sample family members are added.
            </p>
          </div>
        </div>

        <div className="h-1 w-full rounded-full bg-white/[0.08] overflow-hidden">
          <div
            className="h-full bg-[#2DD4BF] transition-all duration-300"
            style={{ width: `${((step + 1) / 3) * 100}%` }}
          />
        </div>

        {step === 0 && (
          <div className="space-y-4">
            <div>
              <label className="block text-[12px] font-medium text-[#A1A1AA] mb-1">Your Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-white/[0.10] bg-[#09090B] px-3.5 py-2.5 text-[14px] text-[#FAFAFA] placeholder:text-[#71717A]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#A1A1AA] mb-1">Your Age</label>
              <input
                type="number"
                min={1}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g. 26"
                className="w-full rounded-xl border border-white/[0.10] bg-[#09090B] px-3.5 py-2.5 text-[14px] font-mono-data text-[#FAFAFA] placeholder:text-[#71717A]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="flex items-center gap-2.5 h-11 rounded-xl border border-white/[0.08] bg-[#161618] px-3.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={livingAlone}
                  onChange={(e) => setLivingAlone(e.target.checked)}
                  className="h-4 w-4 accent-[#2DD4BF]"
                />
                <span className="text-[13px] font-medium text-[#FAFAFA]">I live alone</span>
              </label>
              <label className="flex items-center gap-2.5 h-11 rounded-xl border border-white/[0.08] bg-[#161618] px-3.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasPets}
                  onChange={(e) => setHasPets(e.target.checked)}
                  className="h-4 w-4 accent-[#2DD4BF]"
                />
                <span className="text-[13px] font-medium text-[#FAFAFA]">I have pets</span>
              </label>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {MOBILITY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setMobilityLevel(opt.value)}
                  className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                    mobilityLevel === opt.value
                      ? 'border-[#2DD4BF] bg-[#2DD4BF]/12 text-[#FAFAFA]'
                      : 'border-white/[0.08] bg-[#161618] text-[#E4E4E7] hover:border-white/[0.18]'
                  }`}
                >
                  <div className="text-[13px] font-semibold">{opt.label}</div>
                  <div className="text-[11px] text-[#71717A] mt-0.5">{opt.note}</div>
                </button>
              ))}
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#A1A1AA] mb-1">
                Medical conditions or daily medications (optional)
              </label>
              <input
                type="text"
                value={medicalConditions}
                onChange={(e) => setMedicalConditions(e.target.value)}
                placeholder="e.g. Asthma inhaler, insulin, heart medication"
                className="w-full rounded-xl border border-white/[0.10] bg-[#09090B] px-3.5 py-2.5 text-[13.5px] text-[#FAFAFA] placeholder:text-[#71717A]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#A1A1AA] mb-1">
                Mobility or evacuation notes (optional)
              </label>
              <textarea
                rows={2}
                value={mobilityNotes}
                onChange={(e) => setMobilityNotes(e.target.value)}
                placeholder="e.g. Ground floor apartment, needs elevator alternative"
                className="w-full rounded-xl border border-white/[0.10] bg-[#09090B] px-3.5 py-2 text-[13.5px] text-[#FAFAFA] placeholder:text-[#71717A] resize-none"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="rounded-xl border border-white/[0.08] bg-[#161618] p-3 text-[12.5px] text-[#A1A1AA] flex items-center gap-2.5">
              <Users className="h-4 w-4 text-[#2DD4BF] shrink-0" />
              <span>
                <strong className="text-[#FAFAFA]">{name.trim() || 'You'}</strong> will be added as your primary contact. Add any real family members or pets below, or save right away.
              </span>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-[#09090B]/60 p-3.5 space-y-2.5">
              <input
                type="text"
                value={mName}
                onChange={(e) => setMName(e.target.value)}
                placeholder="Member or pet name"
                className="w-full rounded-lg border border-white/[0.10] bg-[#09090B] px-3 py-2 text-[13.5px] text-[#FAFAFA] placeholder:text-[#71717A]"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={mRole}
                  onChange={(e) => setMRole(e.target.value as MemberRole)}
                  className="rounded-lg border border-white/[0.10] bg-[#09090B] px-3 py-2 text-[13px] text-[#FAFAFA]"
                >
                  <option value="adult">Adult</option>
                  <option value="elderly">Elderly</option>
                  <option value="child">Child</option>
                  <option value="pet">Pet</option>
                </select>
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={mAge}
                  onChange={(e) => setMAge(e.target.value)}
                  placeholder="Age"
                  className="rounded-lg border border-white/[0.10] bg-[#09090B] px-3 py-2 text-[13px] font-mono-data text-[#FAFAFA] placeholder:text-[#71717A]"
                />
              </div>
              <input
                type="text"
                value={mNote}
                onChange={(e) => setMNote(e.target.value)}
                placeholder="Medicine or care note (optional)"
                className="w-full rounded-lg border border-white/[0.10] bg-[#09090B] px-3 py-2 text-[13px] text-[#FAFAFA] placeholder:text-[#71717A]"
              />
              <button
                type="button"
                onClick={handleAddExtra}
                className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-white/[0.14] bg-[#161618] text-[13px] font-medium text-[#FAFAFA] hover:border-white/[0.26] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add member
              </button>
            </div>

            {extraMembers.length > 0 && (
              <div className="divide-y divide-white/[0.08] rounded-xl border border-white/[0.08] bg-[#161618]">
                {extraMembers.map((m) => (
                  <div key={m.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-medium text-[#FAFAFA] truncate">
                        {m.name} <span className="text-[11.5px] text-[#71717A]">{m.role} · {m.age}y</span>
                      </p>
                      {m.note && <p className="text-[11.5px] text-[#A1A1AA] truncate">{m.note}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => setExtraMembers((prev) => prev.filter((x) => x.id !== m.id))}
                      aria-label={`Remove ${m.name}`}
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {error && <p className="text-[12.5px] text-[#EF4444]">{error}</p>}

        <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/[0.08]">
          <button
            type="button"
            onClick={onSkip}
            className="text-[12.5px] font-medium text-[#71717A] hover:text-[#FAFAFA] cursor-pointer px-2 py-2"
          >
            Skip for now
          </button>

          <div className="flex items-center gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s === 2 ? 1 : 0))}
                className="inline-flex h-10 items-center gap-1 rounded-xl border border-white/[0.10] px-3.5 text-[13px] font-medium text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back
              </button>
            )}
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#FAFAFA] px-4 text-[13px] font-semibold text-[#09090B] hover:bg-white cursor-pointer"
            >
              {step === 2 ? (
                <>
                  <Check className="h-4 w-4" /> Save profile to cloud
                </>
              ) : (
                <>
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
};

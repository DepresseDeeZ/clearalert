import React, { useEffect, useRef } from 'react';
import { X, MapPin, Globe } from 'lucide-react';
import { CityPreset, HouseholdProfile, Language } from '../lib/types';
import { LANGUAGE_OPTIONS } from '../lib/i18n';

interface ProfileDialogProps {
  open: boolean;
  onClose: () => void;
  profile: HouseholdProfile;
  language: Language;
  cities: CityPreset[];
  onSave: (updates: Partial<HouseholdProfile>, newLang: Language) => void;
}

export const ProfileDialog: React.FC<ProfileDialogProps> = ({
  open,
  onClose,
  profile,
  language,
  cities,
  onSave,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [cityId, setCityId] = React.useState(profile.cityId);
  const [age, setAge] = React.useState(String(profile.age));
  const [hasPets, setHasPets] = React.useState(profile.hasPets);
  const [mobilityNotes, setMobilityNotes] = React.useState(profile.mobilityNotes);
  const [lang, setLang] = React.useState<Language>(language);

  useEffect(() => {
    setCityId(profile.cityId);
    setAge(String(profile.age));
    setHasPets(profile.hasPets);
    setMobilityNotes(profile.mobilityNotes);
    setLang(language);
  }, [profile, language, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenCity = cities.find((c) => c.id === cityId) || cities[0];
    onSave(
      {
        cityId: chosenCity.id,
        city: `${chosenCity.name}, ${chosenCity.country}`,
        age: Number(age) || 26,
        hasPets,
        mobilityNotes,
      },
      lang
    );
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="clear-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={handleBackdropClick}
      aria-labelledby="profile-dialog-title"
    >
      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="profile-dialog-title" className="text-lg font-bold text-[var(--ink-primary)]">
              Household &amp; Alert Profile
            </h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              Set once. ClearAlert tailors every warning, route, and voice message to your home.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile dialog"
            className="h-8 w-8 rounded-lg border border-[var(--border-subtle)] flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
              <MapPin className="h-3.5 w-3.5" /> Region / City (Official Source)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {cities.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCityId(c.id)}
                  className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                    cityId === c.id
                      ? 'border-zinc-100 bg-zinc-100 text-zinc-950'
                      : 'border-white/[0.08] bg-[#09090B] text-zinc-200 hover:border-white/[0.20]'
                  }`}
                >
                  <div className="text-sm font-semibold">{c.name}</div>
                  <div className={`text-[11px] ${cityId === c.id ? 'text-zinc-600' : 'text-zinc-500'}`}>
                    {c.country} ({c.countryCode})
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
              <Globe className="h-3.5 w-3.5" /> Preferred Language (Text &amp; Voice)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {LANGUAGE_OPTIONS.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLang(l.code)}
                  className={`rounded-xl border py-2.5 text-center text-sm font-semibold cursor-pointer transition-colors ${
                    lang === l.code
                      ? 'border-white/25 bg-zinc-100 text-zinc-950'
                      : 'border-white/[0.08] bg-[#09090B] text-zinc-300 hover:border-white/[0.20]'
                  }`}
                >
                  {l.native}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">Your Age</label>
              <input
                type="number"
                min={1}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm font-mono-data"
              />
            </div>
            <label className="flex items-center gap-2.5 self-end rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={hasPets}
                onChange={(e) => setHasPets(e.target.checked)}
                className="h-4 w-4 accent-[#0D7A5F]"
              />
              <span className="text-sm font-medium text-[var(--ink-primary)]">Pets at home</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
              Mobility / Care Notes
            </label>
            <textarea
              rows={2}
              value={mobilityNotes}
              onChange={(e) => setMobilityNotes(e.target.value)}
              placeholder="e.g., Elderly parent uses walker on ground floor"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)] resize-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-zinc-100 text-zinc-950 px-5 py-2 text-sm font-semibold hover:bg-white cursor-pointer"
          >
            Save &amp; Personalize
          </button>
        </div>
      </form>
    </dialog>
  );
};

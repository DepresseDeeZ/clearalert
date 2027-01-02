import React, { useEffect, useMemo, useRef } from 'react';
import { Globe, LocateFixed, MapPin, Search, UserCheck, X } from 'lucide-react';
import { CityPreset, HouseholdProfile, Language, MobilityLevel } from '../lib/types';
import { LANGUAGE_OPTIONS } from '../lib/i18n';
import { detectBrowserLocation } from '../lib/webGeo';

interface ProfileDialogProps {
  open: boolean;
  onClose: () => void;
  profile: HouseholdProfile;
  language: Language;
  cities: CityPreset[];
  onSave: (updates: Partial<HouseholdProfile>, newLang: Language) => void;
}

const MOBILITY_OPTIONS: { value: MobilityLevel; label: string; note: string }[] = [
  { value: 'independent', label: 'Independent', note: 'Can use stairs quickly' },
  { value: 'limited', label: 'Limited', note: 'Walker, cane, or slow stairs' },
  { value: 'wheelchair', label: 'Wheelchair', note: 'Requires step-free route' },
];

export const ProfileDialog: React.FC<ProfileDialogProps> = ({
  open,
  onClose,
  profile,
  language,
  cities,
  onSave,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [name, setName] = React.useState(profile.name || '');
  const [cityId, setCityId] = React.useState(profile.cityId);
  const [age, setAge] = React.useState(profile.age > 0 ? String(profile.age) : '');
  const [hasPets, setHasPets] = React.useState(profile.hasPets);
  const [livingAlone, setLivingAlone] = React.useState(Boolean(profile.livingAlone));
  const [mobilityLevel, setMobilityLevel] = React.useState<MobilityLevel>(
    profile.mobilityLevel || 'independent'
  );
  const [medicalConditions, setMedicalConditions] = React.useState(profile.medicalConditions || '');
  const [mobilityNotes, setMobilityNotes] = React.useState(profile.mobilityNotes);
  const [lang, setLang] = React.useState<Language>(language);
  const [langQuery, setLangQuery] = React.useState('');
  const [customLocation, setCustomLocation] = React.useState<CityPreset | undefined>(profile.customLocation);
  const [locating, setLocating] = React.useState(false);
  const [gpsError, setGpsError] = React.useState('');

  const filteredLanguages = useMemo(() => {
    const q = langQuery.trim().toLowerCase();
    if (!q) return LANGUAGE_OPTIONS;
    return LANGUAGE_OPTIONS.filter(
      (l) =>
        l.label.toLowerCase().includes(q) ||
        l.native.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    );
  }, [langQuery]);

  useEffect(() => {
    setName(profile.name || '');
    setCityId(profile.cityId);
    setAge(profile.age > 0 ? String(profile.age) : '');
    setHasPets(profile.hasPets);
    setLivingAlone(Boolean(profile.livingAlone));
    setMobilityLevel(profile.mobilityLevel || 'independent');
    setMedicalConditions(profile.medicalConditions || '');
    setMobilityNotes(profile.mobilityNotes);
    setLang(language);
    setCustomLocation(profile.customLocation);
    setGpsError('');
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

  const handleUseGps = async () => {
    setGpsError('');
    setLocating(true);
    const res = await detectBrowserLocation();
    setLocating(false);
    if (res.ok) {
      setCustomLocation(res.city);
      setCityId('gps-current');
    } else {
      setGpsError(res.error);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isGps = cityId === 'gps-current' && Boolean(customLocation);
    const chosenCity = isGps ? customLocation! : (cities.find((c) => c.id === cityId) || cities[0]);
    onSave(
      {
        name: name.trim(),
        cityId: chosenCity.id,
        city: chosenCity.name === chosenCity.country ? chosenCity.country : `${chosenCity.name}, ${chosenCity.country}`,
        age: Number(age) > 0 ? Number(age) : 0,
        hasPets,
        livingAlone,
        mobilityLevel,
        medicalConditions: medicalConditions.trim(),
        mobilityNotes: mobilityNotes.trim(),
        customLocation: isGps ? chosenCity : undefined,
        locationManual: !isGps,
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
      <form onSubmit={handleSubmit} className="max-h-[90vh] overflow-y-auto p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="profile-dialog-title" className="text-[18px] font-semibold text-[#FAFAFA]">
              Household Profile
            </h2>
            <p className="text-[12.5px] text-[#71717A] mt-0.5">
              Gemini tailors every step, member note, and voice script to your home.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile dialog"
            className="h-8 w-8 rounded-lg border border-white/[0.10] flex items-center justify-center text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          {/* City / Official Source */}
          <div>
            <label className="flex items-center gap-1.5 text-[12px] font-medium text-[#A1A1AA] mb-2">
              <MapPin className="h-3.5 w-3.5" /> Region &amp; Official Alert Feed
            </label>
            <button
              type="button"
              onClick={handleUseGps}
              disabled={locating}
              className={`mb-2 w-full rounded-xl border p-3 flex items-center justify-between text-left transition-colors cursor-pointer disabled:opacity-60 ${
                cityId === 'gps-current'
                  ? 'border-[#2DD4BF] bg-[#2DD4BF]/12 text-[var(--ink-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <span className="flex items-center gap-2">
                <LocateFixed className="h-4 w-4 text-[#2DD4BF]" />
                <span>
                  <span className="block text-[13px] font-semibold">
                    {locating ? 'Detecting live GPS location...' : 'Use my live GPS location'}
                  </span>
                  <span className="block font-mono-data text-[11px] text-[var(--ink-muted)]">
                    {customLocation
                      ? `${customLocation.name}, ${customLocation.countryCode} · ${customLocation.emergencyNumbers[0].number}`
                      : 'Automatically sets local alerts, weather, news, and emergency number'}
                  </span>
                </span>
              </span>
              {cityId === 'gps-current' && (
                <span className="font-mono-data text-[10.5px] font-semibold text-[#2DD4BF]">ACTIVE</span>
              )}
            </button>
            {gpsError && (
              <p className="mb-2 text-[11.5px] text-[#F59E0B]">{gpsError}</p>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {cities.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setCityId(c.id);
                    setGpsError('');
                  }}
                  className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                    cityId === c.id
                      ? 'border-[#FAFAFA] bg-[#FAFAFA] text-[#09090B]'
                      : 'border-white/[0.08] bg-[#161618] text-[#FAFAFA] hover:border-white/[0.18]'
                  }`}
                >
                  <div className="text-[13.5px] font-semibold">{c.name}</div>
                  <div
                    className={`font-mono-data text-[11px] ${
                      cityId === c.id ? 'text-zinc-600' : 'text-[#71717A]'
                    }`}
                  >
                    {c.countryCode} · {c.emergencyNumbers[0].number}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Language (20 global voices) */}
          <div>
            <label className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--ink-secondary)] mb-2">
              <Globe className="h-3.5 w-3.5" /> Language (20 global text &amp; voice packs)
            </label>
            <div className="relative mb-2">
              <Search className="h-3.5 w-3.5 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={langQuery}
                onChange={(e) => setLangQuery(e.target.value)}
                placeholder="Search Japanese, Spanish, Hindi, Arabic..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-9 pr-3 py-2 text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 max-h-40 overflow-y-auto pr-1">
              {filteredLanguages.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLang(l.code)}
                  className={`rounded-xl border px-2 py-2 text-left cursor-pointer transition-colors ${
                    lang === l.code
                      ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="text-[12.5px] font-semibold truncate">{l.native}</div>
                  <div className={`text-[10.5px] ${lang === l.code ? 'opacity-80' : 'text-[var(--ink-muted)]'}`}>
                    {l.code.toUpperCase()} · {l.label}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Mobility Level */}
          <div>
            <label className="flex items-center gap-1.5 text-[12px] font-medium text-[#A1A1AA] mb-2">
              <UserCheck className="h-3.5 w-3.5" /> Household Mobility Level
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {MOBILITY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setMobilityLevel(opt.value)}
                  className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                    mobilityLevel === opt.value
                      ? 'border-[#818CF8]/60 bg-[#818CF8]/12 text-[#FAFAFA]'
                      : 'border-white/[0.08] bg-[#161618] text-[#E4E4E7] hover:border-white/[0.16]'
                  }`}
                >
                  <div className="text-[13px] font-semibold">{opt.label}</div>
                  <div className="text-[11px] text-[#71717A] mt-0.5">{opt.note}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="block text-[12px] font-medium text-[#A1A1AA] mb-1">Your Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3.5 py-2 text-[13.5px] text-[#FAFAFA] placeholder:text-[#71717A]"
            />
          </div>

          {/* Age + Living Alone + Pets */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[12px] font-medium text-[#A1A1AA] mb-1">Your Age</label>
              <input
                type="number"
                min={1}
                max={120}
                value={age}
                placeholder="Age"
                onChange={(e) => setAge(e.target.value)}
                className="w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 text-[13.5px] font-mono-data text-[#FAFAFA]"
              />
            </div>
            <label className="flex items-center gap-2.5 self-end h-10 rounded-xl border border-white/[0.08] bg-[#161618] px-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={hasPets}
                onChange={(e) => setHasPets(e.target.checked)}
                className="h-4 w-4 accent-[#2DD4BF]"
              />
              <span className="text-[13px] font-medium text-[#FAFAFA]">Pets at home</span>
            </label>
            <label className="flex items-center gap-2.5 self-end h-10 rounded-xl border border-white/[0.08] bg-[#161618] px-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={livingAlone}
                onChange={(e) => setLivingAlone(e.target.checked)}
                className="h-4 w-4 accent-[#2DD4BF]"
              />
              <span className="text-[13px] font-medium text-[#FAFAFA]">Living alone</span>
            </label>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#A1A1AA] mb-1">
              Medical Conditions / Essential Medications
            </label>
            <input
              type="text"
              value={medicalConditions}
              onChange={(e) => setMedicalConditions(e.target.value)}
              placeholder="e.g., Insulin refrigeration, asthma inhaler, heart medication"
              className="w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3.5 py-2 text-[13.5px] text-[#FAFAFA] placeholder:text-[#71717A]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#A1A1AA] mb-1">
              Mobility &amp; Care Notes
            </label>
            <textarea
              rows={2}
              value={mobilityNotes}
              onChange={(e) => setMobilityNotes(e.target.value)}
              placeholder="e.g., Elderly parent uses walker on ground floor"
              className="w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3.5 py-2 text-[13.5px] text-[#FAFAFA] placeholder:text-[#71717A] resize-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-white/[0.08]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/[0.10] px-4 py-2 text-[13px] font-medium text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-[#FAFAFA] text-[#09090B] px-5 py-2 text-[13px] font-semibold hover:bg-white cursor-pointer"
          >
            Save &amp; Personalize
          </button>
        </div>
      </form>
    </dialog>
  );
};

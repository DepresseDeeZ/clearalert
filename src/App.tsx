import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Bell,
  BookOpen,
  MapPin,
  Package,
  Settings2,
  Users,
} from 'lucide-react';
import {
  buildDefaultSupplies,
  buildDemoPlan,
  CITY_PRESETS,
  DEFAULT_PROFILE,
  getOfficialAlert,
} from './data/presets';
import {
  CheckInStatus,
  ClearAlertPlan,
  HazardScenarioId,
  HouseholdProfile,
  Language,
  LiveHazardTelemetry,
  MemberRole,
  PhotoAuditResult,
  Shelter,
  SupplyItem,
} from './lib/types';
import { LANGUAGE_OPTIONS, UI_COPY } from './lib/i18n';
import { AlertCommandView } from './components/AlertCommandView';
import { SafeMapView } from './components/SafeMapView';
import { SuppliesView } from './components/SuppliesView';
import { MonitorView } from './components/MonitorView';
import { FamilyView } from './components/FamilyView';
import { GuidesView } from './components/GuidesView';
import { ProfileDialog } from './components/ProfileDialog';
import { LandingPage } from './components/LandingPage';
import { MovingTabs } from './components/ui/AceternityPrimitives';

type TabId = 'alert' | 'map' | 'supplies' | 'monitor' | 'guides' | 'family';

const STORAGE_KEY = 'clearalert_state_v1';

function loadSavedState(): {
  profile?: HouseholdProfile;
  language?: Language;
  supplies?: SupplyItem[];
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function App() {
  const initial = useMemo(() => loadSavedState(), []);
  const [profile, setProfile] = useState<HouseholdProfile>(initial.profile || DEFAULT_PROFILE);
  const [language, setLanguage] = useState<Language>(initial.language || 'en');
  const [showLanding, setShowLanding] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<TabId>('alert');
  const [scenario, setScenario] = useState<HazardScenarioId>('flood');
  const [profileOpen, setProfileOpen] = useState(false);

  const [supplies, setSupplies] = useState<SupplyItem[]>(
    initial.supplies || buildDefaultSupplies(initial.profile || DEFAULT_PROFILE)
  );
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [geminiConfigured, setGeminiConfigured] = useState(false);

  const city = useMemo(
    () => CITY_PRESETS.find((c) => c.id === profile.cityId) || CITY_PRESETS[0],
    [profile.cityId]
  );

  const officialAlert = useMemo(() => getOfficialAlert(scenario, city), [scenario, city]);
  const [plan, setPlan] = useState<ClearAlertPlan>(() =>
    buildDemoPlan(officialAlert, profile, language)
  );
  const [loadingPlan, setLoadingPlan] = useState(false);

  const [telemetry, setTelemetry] = useState<LiveHazardTelemetry | null>(null);
  const [loadingTelemetry, setLoadingTelemetry] = useState(false);

  const [shelters, setShelters] = useState<Shelter[]>([]);
  const [shelterSource, setShelterSource] = useState('Loading…');
  const [loadingShelters, setLoadingShelters] = useState(false);

  // Persist user profile, language, and supply sheet locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ profile, language, supplies }));
    } catch {
      // ignore storage quota errors
    }
  }, [profile, language, supplies]);

  // Check backend health / Gemini API availability
  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setGeminiConfigured(Boolean(d.geminiConfigured)))
      .catch(() => setGeminiConfigured(false));
  }, []);

  const fetchTelemetry = useCallback(async () => {
    setLoadingTelemetry(true);
    try {
      const resp = await fetch(
        `/api/live-hazards?lat=${city.lat}&lon=${city.lon}&city=${encodeURIComponent(city.name)}`
      );
      if (resp.ok) {
        const data = await resp.json();
        setTelemetry(data);
      }
    } catch {
      // leave previous telemetry if offline
    } finally {
      setLoadingTelemetry(false);
    }
  }, [city.lat, city.lon, city.name]);

  const fetchShelters = useCallback(async () => {
    setLoadingShelters(true);
    try {
      const resp = await fetch(
        `/api/shelters?lat=${city.lat}&lon=${city.lon}&cityId=${city.id}`
      );
      if (resp.ok) {
        const data = await resp.json();
        setShelters(data.shelters || []);
        setShelterSource(data.source || 'Verified Directory');
      }
    } catch {
      setShelterSource('Offline');
    } finally {
      setLoadingShelters(false);
    }
  }, [city.lat, city.lon, city.id]);

  useEffect(() => {
    fetchTelemetry();
    fetchShelters();
  }, [fetchTelemetry, fetchShelters]);

  const translateAlertWithGemini = useCallback(
    async (forceDemoFallback = false) => {
      const fallback = buildDemoPlan(officialAlert, profile, language);
      if (!geminiConfigured && !forceDemoFallback) {
        setPlan(fallback);
        return;
      }
      setLoadingPlan(true);
      try {
        const resp = await fetch('/api/translate-alert', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ alert: officialAlert, profile, language }),
        });
        const data = await resp.json();
        if (data.mode === 'live-gemini' && data.result) {
          setPlan({
            ...data.result,
            mode: 'live-gemini',
            model: data.model || 'gemini-helium',
          });
        } else {
          setPlan(fallback);
        }
      } catch {
        setPlan(fallback);
      } finally {
        setLoadingPlan(false);
      }
    },
    [officialAlert, profile, language, geminiConfigured]
  );

  useEffect(() => {
    setPlan(buildDemoPlan(officialAlert, profile, language));
    setCheckedSteps({});
    if (geminiConfigured) {
      translateAlertWithGemini(true);
    }
  }, [scenario, language, city.id, geminiConfigured]);

  const copy = UI_COPY[language];

  const handleUpdateQty = (id: string, delta: number) => {
    setSupplies((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, have: Math.max(0, item.have + delta) } : item
      )
    );
  };

  const handleApplyDetected = (items: PhotoAuditResult['detected']) => {
    setSupplies((prev) => {
      const next = [...prev];
      items.forEach((d) => {
        const existingIdx = next.findIndex((s) => s.category === d.category);
        if (existingIdx >= 0) {
          next[existingIdx] = { ...next[existingIdx], have: d.estimatedQty };
        }
      });
      return next;
    });
    setProfile((p) => ({ ...p, lastStockCheck: new Date().toISOString() }));
  };

  const handleSetMemberStatus = (id: string, status: CheckInStatus) => {
    setProfile((p) => ({
      ...p,
      members: p.members.map((m) =>
        m.id === id ? { ...m, status, updatedAt: new Date().toISOString() } : m
      ),
    }));
  };

  const handleAddMember = (name: string, role: MemberRole, age: number, note: string) => {
    setProfile((p) => ({
      ...p,
      hasPets: p.hasPets || role === 'pet',
      members: [
        ...p.members,
        {
          id: `m-${Date.now()}`,
          name,
          role,
          age,
          note,
          status: 'pending',
          updatedAt: new Date().toISOString(),
        },
      ],
    }));
  };

  const handleRemoveMember = (id: string) => {
    setProfile((p) => ({
      ...p,
      members: p.members.filter((m) => m.id !== id),
    }));
  };

  const handleSaveProfile = (updates: Partial<HouseholdProfile>, newLang: Language) => {
    setProfile((p) => {
      const merged = { ...p, ...updates };
      return merged;
    });
    setLanguage(newLang);
  };

  const navItems: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'alert', label: copy.tabs.alert, icon: <Bell className="h-4 w-4" /> },
    { id: 'map', label: copy.tabs.map, icon: <MapPin className="h-4 w-4" /> },
    { id: 'supplies', label: copy.tabs.supplies, icon: <Package className="h-4 w-4" /> },
    { id: 'monitor', label: 'Weather & News', icon: <Activity className="h-4 w-4" /> },
    { id: 'guides', label: 'Guides', icon: <BookOpen className="h-4 w-4" /> },
    { id: 'family', label: copy.tabs.family, icon: <Users className="h-4 w-4" /> },
  ];

  if (showLanding) {
    return (
      <LandingPage
        onLaunchApp={() => setShowLanding(false)}
        liveTemp={telemetry?.weather.temperatureC}
        liveWind={telemetry?.weather.windKmh}
        liveRain={telemetry?.weather.dailyRainMm}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#09090B] text-zinc-100">
      {/* Unified Aceternity Dark Command Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#09090B]/85 backdrop-blur-xl">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <button
            onClick={() => setShowLanding(true)}
            className="flex items-center gap-3 min-w-0 cursor-pointer text-left"
          >
            <img
              src="/logo.png"
              alt="ClearAlert mark"
              className="h-8 w-8 rounded-lg object-cover shrink-0 ring-1 ring-white/10"
            />
            <div className="min-w-0">
              <div className="flex items-baseline gap-2.5">
                <span className="font-semibold text-[15px] tracking-tight text-white">
                  ClearAlert
                </span>
                <span className="hidden sm:inline font-mono-data text-[11.5px] text-zinc-500">
                  {city.name}, {city.countryCode}
                </span>
              </div>
              <p className="hidden md:block text-[11.5px] text-zinc-500 truncate">
                {copy.tagline}
              </p>
            </div>
          </button>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              className="inline-flex rounded-lg border border-white/[0.08] bg-[#111113] p-0.5"
              role="group"
              aria-label="Language"
            >
              {LANGUAGE_OPTIONS.map((l) => (
                <button
                  key={l.code}
                  onClick={() => setLanguage(l.code)}
                  className={`rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-colors cursor-pointer ${
                    language === l.code
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {l.code.toUpperCase()}
                </button>
              ))}
            </div>

            <button
              onClick={() => setProfileOpen(true)}
              className="inline-flex h-8.5 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#111113] px-3 text-[12.5px] font-medium text-zinc-200 hover:border-white/[0.18] hover:text-white cursor-pointer transition-colors"
            >
              <Settings2 className="h-3.5 w-3.5 text-zinc-400" />
              <span className="hidden sm:inline">{copy.editProfile}</span>
              <span className="sm:hidden">{city.countryCode}</span>
            </button>
          </div>
        </div>

        {/* Aceternity layoutId Moving Tabs */}
        <div className="mx-auto max-w-6xl px-4 sm:px-6 pb-3 overflow-x-auto no-scrollbar">
          <MovingTabs
            items={navItems}
            activeId={activeTab}
            onChange={setActiveTab}
            layoutId="ca-web-main-tab"
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-5 sm:py-6">
        {activeTab === 'alert' && (
          <AlertCommandView
            alert={officialAlert}
            plan={plan}
            city={city}
            language={language}
            scenario={scenario}
            onScenarioChange={setScenario}
            onRefreshGemini={() => translateAlertWithGemini(true)}
            loadingPlan={loadingPlan}
            checkedSteps={checkedSteps}
            onToggleStep={(id) =>
              setCheckedSteps((prev) => ({ ...prev, [id]: !prev[id] }))
            }
            onResetSteps={() => setCheckedSteps({})}
            onOpenMap={() => setActiveTab('map')}
            geminiConfigured={geminiConfigured}
          />
        )}

        {activeTab === 'map' && (
          <SafeMapView
            city={city}
            alert={officialAlert}
            shelters={shelters}
            shelterSource={shelterSource}
            language={language}
            loading={loadingShelters}
          />
        )}

        {activeTab === 'supplies' && (
          <SuppliesView
            supplies={supplies}
            onUpdateQty={handleUpdateQty}
            onApplyDetected={handleApplyDetected}
            profile={profile}
            language={language}
            onMarkCheckedNow={() =>
              setProfile((p) => ({ ...p, lastStockCheck: new Date().toISOString() }))
            }
            onChangeInterval={(days) =>
              setProfile((p) => ({ ...p, checkIntervalDays: days }))
            }
          />
        )}

        {activeTab === 'monitor' && (
          <MonitorView
            city={city}
            telemetry={telemetry}
            loading={loadingTelemetry}
            onRefresh={fetchTelemetry}
          />
        )}

        {activeTab === 'guides' && <GuidesView />}

        {activeTab === 'family' && (
          <FamilyView
            members={profile.members}
            cityName={city.name}
            language={language}
            onSetStatus={handleSetMemberStatus}
            onAddMember={handleAddMember}
            onRemoveMember={handleRemoveMember}
          />
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-white/[0.08] bg-[#09090B] py-5 mt-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-zinc-500">
          <span>
            <strong className="font-medium text-zinc-300">ClearAlert</strong> · Official warnings only · Test simulations clearly labeled
          </span>
          <span>
            NOAA NWS · DWD BrightSky · UN/EC GDACS · USGS · Open-Meteo · Google Maps
          </span>
        </div>
      </footer>

      <ProfileDialog
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        profile={profile}
        language={language}
        cities={CITY_PRESETS}
        onSave={handleSaveProfile}
      />
    </div>
  );
}

export default App;

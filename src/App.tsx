import React, { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  Activity,
  Bell,
  BookOpen,
  Globe,
  HelpCircle,
  MapPin,
  Package,
  Settings2,
  User,
  Users,
  Wifi,
  WifiOff,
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
  GeminiEvidenceEntry,
  HazardScenarioId,
  HouseholdProfile,
  Language,
  LiveHazardTelemetry,
  MemberRole,
  OfficialAlert,
  PhotoAuditResult,
  Shelter,
  SupplyItem,
} from './lib/types';
import { apiUrl } from './lib/apiBase';
import { UI_COPY } from './lib/i18n';
import { countryToRegionalLang, getLanguageMeta } from './lib/languages';
import { detectBrowserLocation } from './lib/webGeo';
import { AlertCommandView } from './components/AlertCommandView';
import type { AuthUser } from './components/AuthDialog';
import { OnboardingTutorial } from './components/OnboardingTutorial';
import { LandingPage } from './components/LandingPage';
import { BlipAssistant } from './components/BlipAssistant';
import { ThemeRippleToggle } from './components/ui/ThemeRippleToggle';
import { MovingTabs } from './components/ui/AceternityPrimitives';
import { supabase } from './lib/supabase';
import { generateFamilyCode, loadUserCloudData, saveUserCloudState } from './lib/supabaseSync';

const SafeMapView = lazy(() => import('./components/SafeMapView').then((m) => ({ default: m.SafeMapView })));
const SuppliesView = lazy(() => import('./components/SuppliesView').then((m) => ({ default: m.SuppliesView })));
const MonitorView = lazy(() => import('./components/MonitorView').then((m) => ({ default: m.MonitorView })));
const FamilyView = lazy(() => import('./components/FamilyView').then((m) => ({ default: m.FamilyView })));
const GuidesView = lazy(() => import('./components/GuidesView').then((m) => ({ default: m.GuidesView })));
const ProfileDialog = lazy(() => import('./components/ProfileDialog').then((m) => ({ default: m.ProfileDialog })));
const AuthDialog = lazy(() => import('./components/AuthDialog').then((m) => ({ default: m.AuthDialog })));
const HouseholdOnboardingDialog = lazy(() =>
  import('./components/HouseholdOnboardingDialog').then((m) => ({ default: m.HouseholdOnboardingDialog }))
);

type TabId = 'alert' | 'map' | 'supplies' | 'monitor' | 'guides' | 'family';

const STORAGE_KEY = 'clearalert_state_v3';

interface SavedState {
  profile?: HouseholdProfile;
  language?: Language;
  familyCode?: string;
  supplies?: SupplyItem[];
  cachedAlert?: OfficialAlert;
  cachedPlan?: ClearAlertPlan;
  lastCachedAt?: string;
}

function loadSavedState(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as SavedState;
    if (parsed?.profile?.cityId === 'paderborn') {
      parsed.profile.cityId = 'germany';
      parsed.profile.city = 'Germany';
    }
    return parsed;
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
  const [feedMode, setFeedMode] = useState<'live' | 'simulation'>('simulation');
  const [scenario, setScenario] = useState<HazardScenarioId>('flood');
  const [profileOpen, setProfileOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem('clearalert_auth_token');
    } catch {
      return null;
    }
  });
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [supabaseUserId, setSupabaseUserId] = useState<string | null>(null);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [accountSyncStatus, setAccountSyncStatus] = useState<string>('Local only');
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [familyCode, setFamilyCode] = useState<string>(() => initial.familyCode || generateFamilyCode());
  const [familySyncStatus, setFamilySyncStatus] = useState<string>('Ready to sync');
  const [familySyncing, setFamilySyncing] = useState(false);

  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [lastCachedAt, setLastCachedAt] = useState<string | null>(initial.lastCachedAt || null);

  const [supplies, setSupplies] = useState<SupplyItem[]>(
    initial.supplies || buildDefaultSupplies(initial.profile || DEFAULT_PROFILE)
  );
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [geminiError, setGeminiError] = useState<string | null>(null);
  const [geminiEvidence, setGeminiEvidence] = useState<GeminiEvidenceEntry[]>([]);
  const [backendReachable, setBackendReachable] = useState<boolean>(true);

  const recordEvidence = useCallback((entry: Omit<GeminiEvidenceEntry, 'id' | 'timestamp'>) => {
    setGeminiEvidence((prev) => [
      { ...entry, id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, timestamp: new Date().toISOString() },
      ...prev,
    ].slice(0, 15));
  }, []);

  const [liveAlert, setLiveAlert] = useState<OfficialAlert | null>(null);
  const [liveAlertStatus, setLiveAlertStatus] = useState<string>('Ready to poll official feeds');
  const [loadingLiveAlert, setLoadingLiveAlert] = useState(false);

  const city = useMemo(() => {
    if (profile.cityId === 'gps-current' && profile.customLocation) {
      return profile.customLocation;
    }
    return CITY_PRESETS.find((c) => c.id === profile.cityId) || CITY_PRESETS[0];
  }, [profile.cityId, profile.customLocation]);

  // Auto-detect browser GPS location once on startup if user has not manually locked a preset
  useEffect(() => {
    if (profile.locationManual || profile.cityId === 'gps-current') return;
    let active = true;
    detectBrowserLocation().then((res) => {
      if (!active || !res.ok) return;
      const loc = res.city;
      setLiveAlert(null);
      setProfile((p) =>
        p.locationManual
          ? p
          : {
              ...p,
              cityId: 'gps-current',
              city: loc.name === loc.country ? loc.country : `${loc.name}, ${loc.country}`,
              customLocation: loc,
              locationManual: false,
            }
      );
    });
    return () => {
      active = false;
    };
  }, []);

  const simulationAlert = useMemo(() => getOfficialAlert(scenario, city), [scenario, city]);
  const activeAlert: OfficialAlert =
    feedMode === 'live' && liveAlert ? liveAlert : simulationAlert;

  const [plan, setPlan] = useState<ClearAlertPlan>(() =>
    initial.cachedPlan && feedMode === 'simulation'
      ? initial.cachedPlan
      : buildDemoPlan(simulationAlert, profile, language)
  );
  const [loadingPlan, setLoadingPlan] = useState(false);

  const [telemetry, setTelemetry] = useState<LiveHazardTelemetry | null>(null);
  const [loadingTelemetry, setLoadingTelemetry] = useState(false);

  const [shelters, setShelters] = useState<Shelter[]>([]);
  const [shelterSource, setShelterSource] = useState('Loading...');
  const [loadingShelters, setLoadingShelters] = useState(false);

  // Track connectivity for visible offline-first status
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Verify saved auth token & load synced profile/supplies on mount
  useEffect(() => {
    if (!authToken) return;
    fetch(apiUrl('/api/auth/me'), {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) {
          setAuthUser(d.user);
          if (d.user.familyCode) setFamilyCode(d.user.familyCode);
          if (d.user.profile) setProfile(d.user.profile);
          if (Array.isArray(d.user.supplies)) setSupplies(d.user.supplies);
          if (typeof d.user.language === 'string' && d.user.language.trim()) {
            setLanguage(getLanguageMeta(d.user.language).code);
          }
          setAccountSyncStatus('Synced with account');
        } else {
          localStorage.removeItem('clearalert_auth_token');
          setAuthToken(null);
        }
      })
      .catch(() => setAccountSyncStatus('Offline · using local copy'));
  }, [authToken]);

  // Auto-sync authenticated account changes
  useEffect(() => {
    if (!authToken || !authUser) return;
    const t = window.setTimeout(() => {
      fetch(apiUrl('/api/account/sync'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ profile, supplies, language }),
      })
        .then((r) => {
          if (r.ok) setAccountSyncStatus(`Synced ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
        })
        .catch(() => setAccountSyncStatus('Sync pending (offline)'));
    }, 900);
    return () => window.clearTimeout(t);
  }, [profile, supplies, language, authToken, authUser]);

  const syncFamilyRoom = useCallback(async (codeToUse: string, membersToPush?: typeof profile.members) => {
    setFamilySyncing(true);
    try {
      if (membersToPush) {
        const resp = await fetch(apiUrl(`/api/family/${encodeURIComponent(codeToUse)}/checkin`), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ members: membersToPush }),
        });
        if (resp.ok) {
          setFamilySyncStatus(`Synced ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
          return;
        }
      } else {
        const resp = await fetch(apiUrl(`/api/family/${encodeURIComponent(codeToUse)}`));
        if (resp.ok) {
          const data = await resp.json();
          if (Array.isArray(data.members) && data.members.length > 0) {
            setProfile((p) => ({ ...p, members: data.members }));
          }
          setFamilySyncStatus(
            data.updatedAt
              ? `Room updated ${new Date(data.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
              : 'Connected (empty room: tap Safe or Need help to publish)'
          );
          return;
        }
      }
      setFamilySyncStatus('Could not reach sync server (saved locally)');
    } catch {
      setFamilySyncStatus('Offline · changes saved on this device');
    } finally {
      setFamilySyncing(false);
    }
  }, []);

  // Listen to Supabase Google OAuth sessions & hydrate/onboard per-user cloud data
  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const handleSessionUser = async (u: {
      id: string;
      email?: string;
      user_metadata?: Record<string, unknown>;
    }) => {
      if (!active) return;
      const metaName = String(
        u.user_metadata?.full_name || u.user_metadata?.name || u.email?.split('@')[0] || 'User'
      );
      setSupabaseUserId(u.id);
      setAuthOpen(false);
      setShowLanding(false);

      const cloud = await loadUserCloudData(u.id);
      if (!active) return;

      if (cloud && cloud.onboardingCompleted) {
        setFamilyCode(cloud.familyCode);
        setLanguage(cloud.language);
        setProfile((p) => ({
          ...p,
          name: cloud.displayName || metaName,
          age: cloud.age,
          livingAlone: cloud.livingAlone,
          hasPets: cloud.hasPets,
          mobilityLevel: cloud.mobilityLevel,
          medicalConditions: cloud.medicalConditions,
          mobilityNotes: cloud.mobilityNotes,
          cityId: p.cityId === 'gps-current' ? p.cityId : cloud.cityId || p.cityId,
          city: p.cityId === 'gps-current' ? p.city : cloud.cityName || p.city,
          members: cloud.members,
          onboardingCompleted: true,
        }));
        if (cloud.supplies.length > 0) setSupplies(cloud.supplies);
        setAuthUser({
          id: u.id,
          email: u.email || '',
          displayName: cloud.displayName || metaName,
          familyCode: cloud.familyCode,
        });
        setAccountSyncStatus('Synced with Supabase');
        setOnboardingOpen(false);
      } else {
        const freshCode = cloud?.familyCode || generateFamilyCode();
        setFamilyCode(freshCode);
        setAuthUser({
          id: u.id,
          email: u.email || '',
          displayName: metaName,
          familyCode: freshCode,
        });
        setProfile((p) => ({
          ...DEFAULT_PROFILE,
          name: metaName,
          cityId: p.cityId === 'gps-current' ? p.cityId : 'germany',
          city: p.cityId === 'gps-current' ? p.city : 'Germany',
          customLocation: p.cityId === 'gps-current' ? p.customLocation : undefined,
          locationManual: p.locationManual,
          members: [],
          onboardingCompleted: false,
        }));
        setSupplies(buildDefaultSupplies(DEFAULT_PROFILE));
        setAccountSyncStatus('Complete your household profile');
        setOnboardingOpen(true);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      if (data?.session?.user) handleSessionUser(data.session.user);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        handleSessionUser(session.user);
      } else if (event === 'SIGNED_OUT') {
        setSupabaseUserId(null);
        setAuthUser(null);
        setOnboardingOpen(false);
        setProfile(DEFAULT_PROFILE);
        setSupplies(buildDefaultSupplies(DEFAULT_PROFILE));
        setFamilyCode(generateFamilyCode());
        setAccountSyncStatus('Signed out (local mode)');
      }
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Debounced Supabase cloud save after user completes onboarding
  useEffect(() => {
    if (!supabaseUserId || onboardingOpen || !profile.onboardingCompleted) return;
    const t = window.setTimeout(() => {
      saveUserCloudState(supabaseUserId, {
        displayName: profile.name || authUser?.displayName || 'User',
        language,
        familyCode,
        profile,
        supplies,
        onboardingCompleted: true,
      })
        .then((res) => {
          if (res.ok) {
            setAccountSyncStatus(
              `Synced to Supabase · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
            );
          }
        })
        .catch(() => setAccountSyncStatus('Sync pending (offline)'));
    }, 900);
    return () => window.clearTimeout(t);
  }, [supabaseUserId, onboardingOpen, profile, supplies, language, familyCode, authUser?.displayName]);

  // Show first-time tutorial once when entering Command Center (after household onboarding closes)
  useEffect(() => {
    if (showLanding || onboardingOpen) return;
    try {
      if (!localStorage.getItem('clearalert_tutorial_seen_v1')) {
        setTutorialOpen(true);
      }
    } catch {
      // ignore
    }
  }, [showLanding, onboardingOpen]);

  const handleCloseTutorial = () => {
    setTutorialOpen(false);
    try {
      localStorage.setItem('clearalert_tutorial_seen_v1', '1');
    } catch {
      // ignore
    }
  };

  // Persist user profile, language, supply sheet, latest alert, and plan offline
  useEffect(() => {
    try {
      const ts = new Date().toISOString();
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          profile,
          language,
          familyCode,
          supplies,
          cachedAlert: activeAlert,
          cachedPlan: plan,
          lastCachedAt: ts,
        })
      );
      setLastCachedAt(ts);
    } catch {
      // ignore quota errors
    }
  }, [profile, language, familyCode, supplies, activeAlert, plan]);

  // Check backend health / Gemini API availability
  useEffect(() => {
    fetch(apiUrl('/api/health'))
      .then((r) => {
        if (!r.ok) throw new Error('Backend unavailable');
        return r.json();
      })
      .then((d) => {
        setBackendReachable(true);
        setGeminiConfigured(Boolean(d.geminiConfigured));
      })
      .catch(() => {
        setBackendReachable(false);
        setGeminiConfigured(false);
      });
  }, []);

  const fetchTelemetry = useCallback(async () => {
    setLoadingTelemetry(true);
    try {
      const resp = await fetch(
        apiUrl(`/api/live-hazards?lat=${city.lat}&lon=${city.lon}&city=${encodeURIComponent(city.name)}`)
      );
      if (resp.ok) {
        const data = await resp.json();
        setTelemetry(data);
      } else {
        setTelemetry(null);
      }
    } catch {
      // keep previous telemetry cleanly marked stale
    } finally {
      setLoadingTelemetry(false);
    }
  }, [city.lat, city.lon, city.name]);

  const fetchShelters = useCallback(async () => {
    setLoadingShelters(true);
    try {
      const resp = await fetch(
        apiUrl(`/api/shelters?lat=${city.lat}&lon=${city.lon}`)
      );
      if (resp.ok) {
        const data = await resp.json();
        setShelters(Array.isArray(data.shelters) ? data.shelters : []);
        setShelterSource(data.source || 'Verified Directory');
      } else {
        setShelters([]);
        setShelterSource('Unavailable (live lookup failed)');
      }
    } catch {
      setShelters([]);
      setShelterSource('Offline (no verified facility list)');
    } finally {
      setLoadingShelters(false);
    }
  }, [city.lat, city.lon]);

  const fetchLiveOfficialAlert = useCallback(async () => {
    setLoadingLiveAlert(true);
    try {
      const resp = await fetch(
        apiUrl(`/api/official-alerts?lat=${city.lat}&lon=${city.lon}&city=${encodeURIComponent(city.name)}`)
      );
      if (resp.ok) {
        const data = await resp.json();
        const alerts = Array.isArray(data.alerts) ? data.alerts : [];
        if (alerts.length > 0) {
          const top = alerts[0];
          const sev: OfficialAlert['severity'] =
            String(top.severity || '').toLowerCase().includes('extreme') ||
            String(top.severity || '').toLowerCase().includes('severe')
              ? 'warning'
              : 'watch';
          setLiveAlert({
            id: String(top.id || 'live-0'),
            title: top.title || top.headline || top.headlineEn || top.event || `Official Alert: ${city.name}`,
            source: top.source || data.source || city.officialAgency,
            issuingAuthority: top.issuingAuthority || data.source || city.officialAgency,
            issuedAt: top.sent || top.onset || new Date().toISOString(),
            expiresAt: top.expires || undefined,
            areaDesc: top.areaDesc || data.location || city.name,
            severity: sev,
            isTest: false,
            countdownMinutes: 60,
            hazardRadiusMeters: 0,
            officialText: top.description || top.descriptionEn || top.headline || 'Official advisory active.',
            verifiedSourceUrl: top.url || city.agencyUrl,
            geometry: top.geometry || null,
            geometryPrecision: top.geometryPrecision || 'point-only',
          });
          setLiveAlertStatus(`${alerts.length} live alert(s) from ${data.source || city.officialAgency}`);
        } else {
          setLiveAlert({
            id: 'clear',
            title: `All Clear: ${city.name}`,
            source: data.source || city.officialAgency,
            issuingAuthority: data.source || city.officialAgency,
            issuedAt: new Date().toISOString(),
            severity: 'clear',
            isTest: false,
            countdownMinutes: 0,
            hazardRadiusMeters: 0,
            officialText: `No active official alerts returned by ${data.source || city.officialAgency} for ${city.name}.`,
            verifiedSourceUrl: city.agencyUrl,
            geometry: null,
            geometryPrecision: 'point-only',
          });
          setLiveAlertStatus(`No active warnings (${data.source || city.officialAgency})`);
        }
      } else {
        setLiveAlertStatus('Could not reach live agency feed');
      }
    } catch {
      setLiveAlertStatus('Offline · showing cached warning');
    } finally {
      setLoadingLiveAlert(false);
    }
  }, [city]);

  useEffect(() => {
    fetchTelemetry();
    fetchShelters();
    if (feedMode === 'live') {
      fetchLiveOfficialAlert();
    }
  }, [fetchTelemetry, fetchShelters, feedMode, fetchLiveOfficialAlert]);

  const translateAlertWithGemini = useCallback(
    async (forceCall = false) => {
      const fallback = buildDemoPlan(activeAlert, profile, language);
      setGeminiError(null);
      if (!geminiConfigured && !forceCall) {
        setPlan(fallback);
        return;
      }
      setLoadingPlan(true);
      try {
        const resp = await fetch(apiUrl('/api/translate-alert'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            alert: activeAlert,
            alertText: activeAlert.officialText,
            title: activeAlert.title,
            source: activeAlert.source,
            issuedAt: activeAlert.issuedAt,
            isTest: activeAlert.isTest,
            household: {
              city: profile.city,
              age: profile.age,
              livingAlone: profile.livingAlone,
              mobilityLevel: profile.mobilityLevel,
              medicalConditions: profile.medicalConditions,
              mobilityNotes: profile.mobilityNotes,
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
        if (resp.ok && data.mode === 'live-gemini' && data.result) {
          setPlan({
            headline: data.result.headline || fallback.headline,
            plainSummary: data.result.plainSummary || data.result.summary || fallback.plainSummary,
            whatIsHappening: data.result.whatIsHappening,
            whoMayBeAffected: data.result.whoMayBeAffected,
            spokenScript: data.result.spokenScript || fallback.spokenScript,
            steps: Array.isArray(data.result.steps) ? data.result.steps : fallback.steps,
            whatNotToDo: data.result.whatNotToDo || [],
            uncertainties: data.result.uncertainties || [],
            missingInfo: data.result.missingInfo || [],
            mode: 'live-gemini',
            model: data.model || 'gemini-3.5-flash-lite',
            latencyMs: data.latencyMs,
            sourceAttribution: data.sourceAttribution,
            grounded: Boolean(data.grounded),
            safetyVerification: data.safetyVerification || null,
            requestId: data.requestId,
          });
          recordEvidence({
            capability: 'translate-alert',
            trigger: forceCall ? 'Manual re-translate' : 'Alert load',
            model: data.model || 'gemini-3.5-flash-lite',
            status: 'success',
            latencyMs: Number(data.latencyMs || 0),
            cached: false,
            requestId: data.requestId,
          });
          if (data.safetyVerification) {
            recordEvidence({
              capability: 'safety-verify',
              trigger: 'Automated safety gate',
              model: data.safetyVerification.model || 'gemini-decision-2',
              status: data.safetyVerification.passed ? 'success' : 'refused',
              latencyMs: Number(data.safetyVerification.latencyMs || 0),
              cached: false,
              requestId: data.requestId,
            });
          }
        } else {
          setPlan(fallback);
          setGeminiError(data.error || 'Gemini explanation failed.');
          recordEvidence({
            capability: 'translate-alert',
            trigger: forceCall ? 'Manual re-translate' : 'Alert load',
            model: data.model || 'gemini-3.5-flash-lite',
            status: resp.status === 503 ? 'unavailable' : 'error',
            latencyMs: Number(data.latencyMs || 0),
            cached: false,
            requestId: data.requestId,
          });
        }
      } catch {
        setPlan(fallback);
        setGeminiError('Backend API is unreachable.');
        recordEvidence({
          capability: 'translate-alert',
          trigger: forceCall ? 'Manual re-translate' : 'Alert load',
          model: 'gemini-3.5-flash-lite',
          status: 'error',
          latencyMs: 0,
          cached: false,
        });
      } finally {
        setLoadingPlan(false);
      }
    },
    [activeAlert, profile, language, geminiConfigured, recordEvidence]
  );

  const householdFingerprint = useMemo(
    () =>
      JSON.stringify({
        cityId: city.id,
        cityName: city.name,
        lat: Number(city.lat.toFixed(3)),
        lon: Number(city.lon.toFixed(3)),
        age: profile.age,
        hasPets: profile.hasPets,
        livingAlone: Boolean(profile.livingAlone),
        mobilityLevel: profile.mobilityLevel || 'independent',
        medicalConditions: profile.medicalConditions || '',
        mobilityNotes: profile.mobilityNotes || '',
        memberCount: profile.members.length,
        memberSummary: profile.members.map((m) => `${m.role}:${m.age}`).join(','),
      }),
    [city, profile]
  );

  useEffect(() => {
    setPlan(buildDemoPlan(activeAlert, profile, language));
    setCheckedSteps({});
    if (geminiConfigured && !showLanding) {
      translateAlertWithGemini(true);
    }
  }, [activeAlert.id, language, householdFingerprint, geminiConfigured, showLanding]);

  const copy = UI_COPY[language];
  const regionalLang: Language = useMemo(() => {
    if (language !== 'en') return language;
    return countryToRegionalLang(city.countryCode);
  }, [language, city.countryCode]);
  const regionalMeta = getLanguageMeta(regionalLang);
  const blipPose = activeAlert.severity === 'warning' ? 'emergency' : activeAlert.severity === 'clear' ? 'calm' : 'advisory';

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
    setProfile((p) => {
      const nextMembers = p.members.map((m) =>
        m.id === id ? { ...m, status, updatedAt: new Date().toISOString() } : m
      );
      syncFamilyRoom(familyCode, nextMembers);
      return { ...p, members: nextMembers };
    });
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
    const locationChanged =
      (updates.cityId && updates.cityId !== profile.cityId) ||
      (updates.customLocation &&
        (updates.customLocation.lat !== profile.customLocation?.lat ||
          updates.customLocation.lon !== profile.customLocation?.lon));
    setProfile((p) => {
      const nextCityId = updates.cityId ?? p.cityId;
      return {
        ...p,
        ...updates,
        customLocation: nextCityId === 'gps-current' ? (updates.customLocation ?? p.customLocation) : undefined,
        locationManual: updates.locationManual ?? (nextCityId !== 'gps-current'),
      };
    });
    if (locationChanged) {
      setLiveAlert(null);
      setLiveAlertStatus('Updating alerts for new location...');
      setShelters([]);
      setShelterSource('Updating facilities...');
    }
    if (updates.hasPets !== undefined) {
      setSupplies((prev) => {
        const hasPetItem = prev.some((s) => s.category === 'pets');
        if (updates.hasPets && !hasPetItem) {
          return [
            ...prev,
            { id: 's-pet', name: 'Pet Food & Spare Leash', category: 'pets', have: 0, target: 3, unit: 'days' },
          ];
        }
        return prev;
      });
    }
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
      <MotionConfig reducedMotion="user">
        <LandingPage
          onLaunchApp={() => setShowLanding(false)}
          activeCity={city}
          liveTemp={telemetry?.weather?.temperatureC}
          liveWind={telemetry?.weather?.windKmh}
          liveRain={telemetry?.weather?.dailyRainMm}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Command Center Top Bar: Liquid Glass rail with EN | Regional switch + Theme Ripple */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-xl">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            onClick={() => setShowLanding(true)}
            className="flex items-center gap-3 min-w-0 cursor-pointer text-left"
          >
            <img
              src="/logo.png"
              alt="ClearAlert"
              className="h-8 w-8 rounded-lg object-cover shrink-0 ring-1 ring-white/10"
            />
            <div className="min-w-0 hidden sm:block">
              <div className="flex items-center gap-2.5">
                <span className="font-semibold text-[15px] tracking-[-0.02em] text-[var(--ink-primary)]">
                  ClearAlert
                </span>
                <span className="font-mono-data text-[11.5px] text-[var(--ink-muted)]">
                  {city.name}, {city.countryCode}
                </span>
                <span
                  className={`hidden md:inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono-data text-[10.5px] ${
                    isOnline
                      ? 'border-[#2DD4BF]/25 bg-[#2DD4BF]/10 text-[#2DD4BF]'
                      : 'border-[#F59E0B]/25 bg-[#F59E0B]/10 text-[#F59E0B]'
                  }`}
                >
                  {isOnline ? <Wifi className="h-2.5 w-2.5" /> : <WifiOff className="h-2.5 w-2.5" />}
                  {isOnline ? 'Online' : 'Offline'}
                </span>
              </div>
              <p className="hidden md:block text-[11.5px] text-[var(--ink-muted)] truncate">
                {copy.tagline}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div
              data-tour="lang-switch"
              className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5"
              role="group"
              aria-label="Language"
            >
              {(['en', regionalLang] as Language[]).map((code) => {
                const label = code === 'en' ? 'EN' : regionalMeta.short;
                return (
                  <button
                    key={code}
                    onClick={() => setLanguage(code)}
                    className={`min-h-[34px] min-w-[34px] rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-colors cursor-pointer ${
                      language === code
                        ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                    title={`Switch language to ${code === 'en' ? 'English' : regionalMeta.label}`}
                  >
                    {label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                aria-label="Choose from all 20 languages"
                title="All 20 languages"
                className="min-h-[34px] min-w-[30px] inline-flex items-center justify-center rounded-md text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5" />
              </button>
            </div>

            <ThemeRippleToggle />

            <button
              onClick={() => setTutorialOpen(true)}
              aria-label="Open quick tour"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] cursor-pointer transition-colors"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Tour</span>
            </button>

            <button
              data-tour="auth-btn"
              onClick={() => setAuthOpen(true)}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] cursor-pointer transition-colors"
            >
              <User className="h-3.5 w-3.5 text-[var(--ink-secondary)]" />
              <span className="hidden md:inline">{authUser ? authUser.displayName : 'Sign in'}</span>
            </button>

            <button
              data-tour="profile-btn"
              onClick={() => setProfileOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-[12.5px] font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] cursor-pointer transition-colors"
            >
              <Settings2 className="h-3.5 w-3.5 text-[var(--ink-secondary)]" />
              <span className="hidden sm:inline">{copy.editProfile}</span>
              <span className="sm:hidden">{city.countryCode}</span>
            </button>
          </div>
        </div>

        {/* Clean horizontal navigation tabs with subtle right scroll fade on mobile */}
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 pb-3">
          <div className="overflow-x-auto no-scrollbar pr-6 sm:pr-0">
            <MovingTabs
              items={navItems}
              activeId={activeTab}
              onChange={setActiveTab}
              layoutId="ca-web-main-tab"
            />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-0 bottom-3 w-10 bg-gradient-to-l from-[var(--bg-canvas)] to-transparent sm:hidden"
          />
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6">
        {!backendReachable && (
          <div
            role="status"
            className="mb-4 rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-4 py-2.5 text-[12.5px] text-[#F59E0B]"
          >
            Backend API is currently unreachable. Showing cached local content. Live Gemini and real-time alert polling require the hosted server (`VITE_API_BASE`).
          </div>
        )}
        {activeTab === 'alert' && (
          <AlertCommandView
            alert={activeAlert}
            plan={plan}
            city={city}
            profile={profile}
            language={language}
            feedMode={feedMode}
            onFeedModeChange={setFeedMode}
            liveAlertStatus={liveAlertStatus}
            loadingLiveAlert={loadingLiveAlert}
            onRefreshLiveAlert={fetchLiveOfficialAlert}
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
            geminiError={geminiError}
            geminiEvidence={geminiEvidence}
            onRecordEvidence={recordEvidence}
            isOnline={isOnline}
            lastCachedAt={lastCachedAt}
          />
        )}

        <Suspense fallback={<div className="py-12 text-center font-mono-data text-[12.5px] text-[#71717A]">Loading view...</div>}>
        {activeTab === 'map' && (
          <SafeMapView
            city={city}
            alert={activeAlert}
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
            language={language}
            telemetry={telemetry}
            loading={loadingTelemetry}
            onRefresh={fetchTelemetry}
            onSelectCityId={(id) => {
              setLiveAlert(null);
              setProfile((p) => ({
                ...p,
                cityId: id,
                customLocation: undefined,
                locationManual: true,
              }));
            }}
            onSelectCustomCity={(custom) => {
              setLiveAlert(null);
              setProfile((p) => ({
                ...p,
                cityId: 'gps-current',
                city: custom.name === custom.country ? custom.country : `${custom.name}, ${custom.country}`,
                customLocation: custom,
                locationManual: false,
              }));
            }}
          />
        )}

        {activeTab === 'guides' && <GuidesView />}

        {activeTab === 'family' && (
          <FamilyView
            members={profile.members}
            cityName={city.name}
            language={language}
            familyCode={familyCode}
            syncStatus={familySyncStatus}
            syncing={familySyncing}
            onJoinCode={(nextCode) => {
              setFamilyCode(nextCode);
              syncFamilyRoom(nextCode);
            }}
            onSyncNow={() => syncFamilyRoom(familyCode, profile.members)}
            onSetStatus={handleSetMemberStatus}
            onAddMember={handleAddMember}
            onRemoveMember={handleRemoveMember}
          />
        )}
        </Suspense>
      </main>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-5 mt-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-[var(--ink-muted)]">
          <span>
            <strong className="font-medium text-[var(--ink-secondary)]">ClearAlert</strong> · Official warnings only · Never replaces emergency responders
          </span>
          <span>NOAA NWS · DWD BrightSky · UN/EC GDACS · USGS · Open-Meteo · Google Maps</span>
        </div>
      </footer>

      <BlipAssistant
        language={language}
        regionalLang={regionalLang}
        onToggleLanguage={setLanguage}
        alertTitle={activeAlert.title}
        officialText={activeAlert.officialText}
        source={activeAlert.source}
        household={profile.members}
        severityPose={blipPose}
        onOpenMap={() => setActiveTab('map')}
        onStartTour={() => setTutorialOpen(true)}
      />

      <Suspense fallback={null}>
        {profileOpen && (
          <ProfileDialog
            open={profileOpen}
            onClose={() => setProfileOpen(false)}
            profile={profile}
            language={language}
            cities={CITY_PRESETS}
            onSave={handleSaveProfile}
          />
        )}

        {authOpen && (
          <AuthDialog
            open={authOpen}
            onClose={() => setAuthOpen(false)}
            user={authUser}
            syncStatus={accountSyncStatus}
            onAuthSuccess={(token, user) => {
              localStorage.setItem('clearalert_auth_token', token);
              setAuthToken(token);
              setAuthUser(user);
              if (user.familyCode) setFamilyCode(user.familyCode);
              setAccountSyncStatus('Signed in & syncing');
            }}
            onSignOut={() => {
              supabase?.auth.signOut().catch(() => {});
              localStorage.removeItem('clearalert_auth_token');
              setAuthToken(null);
              setSupabaseUserId(null);
              setAuthUser(null);
              setOnboardingOpen(false);
              setProfile(DEFAULT_PROFILE);
              setSupplies(buildDefaultSupplies(DEFAULT_PROFILE));
              setFamilyCode(generateFamilyCode());
              setAccountSyncStatus('Signed out (local mode)');
            }}
          />
        )}

        {onboardingOpen && (
          <HouseholdOnboardingDialog
            open={onboardingOpen}
            initialName={authUser?.displayName || profile.name || ''}
            baseProfile={profile}
            onComplete={async (nextProfile, nextSupplies, displayName) => {
              setProfile(nextProfile);
              setSupplies(nextSupplies);
              setAuthUser((prev) => (prev ? { ...prev, displayName, familyCode } : prev));
              setOnboardingOpen(false);
              if (supabaseUserId) {
                const res = await saveUserCloudState(supabaseUserId, {
                  displayName,
                  language,
                  familyCode,
                  profile: nextProfile,
                  supplies: nextSupplies,
                  onboardingCompleted: true,
                });
                setAccountSyncStatus(res.ok ? 'Synced to Supabase' : 'Saved locally (sync pending)');
              }
            }}
            onSkip={() => setOnboardingOpen(false)}
          />
        )}
      </Suspense>

      <OnboardingTutorial
        open={tutorialOpen}
        onClose={handleCloseTutorial}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
      />
    </div>
    </MotionConfig>
  );
}

export default App;

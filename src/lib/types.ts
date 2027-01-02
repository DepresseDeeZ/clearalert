import { LanguageCode } from './languages';

export type Language = LanguageCode;

export type HazardScenarioId = 'flood' | 'tsunami' | 'heatwave' | 'clear';

export type MemberRole = 'self' | 'child' | 'elderly' | 'adult' | 'pet';

export type CheckInStatus = 'safe' | 'need_help' | 'pending';

export type MobilityLevel = 'independent' | 'limited' | 'wheelchair';

export interface HouseholdMember {
  id: string;
  name: string;
  role: MemberRole;
  age: number;
  note?: string;
  status: CheckInStatus;
  updatedAt: string;
}

export interface CityPreset {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  lat: number;
  lon: number;
  defaultLang: Language;
  officialAgency: string;
  agencyUrl: string;
  emergencyNumbers: { label: string; number: string; purpose: string }[];
  coastal: boolean;
}

export interface HouseholdProfile {
  name?: string;
  cityId: CityPreset['id'];
  city: string;
  age: number;
  hasPets: boolean;
  livingAlone?: boolean;
  mobilityLevel?: MobilityLevel;
  medicalConditions?: string;
  ageGroups?: string[];
  mobilityNotes: string;
  members: HouseholdMember[];
  lastStockCheck: string;
  checkIntervalDays: 30 | 90;
  customLocation?: CityPreset;
  locationManual?: boolean;
  onboardingCompleted?: boolean;
}

export interface OfficialAlert {
  id: HazardScenarioId | string;
  title: string;
  source: string;
  issuingAuthority?: string;
  issuedAt: string;
  expiresAt?: string;
  areaDesc?: string;
  severity: 'warning' | 'watch' | 'advisory' | 'clear';
  isTest: boolean;
  countdownMinutes: number;
  hazardRadiusMeters: number;
  officialText: string;
  verifiedSourceUrl: string;
  geometry?: {
    type: string;
    coordinates: unknown;
  } | null;
  geometryPrecision?: 'official-polygon' | 'point-only';
}

export interface ActionStep {
  id: string;
  title: string;
  detail: string;
  priority: 'now' | 'soon' | 'prepare';
  forWho: string;
  why?: string;
  quote?: string;
  suppliesToGrab: string[];
}

export interface SafetyVerification {
  model: string;
  latencyMs: number;
  passed: boolean;
  scores: {
    grounded: number | null;
    noMedicalAdvice: number | null;
    noInventedNumbers: number | null;
  };
}

export interface ClearAlertPlan {
  headline: string;
  plainSummary: string;
  whatIsHappening?: string;
  whoMayBeAffected?: string;
  spokenScript: string;
  steps: ActionStep[];
  whatNotToDo?: string[];
  uncertainties?: string[];
  missingInfo?: string[];
  mode: 'live-gemini' | 'demo';
  model: string;
  latencyMs?: number;
  sourceAttribution?: string;
  grounded?: boolean;
  safetyVerification?: SafetyVerification | null;
  requestId?: string;
}

export interface GeminiEvidenceEntry {
  id: string;
  capability: 'translate-alert' | 'safety-verify' | 'ask-alert' | 'tts' | 'analyze-hazard-photo' | 'audit-stock-photo';
  trigger: string;
  model: string;
  status: 'success' | 'error' | 'refused' | 'unavailable';
  latencyMs: number;
  cached: boolean;
  requestId?: string;
  timestamp: string;
}

export interface AskAlertMessage {
  id: string;
  question: string;
  answer: string;
  grounded: boolean;
  refused: boolean;
  quote?: string;
  reason?: string;
  latencyMs?: number;
  model?: string;
  createdAt: string;
}

export interface HazardPhotoResult {
  summary: string;
  riskLevel: 'low' | 'moderate' | 'elevated' | 'unclear';
  observed: string[];
  recommendedActions: string[];
  safetyDisclaimer: string;
  latencyMs?: number;
  model?: string;
  grounded?: boolean;
}

export interface PiRelayStatus {
  status: string;
  hardwareConnected: boolean;
  endpointExample: string;
  transport: string;
  note: string;
  samplePayload: Record<string, unknown>;
}

export interface Shelter {
  id: string;
  name: string;
  type: 'hospital' | 'fire_station' | 'shelter';
  lat: number;
  lon: number;
  address: string;
  note: string;
  distanceKm: number;
  etaMinWalk: number;
  etaMinDrive: number;
}

export interface SupplyItem {
  id: string;
  name: string;
  category: 'water' | 'food' | 'medical' | 'power' | 'documents' | 'pets';
  have: number;
  target: number;
  unit: string;
  expiresAt?: string;
}

export interface LiveHazardTelemetry {
  city?: string;
  lat?: number;
  lon?: number;
  fetchedAt: string;
  sources: { weather: string; flood?: string; seismic: string };
  weather: {
    temperatureC: number;
    apparentC: number;
    humidityPct: number;
    windKmh: number;
    gustsKmh: number;
    precipitationMm: number;
    dailyRainMm: number;
    dailyMaxTempC: number;
    dailyMaxWindKmh?: number;
    weatherCode?: number;
  } | null;
  earthquakes: {
    id: string;
    mag: number;
    place: string;
    time: string;
    distanceKm: number;
    url: string;
  }[];
  exposure?: {
    index: number;
    level: 'low' | 'moderate' | 'elevated';
    breakdown: {
      rainScore: number;
      heatScore: number;
      windScore: number;
      seismicScore: number;
    };
    disclaimer: string;
  };
}

export interface PhotoAuditResult {
  summary: string;
  detected: {
    name: string;
    estimatedQty: number;
    unit: string;
    category: SupplyItem['category'];
  }[];
  recommendations: string[];
}

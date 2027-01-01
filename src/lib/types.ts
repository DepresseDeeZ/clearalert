export type Language = 'en' | 'hi' | 'de';

export type HazardScenarioId = 'flood' | 'tsunami' | 'heatwave' | 'clear';

export type MemberRole = 'self' | 'child' | 'elderly' | 'adult' | 'pet';

export type CheckInStatus = 'safe' | 'need_help' | 'pending';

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
  id: 'paderborn' | 'mumbai' | 'tokyo';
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
  cityId: CityPreset['id'];
  city: string;
  age: number;
  hasPets: boolean;
  mobilityNotes: string;
  members: HouseholdMember[];
  lastStockCheck: string;
  checkIntervalDays: 30 | 90;
}

export interface OfficialAlert {
  id: HazardScenarioId;
  title: string;
  source: string;
  issuedAt: string;
  severity: 'warning' | 'watch' | 'advisory' | 'clear';
  isTest: boolean;
  countdownMinutes: number;
  hazardRadiusMeters: number;
  officialText: string;
  verifiedSourceUrl: string;
}

export interface ActionStep {
  id: string;
  title: string;
  detail: string;
  priority: 'now' | 'soon' | 'prepare';
  forWho: string;
  suppliesToGrab: string[];
}

export interface ClearAlertPlan {
  headline: string;
  plainSummary: string;
  spokenScript: string;
  steps: ActionStep[];
  mode: 'live-gemini' | 'demo';
  model: string;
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
  city: string;
  lat: number;
  lon: number;
  fetchedAt: string;
  sources: { weather: string; seismic: string };
  weather: {
    temperatureC: number;
    apparentC: number;
    humidityPct: number;
    windKmh: number;
    gustsKmh: number;
    precipitationMm: number;
    dailyRainMm: number;
    dailyMaxTempC: number;
    dailyMaxWindKmh: number;
  };
  earthquakes: {
    id: string;
    mag: number;
    place: string;
    time: string;
    distanceKm: number;
    url: string;
  }[];
  exposure: {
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

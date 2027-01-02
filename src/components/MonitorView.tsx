import React, { useEffect, useState } from 'react';
import NumberFlow from '@number-flow/react';
import {
  ChevronDown,
  ChevronUp,
  Droplets,
  ExternalLink,
  HelpCircle,
  MapPin,
  Newspaper,
  RefreshCw,
  Wind,
} from 'lucide-react';
import { CityPreset, Language } from '../lib/types';
import { CITY_PRESETS } from '../data/presets';
import { apiUrl } from '../lib/apiBase';
import { SpotlightCard } from './ui/AceternityPrimitives';
import { AnimatedWeatherIcon } from './ui/AnimatedWeatherIcon';
import { ExposureGauge } from './ui/ExposureGauge';

interface MonitorViewProps {
  city: CityPreset;
  language?: Language;
  telemetry: any;
  loading: boolean;
  onRefresh: () => void;
  onSelectCityId?: (cityId: string) => void;
}

interface NewsArticle {
  id: string;
  title: string;
  source: string;
  url: string;
  publishedAt: string;
}

const fmt = (val: unknown, digits = 1, unit = ''): string =>
  typeof val === 'number' && Number.isFinite(val) ? `${val.toFixed(digits)}${unit}` : 'n/a';

function weatherLabel(code: number): string {
  if (code === 0) return 'Clear sky';
  if (code <= 3) return 'Partly cloudy';
  if (code <= 48) return 'Fog';
  if (code <= 57) return 'Drizzle';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Rain showers';
  if (code <= 86) return 'Snow showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Cloudy';
}

function WeatherGlyph({ code, className = 'h-4 w-4' }: { code: number; className?: string }) {
  const size = className.includes('h-5') ? 28 : className.includes('h-12') ? 56 : 22;
  return <AnimatedWeatherIcon code={code} size={size} />;
}

export const MonitorView: React.FC<MonitorViewProps> = ({
  city,
  language = 'en',
  telemetry,
  loading,
  onRefresh,
  onSelectCityId,
}) => {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [newsEdition, setNewsEdition] = useState<string>(city.countryCode);
  const [newsLoading, setNewsLoading] = useState(false);
  const [showMetricGuide, setShowMetricGuide] = useState(false);
  const [gpsMessage, setGpsMessage] = useState<string | null>(null);

  const handleUseLiveLocation = () => {
    setGpsMessage(null);
    if (!navigator.geolocation) {
      setGpsMessage('Live location is not supported in this browser.');
      return;
    }
    setGpsMessage('Checking live location permission...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        let best = CITY_PRESETS[0];
        let bestDist = Infinity;
        for (const c of CITY_PRESETS) {
          const d = Math.hypot(c.lat - latitude, c.lon - longitude);
          if (d < bestDist) {
            bestDist = d;
            best = c;
          }
        }
        onSelectCityId?.(best.id);
        setGpsMessage(`Matched closest preset: ${best.name}, ${best.countryCode} (live coordinates ${latitude.toFixed(2)}, ${longitude.toFixed(2)}).`);
      },
      () => {
        setGpsMessage('Location permission denied. Pick your city in Edit profile.');
      },
      { timeout: 8000 }
    );
  };

  useEffect(() => {
    let active = true;
    setNewsLoading(true);
    fetch(
      apiUrl(
        `/api/news?city=${encodeURIComponent(city.name)}&country=${encodeURIComponent(city.countryCode)}&lang=${encodeURIComponent(language)}`
      )
    )
      .then((r) => (r.ok ? r.json() : { articles: [] }))
      .then((d) => {
        if (active && Array.isArray(d.articles)) {
          setNews(d.articles);
          if (d.countryCode) setNewsEdition(String(d.countryCode));
        }
      })
      .catch(() => {
        if (active) setNews([]);
      })
      .finally(() => {
        if (active) setNewsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [city.name, city.countryCode, language]);

  const weather = telemetry?.weather || null;
  const hydrology = telemetry?.hydrology || null;
  const hourly: any[] = Array.isArray(telemetry?.forecast?.hourly) ? telemetry.forecast.hourly : [];
  const daily: any[] = Array.isArray(telemetry?.forecast?.daily) ? telemetry.forecast.daily : [];
  const risk = telemetry?.riskModel || telemetry?.exposure || null;
  const breakdown = risk?.breakdown || {};
  const earthquakes: any[] = Array.isArray(telemetry?.earthquakes) ? telemetry.earthquakes : [];

  const levelTone =
    risk?.level === 'elevated'
      ? 'text-red-400'
      : risk?.level === 'moderate'
      ? 'text-amber-400'
      : 'text-emerald-400';

  const scores = [
    { label: 'Rain / Flood', val: breakdown.floodRisk ?? breakdown.rainScore ?? 0, max: 35 },
    { label: 'Heat', val: breakdown.heatRisk ?? breakdown.heatScore ?? 0, max: 25 },
    { label: 'Wind', val: breakdown.windRisk ?? breakdown.windScore ?? 0, max: 20 },
    { label: 'Seismic', val: breakdown.seismicRisk ?? breakdown.seismicScore ?? 0, max: 20 },
  ];

  const weekMin = daily.reduce((m, d) => (typeof d.minC === 'number' ? Math.min(m, d.minC) : m), 99);
  const weekMax = daily.reduce((m, d) => (typeof d.maxC === 'number' ? Math.max(m, d.maxC) : m), -99);
  const weekSpan = Math.max(1, weekMax - weekMin);

  return (
    <div className="space-y-6">
      <div data-tour="monitor-panel" className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-semibold tracking-[-0.025em] text-white">
            Weather, Forecast &amp; News: {city.name}
          </h2>
          <p className="mt-1 text-[13.5px] text-zinc-400">
            Live readings from Open-Meteo, GloFAS, USGS, and Google News RSS ({newsEdition} edition).
            {telemetry?.fetchedAt
              ? ` Updated ${new Date(telemetry.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`
              : ''}
          </p>
          {gpsMessage && (
            <p className="mt-1 font-mono-data text-[11.5px] text-[#2DD4BF]">{gpsMessage}</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUseLiveLocation}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/[0.10] bg-[#111113] px-3.5 text-[13px] font-medium text-zinc-200 transition-colors hover:border-white/[0.20] hover:text-white cursor-pointer"
          >
            <MapPin className="h-3.5 w-3.5 text-[#2DD4BF]" />
            Use live location
          </button>
          <button
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/[0.10] bg-[#111113] px-3.5 text-[13px] font-medium text-zinc-200 transition-colors hover:border-white/[0.20] hover:text-white cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Live Weather Hero + Exposure Gauge Widgets */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <SpotlightCard className="p-6 lg:col-span-8 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-[12.5px] font-medium text-zinc-400">
                {city.name} · {weather ? weatherLabel(weather.weatherCode ?? 0) : 'Live weather unavailable'}
              </div>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="font-mono-data text-[48px] font-light leading-none tracking-[-0.04em] text-white">
                  {weather && typeof weather.temperatureC === 'number' ? (
                    <NumberFlow value={Number(weather.temperatureC.toFixed(1))} suffix="°C" />
                  ) : '--'}
                </span>
                <span className="text-[14px] text-zinc-400">
                  {weather ? `Feels ${fmt(weather.apparentC, 1, '°')}` : 'No live reading returned'}
                </span>
              </div>
            </div>
            {weather && <AnimatedWeatherIcon code={weather.weatherCode ?? 0} size={64} />}
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-white/[0.08] pt-4">
            <div className="flex items-center gap-2.5">
              <Wind className="h-4 w-4 text-zinc-400" />
              <div>
                <div className="font-mono-data text-[14.5px] font-semibold text-white">
                  {weather && typeof weather.windKmh === 'number' ? (
                    <NumberFlow value={Math.round(weather.windKmh)} suffix=" km/h" />
                  ) : 'Unavailable'}
                </div>
                <div className="text-[11.5px] text-zinc-500">
                  {weather ? `Gusts ${fmt(weather.gustsKmh, 0, ' km/h')}` : 'Wind'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Droplets className="h-4 w-4 text-blue-400" />
              <div>
                <div className="font-mono-data text-[14.5px] font-semibold text-white">
                  {weather && typeof weather.humidityPct === 'number' ? (
                    <NumberFlow value={Math.round(weather.humidityPct)} suffix="%" />
                  ) : 'Unavailable'}
                </div>
                <div className="text-[11.5px] text-zinc-500">Humidity</div>
              </div>
            </div>
            <div>
              <div className="font-mono-data text-[14.5px] font-semibold text-white">
                {hydrology ? fmt(hydrology.riverDischargeM3s, 2, ' m³/s') : weather ? fmt(weather.dailyRainMm, 1, ' mm') : 'Unavailable'}
              </div>
              <div className="text-[11.5px] text-zinc-500">
                {hydrology ? `River (${fmt(hydrology.riverRatio, 2)}x)` : 'Daily rain'}
              </div>
            </div>
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-6 lg:col-span-4 flex items-center gap-5">
          <ExposureGauge value={typeof risk?.index === 'number' ? risk.index : 0} level={risk?.level || 'low'} />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="text-[13px] font-semibold text-white">Exposure index</div>
            <div className="space-y-1.5">
              {scores.map((b) => (
                <div key={b.label} className="flex items-center justify-between text-[12px]">
                  <span className="text-zinc-400">{b.label}</span>
                  <span className="font-mono-data font-medium text-zinc-200">+{b.val}/{b.max}</span>
                </div>
              ))}
            </div>
          </div>
        </SpotlightCard>
      </div>

      {/* 12-Hour Forecast Strip */}
      {hourly.length > 0 && (
        <SpotlightCard className="p-5">
          <h3 className="mb-4 text-[14.5px] font-semibold text-white">Next 12 hours</h3>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {hourly.map((h, i) => {
              const hr = String(h.time || '').slice(11, 16);
              return (
                <div
                  key={h.time || i}
                  className="flex w-[74px] shrink-0 flex-col items-center gap-2 rounded-xl border border-white/[0.07] bg-[#09090B] py-3"
                >
                  <span className="font-mono-data text-[11.5px] text-zinc-500">
                    {i === 0 ? 'Now' : hr}
                  </span>
                  <WeatherGlyph code={h.code ?? 0} className="h-5 w-5" />
                  <span className="font-mono-data text-[14px] font-semibold text-white">
                    {typeof h.tempC === 'number' ? `${Math.round(h.tempC)}°` : 'n/a'}
                  </span>
                  <span className="font-mono-data text-[11px] text-blue-400">
                    {h.rainPct ?? 0}%
                  </span>
                </div>
              );
            })}
          </div>
        </SpotlightCard>
      )}

      {/* 7-Day Forecast + Live Weather & Disaster News */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <SpotlightCard className="p-5 lg:col-span-5">
          <h3 className="mb-3 text-[15px] font-semibold text-white">7-day forecast</h3>
          {daily.length === 0 ? (
            <p className="text-[13px] text-zinc-500">Loading 7-day outlook...</p>
          ) : (
            <div className="divide-y divide-white/[0.07] border-t border-b border-white/[0.07]">
              {daily.map((d, i) => {
                const label =
                  i === 0
                    ? 'Today'
                    : new Date(`${d.date}T12:00:00`).toLocaleDateString([], { weekday: 'short' });
                const leftPct = typeof d.minC === 'number' ? ((d.minC - weekMin) / weekSpan) * 100 : 0;
                const widthPct =
                  typeof d.maxC === 'number' && typeof d.minC === 'number'
                    ? Math.max(8, ((d.maxC - d.minC) / weekSpan) * 100)
                    : 40;
                return (
                  <div key={d.date || i} className="flex items-center gap-3 py-3 text-[13px]">
                    <span className="w-12 shrink-0 font-medium text-zinc-200">{label}</span>
                    <WeatherGlyph code={d.code ?? 0} className="h-4 w-4 shrink-0" />
                    <span className="font-mono-data w-9 shrink-0 text-[11.5px] text-blue-400">
                      {d.rainPct ?? 0}%
                    </span>
                    <span className="font-mono-data w-8 shrink-0 text-right text-zinc-500">
                      {typeof d.minC === 'number' ? `${Math.round(d.minC)}°` : ''}
                    </span>
                    <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className="absolute top-0 bottom-0 rounded-full bg-zinc-200"
                        style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      />
                    </div>
                    <span className="font-mono-data w-8 shrink-0 text-zinc-100">
                      {typeof d.maxC === 'number' ? `${Math.round(d.maxC)}°` : ''}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </SpotlightCard>

        <SpotlightCard className="p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 text-[15px] font-semibold text-white">
              <Newspaper className="h-4 w-4 text-zinc-400" />
              Latest weather &amp; alert news
            </h3>
            <span className="font-mono-data text-[11.5px] text-zinc-500">
              {newsLoading ? 'Updating...' : `${news.length} articles`}
            </span>
          </div>

          {news.length === 0 ? (
            <p className="py-6 text-center text-[13px] text-zinc-500">
              {newsLoading ? 'Fetching live local news...' : 'No recent articles returned for this area.'}
            </p>
          ) : (
            <div className="divide-y divide-white/[0.07] border-t border-b border-white/[0.07]">
              {news.slice(0, 6).map((a) => (
                <a
                  key={a.id}
                  href={a.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start justify-between gap-3 py-3 transition-colors hover:bg-zinc-900/50 px-2 -mx-2 rounded-lg"
                >
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium leading-snug text-zinc-100">
                      {a.title}
                    </div>
                    <div className="mt-1 font-mono-data text-[11.5px] text-zinc-500">
                      {a.source} · {new Date(a.publishedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 text-zinc-500" />
                </a>
              ))}
            </div>
          )}
        </SpotlightCard>
      </div>

      {/* Deterministic Formula + USGS Earthquakes */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <SpotlightCard className="p-5 lg:col-span-6 space-y-4">
          <div>
            <h3 className="text-[15px] font-semibold text-white">Deterministic exposure formula</h3>
            <p className="mt-1 text-[13px] text-zinc-400">
              ClearAlert never predicts disasters or invents warnings. This score only summarizes public sensor thresholds.
            </p>
          </div>
          <div className="grid grid-cols-4 gap-3 border-t border-white/[0.08] pt-4">
            {scores.map((b) => (
              <div key={b.label}>
                <div className="text-[11.5px] text-zinc-500">{b.label}</div>
                <div className="font-mono-data mt-1 text-[18px] font-semibold text-white">+{b.val}</div>
                <div className="font-mono-data text-[11px] text-zinc-500">/ {b.max}</div>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowMetricGuide((v) => !v)}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#818CF8] hover:text-[#A5B4FC] cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            What these metrics mean
            {showMetricGuide ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
          {showMetricGuide && (
            <dl className="space-y-2 rounded-xl border border-white/[0.08] bg-[#09090B] p-3.5 text-[12px] leading-relaxed text-[#A1A1AA]">
              <div><dt className="font-semibold text-[#FAFAFA]">Exposure Index (0 to 100)</dt><dd>Low (&lt;35), Moderate (35 to 64), Elevated (65 and above). Weighted sum of current public thresholds only, not a forecast or official warning.</dd></div>
              <div><dt className="font-semibold text-[#FAFAFA]">Rain / Flood (+0 to +35)</dt><dd>Combines 5-day decaying Antecedent Precipitation Index (API) and GloFAS river discharge ratio above the seasonal mean.</dd></div>
              <div><dt className="font-semibold text-[#FAFAFA]">River Ratio (m³/s)</dt><dd>Current modeled discharge divided by the long-term mean. Values near 1.0x are typical; sustained values above 1.5x indicate fuller rivers.</dd></div>
              <div><dt className="font-semibold text-[#FAFAFA]">Heat &amp; Wind</dt><dd>Derived from NOAA Rothfusz heat index (above 27°C) and Open-Meteo 10 m wind gusts (above 30 km/h).</dd></div>
              <div><dt className="font-semibold text-[#FAFAFA]">Seismic (M2.5+, 600 km)</dt><dd>Recent earthquakes reported by USGS within 600 km over the last 24 hours.</dd></div>
            </dl>
          )}
        </SpotlightCard>

        <SpotlightCard className="p-5 lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-[15px] font-semibold text-white">USGS earthquakes (24h, 600 km)</h3>
            <span className="font-mono-data text-[12px] text-zinc-500">{earthquakes.length} events</span>
          </div>
          {earthquakes.length === 0 ? (
            <div className="rounded-xl border border-white/[0.07] bg-[#09090B] p-4 text-center text-[13px] text-emerald-400">
              No M2.5+ earthquakes detected within 600 km
            </div>
          ) : (
            <div className="divide-y divide-white/[0.07] border-t border-b border-white/[0.07]">
              {earthquakes.slice(0, 4).map((q) => (
                <div key={q.id} className="flex items-center justify-between gap-3 py-2.5 text-[13px]">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`font-mono-data font-semibold ${q.mag >= 4.5 ? 'text-red-400' : 'text-amber-400'}`}>
                      M{Number(q.mag || 0).toFixed(1)}
                    </span>
                    <span className="truncate text-zinc-200">{q.place}</span>
                  </div>
                  <span className="font-mono-data shrink-0 text-[11.5px] text-zinc-500">{q.distanceKm} km</span>
                </div>
              ))}
            </div>
          )}
        </SpotlightCard>
      </div>
    </div>
  );
};

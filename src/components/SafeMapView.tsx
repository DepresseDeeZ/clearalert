import React, { useCallback, useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { AlertCircle, Crosshair, ExternalLink, Navigation, X } from 'lucide-react';
import { CityPreset, Language, OfficialAlert, Shelter } from '../lib/types';
import { UI_COPY } from '../lib/i18n';
import { apiUrl } from '../lib/apiBase';
import { SpotlightCard } from './ui/AceternityPrimitives';

interface RouteInfo {
  shelterId: string;
  shelterName: string;
  distanceKm: number;
  durationMin: number;
  source: string;
  points: [number, number][];
}

interface LiveCoords {
  lat: number;
  lon: number;
  accuracyMeters?: number;
}

function haversineKmLocal(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function decodePolyline(encoded: string): [number, number][] {
  const points: [number, number][] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;
  while (index < encoded.length) {
    let shift = 0;
    let result = 0;
    let byte: number;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    lat += (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
    shift = 0;
    result = 0;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    lng += (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
    points.push([lat / 1e5, lng / 1e5]);
  }
  return points;
}

interface SafeMapViewProps {
  city: CityPreset;
  alert: OfficialAlert;
  shelters: Shelter[];
  shelterSource: string;
  language: Language;
  loading: boolean;
}

export const SafeMapView: React.FC<SafeMapViewProps> = ({
  city,
  alert,
  shelters,
  shelterSource,
  language,
  loading,
}) => {
  const copy = UI_COPY[language];
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const routeLayerRef = useRef<L.Polyline | null>(null);
  const lastShelterFetchKeyRef = useRef<string>('');
  const [liveCoords, setLiveCoords] = useState<LiveCoords | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'requesting' | 'live' | 'denied' | 'unavailable'>('requesting');
  const [gpsShelters, setGpsShelters] = useState<Shelter[] | null>(null);
  const [gpsShelterSource, setGpsShelterSource] = useState<string | null>(null);
  const [gpsLoadingShelters, setGpsLoadingShelters] = useState(false);
  const [selectedShelterId, setSelectedShelterId] = useState<string | null>(null);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [routingLoading, setRoutingLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const hasOfficialPolygon = Boolean(alert.geometry && alert.geometry.type && alert.geometry.coordinates);

  const originLat = city.id === 'gps-current' && liveCoords ? liveCoords.lat : city.lat;
  const originLon = city.id === 'gps-current' && liveCoords ? liveCoords.lon : city.lon;
  const activeShelters = city.id === 'gps-current' && gpsShelters ? gpsShelters : shelters;
  const activeShelterSource = city.id === 'gps-current' && gpsShelterSource ? gpsShelterSource : shelterSource;
  const activeLoading = gpsLoadingShelters || loading;

  const fetchSheltersForOrigin = useCallback(async (lat: number, lon: number) => {
    const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
    if (lastShelterFetchKeyRef.current === key) return;
    lastShelterFetchKeyRef.current = key;
    setGpsLoadingShelters(true);
    setSelectedShelterId(null);
    setRouteInfo(null);
    setRouteError(null);
    try {
      const resp = await fetch(apiUrl(`/api/shelters?lat=${lat}&lon=${lon}`));
      const data = await resp.json();
      if (resp.ok && data?.ok) {
        setGpsShelters(Array.isArray(data.shelters) ? data.shelters : []);
        setGpsShelterSource(String(data.source || 'Live location lookup'));
      }
    } catch {
      // keep existing fallback list
    } finally {
      setGpsLoadingShelters(false);
    }
  }, []);

  const requestLiveLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('unavailable');
      return;
    }
    setGpsStatus('requesting');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracyMeters: Math.round(pos.coords.accuracy || 0),
        };
        setLiveCoords(next);
        setGpsStatus('live');
        if (haversineKmLocal(next.lat, next.lon, city.lat, city.lon) > 0.5) {
          fetchSheltersForOrigin(next.lat, next.lon);
        }
      },
      () => {
        setGpsStatus('denied');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 }
    );
  }, [city.lat, city.lon, fetchSheltersForOrigin]);

  // Clear stale GPS override & route whenever the user switches region in Household Profile
  useEffect(() => {
    setSelectedShelterId(null);
    setRouteInfo(null);
    setRouteError(null);
    if (city.id !== 'gps-current') {
      setGpsShelters(null);
      setGpsShelterSource(null);
      lastShelterFetchKeyRef.current = '';
    }
  }, [city.id, city.lat, city.lon]);

  // Auto-track live GPS only when active city is GPS-linked (user can still press GPS button anytime)
  useEffect(() => {
    if (city.id !== 'gps-current') return;
    requestLiveLocation();
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setLiveCoords({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracyMeters: Math.round(pos.coords.accuracy || 0),
        });
        setGpsStatus('live');
      },
      () => {
        // leave current status if watch fails
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 15000 }
    );
    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [city.id, requestLiveLocation]);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: [originLat, originLon],
      zoom: 13,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
      updateWhenZooming: false,
      updateWhenIdle: true,
    }).addTo(map);

    const boundsPoints: [number, number][] = [[originLat, originLon]];

    // ONLY draw a hazard boundary if authoritative GeoJSON polygon data is provided.
    // Never render a synthetic circle around the user's coordinates as an official zone.
    let polygonBounds: L.LatLngBounds | null = null;
    if (hasOfficialPolygon && alert.geometry) {
      try {
        const layer = L.geoJSON(alert.geometry as GeoJSON.GeoJsonObject, {
          style: {
            color: '#EF4444',
            fillColor: '#EF4444',
            fillOpacity: 0.14,
            weight: 2,
          },
        }).addTo(map);
        layer.bindPopup(
          `<strong>Official boundary</strong><br/><span style="font-size:12px;color:#A1A1AA">${alert.issuingAuthority || alert.source}</span>`
        );
        const b = layer.getBounds();
        if (b.isValid()) polygonBounds = b;
      } catch {
        // Ignore malformed geometry rather than drawing fake boundaries
      }
    }

    const homeIcon = L.divIcon({
      className: 'custom-home-pin',
      html: liveCoords
        ? `<div style="width:16px;height:16px;border-radius:50%;background:#3B82F6;border:3px solid #FAFAFA;box-shadow:0 0 0 6px rgba(59,130,246,0.32);"></div>`
        : `<div style="width:14px;height:14px;border-radius:50%;background:#FFFFFF;border:3px solid #09090B;box-shadow:0 0 0 4px rgba(255,255,255,0.22);"></div>`,
      iconSize: liveCoords ? [16, 16] : [14, 14],
      iconAnchor: liveCoords ? [8, 8] : [7, 7],
    });
    L.marker([originLat, originLon], { icon: homeIcon })
      .addTo(map)
      .bindPopup(
        liveCoords
          ? `<strong>Your live location</strong><br/><span style="font-size:12px;color:#A1A1AA">Accuracy ~${liveCoords.accuracyMeters || 0} m</span>`
          : `<strong>Selected Area (${city.name})</strong><br/><span style="font-size:12px;color:#A1A1AA">Enable location permission for exact GPS start.</span>`
      );

    activeShelters.forEach((s) => {
      boundsPoints.push([s.lat, s.lon]);
      const color = s.type === 'hospital' ? '#60A5FA' : s.type === 'fire_station' ? '#F59E0B' : '#2DD4BF';
      const isSelected = s.id === selectedShelterId;
      const size = isSelected ? 16 : 12;
      const icon = L.divIcon({
        className: 'custom-shelter-pin',
        html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};border:2px solid ${isSelected ? '#FAFAFA' : '#09090B'};box-shadow:0 0 0 ${isSelected ? '5px rgba(45,212,191,0.28)' : '2px rgba(0,0,0,0.45)'};"></div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });
      const gmapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLon}&destination=${s.lat},${s.lon}`;
      L.marker([s.lat, s.lon], { icon })
        .addTo(map)
        .bindPopup(
          `<div style="min-width:190px"><strong>${s.name}</strong><br/><span style="font-size:12px;color:#A1A1AA">${s.address}</span><br/><a href="${gmapsUrl}" target="_blank" rel="noreferrer" style="display:inline-block;margin-top:6px;font-size:12px;font-weight:600;color:#60A5FA;">Navigate in Google Maps</a></div>`
        );
    });

    if (polygonBounds && !liveCoords) {
      map.fitBounds(polygonBounds, { padding: [32, 32], maxZoom: 13 });
    } else if (boundsPoints.length > 1) {
      map.fitBounds(L.latLngBounds(boundsPoints), { padding: [40, 40], maxZoom: 14 });
    }

    mapInstanceRef.current = map;

    return () => {
      routeLayerRef.current = null;
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [originLat, originLon, city.name, liveCoords, hasOfficialPolygon, alert.geometry, alert.source, alert.issuingAuthority, activeShelters, selectedShelterId]);

  // Draw or clear active street route polyline without recreating the whole map
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (routeLayerRef.current) {
      routeLayerRef.current.remove();
      routeLayerRef.current = null;
    }
    if (!routeInfo || routeInfo.points.length < 2) return;
    const poly = L.polyline(routeInfo.points, {
      color: '#2DD4BF',
      weight: 4,
      opacity: 0.92,
      lineJoin: 'round',
    }).addTo(map);
    routeLayerRef.current = poly;
    const bounds = poly.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 15 });
    }
  }, [routeInfo]);

  const handleShowRoute = async (shelter: Shelter) => {
    setSelectedShelterId(shelter.id);
    setRoutingLoading(true);
    setRouteError(null);
    try {
      const resp = await fetch(apiUrl('/api/route'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originLat,
          originLon,
          destLat: shelter.lat,
          destLon: shelter.lon,
          mode: 'WALK',
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data?.ok) {
        setRouteError('Could not calculate route right now.');
        setRoutingLoading(false);
        return;
      }
      const points: [number, number][] = data.encodedPolyline
        ? decodePolyline(data.encodedPolyline)
        : [
            [originLat, originLon],
            [shelter.lat, shelter.lon],
          ];
      setRouteInfo({
        shelterId: shelter.id,
        shelterName: shelter.name,
        distanceKm: Number(data.distanceKm ?? shelter.distanceKm),
        durationMin: Number(data.durationMin ?? shelter.etaMinWalk),
        source: String(data.source || 'Street routing'),
        points,
      });
    } catch {
      setRouteError('Route lookup failed. Use Google Maps link for turn-by-turn navigation.');
    } finally {
      setRoutingLoading(false);
    }
  };

  const usingDifferentGps = Boolean(
    liveCoords && haversineKmLocal(liveCoords.lat, liveCoords.lon, city.lat, city.lon) > 5
  );

  const originLabel =
    gpsStatus === 'live' && liveCoords
      ? `Start: Your live GPS (${liveCoords.lat.toFixed(4)}, ${liveCoords.lon.toFixed(4)})`
      : gpsStatus === 'requesting'
      ? 'Requesting live GPS location...'
      : `Location permission off (using ${city.name})`;

  return (
    <div className="space-y-4">
      {/* Geometry precision & live GPS origin bar */}
      <div
        data-tour="map-panel"
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#111113] px-4 py-3 text-[12.5px]"
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#A1A1AA]">
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`h-2 w-2 rounded-full ${
                gpsStatus === 'live' ? 'bg-blue-400' : gpsStatus === 'requesting' ? 'bg-[#F59E0B]' : 'bg-zinc-500'
              }`}
            />
            <strong className="text-[#FAFAFA]">{originLabel}</strong>
          </span>
          <span>
            <strong className="text-[#FAFAFA]">{usingDifferentGps ? 'Alert preset:' : 'Authority:'}</strong>{' '}
            {usingDifferentGps
              ? `${city.name} (${alert.issuingAuthority || alert.source})`
              : alert.issuingAuthority || alert.source}
          </span>
        </div>
        <button
          type="button"
          onClick={requestLiveLocation}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#161618] px-3 text-[12px] font-medium text-[#FAFAFA] hover:border-white/[0.26] cursor-pointer"
        >
          <Crosshair className="h-3.5 w-3.5 text-[#2DD4BF]" />
          {gpsStatus === 'live' ? 'Recenter live GPS' : 'Use live location'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        <SpotlightCard className="p-4 md:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
            <div>
              <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-white">{copy.safeHavensTitle}</h2>
              <p className="text-[12.5px] text-zinc-500">
                {activeLoading ? 'Refreshing nearby facilities...' : activeShelterSource}
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11.5px] text-zinc-400">
              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-blue-400" /> Hospital</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#2DD4BF]" /> Shelter</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" /> Rescue</span>
            </div>
          </div>

          <div className="relative">
            <div
              ref={mapContainerRef}
              className="ac-dark-map h-[460px] w-full overflow-hidden rounded-xl border border-white/[0.08]"
              aria-label={`Safe facilities map centered at ${gpsStatus === 'live' ? 'your live GPS location' : city.name}`}
            />
            {routeInfo && (
              <div className="absolute bottom-8 left-3 right-3 z-[400] flex items-center justify-between gap-3 rounded-xl border border-white/[0.14] bg-[#111113]/95 px-3.5 py-2.5 backdrop-blur-md">
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-semibold text-[#FAFAFA]">
                    Route to {routeInfo.shelterName}
                  </div>
                  <div className="font-mono-data text-[11.5px] text-[#2DD4BF]">
                    {routeInfo.distanceKm.toFixed(2)} km · {routeInfo.durationMin} min walk · {routeInfo.source}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setRouteInfo(null);
                    setSelectedShelterId(null);
                  }}
                  aria-label="Clear route"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.12] bg-[#161618] text-zinc-300 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {routeError && (
            <p role="status" className="mt-2 px-1 text-[12px] text-[#F59E0B]">
              {routeError}
            </p>
          )}

          {!hasOfficialPolygon && (
            <p className="mt-2.5 flex items-center gap-1.5 px-1 text-[11.5px] text-[#71717A]">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              No official hazard polygon provided for this alert; showing verified nearby facilities only.
            </p>
          )}
        </SpotlightCard>

        <SpotlightCard className="p-5 md:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-[14.5px] font-semibold text-white">Nearest verified facilities</h3>
            <span className="font-mono-data text-[12px] text-zinc-500">{activeShelters.length} listed</span>
          </div>

          {activeShelters.length === 0 ? (
            <div className="rounded-xl border border-white/[0.08] bg-[#09090B] p-6 text-center space-y-2">
              <p className="text-[13.5px] font-medium text-[#FAFAFA]">
                No verified facilities available right now
              </p>
              <p className="text-[12.5px] leading-relaxed text-[#71717A]">
                ClearAlert never substitutes shelters from another city. Call {city.emergencyNumbers[0].number} or search Google Maps directly.
              </p>
              <a
                href={`https://www.google.com/maps/search/hospital+OR+emergency+shelter/@${originLat},${originLon},13z`}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#161618] px-3.5 text-[12.5px] font-medium text-[#FAFAFA] hover:border-white/[0.24]"
              >
                Search in Google Maps <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.07] border-t border-b border-white/[0.07] max-h-[430px] overflow-y-auto pr-1">
              {activeShelters.map((s) => {
                const gmapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLon}&destination=${s.lat},${s.lon}`;
                const dot = s.type === 'hospital' ? 'bg-blue-400' : s.type === 'fire_station' ? 'bg-amber-400' : 'bg-[#2DD4BF]';
                const isSelected = selectedShelterId === s.id;
                return (
                  <div key={s.id} className="py-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`h-2 w-2 rounded-full shrink-0 ${dot}`} />
                          <h4 className="truncate text-[14px] font-medium text-zinc-100">{s.name}</h4>
                        </div>
                        <p className="mt-0.5 truncate pl-4 text-[12.5px] text-zinc-500">{s.address}</p>
                      </div>
                      <div className="shrink-0 text-right font-mono-data text-[12px] text-zinc-300">
                        {s.distanceKm.toFixed(1)} km
                        <div className="text-[11px] text-zinc-500">{s.etaMinWalk} min</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pl-4">
                      <button
                        type="button"
                        onClick={() => handleShowRoute(s)}
                        disabled={routingLoading && isSelected}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer disabled:opacity-60 ${
                          isSelected
                            ? 'border-[#2DD4BF]/50 bg-[#2DD4BF]/12 text-[#2DD4BF]'
                            : 'border-white/[0.12] bg-[#161618] text-zinc-100 hover:border-white/[0.25]'
                        }`}
                      >
                        <Navigation className="h-3 w-3" />
                        {routingLoading && isSelected ? 'Routing...' : isSelected ? 'Route active' : 'Route on map'}
                      </button>
                      <a
                        href={gmapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/[0.10] bg-zinc-900 px-3 py-1.5 text-[12px] font-medium text-zinc-300 transition-colors hover:border-white/[0.22] hover:text-white"
                      >
                        Google Maps
                        <ExternalLink className="h-3 w-3 text-zinc-500" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </SpotlightCard>
      </div>
    </div>
  );
};

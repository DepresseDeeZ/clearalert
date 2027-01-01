import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { ExternalLink, Navigation } from 'lucide-react';
import { CityPreset, Language, OfficialAlert, Shelter } from '../lib/types';
import { UI_COPY } from '../lib/i18n';
import { SpotlightCard } from './ui/AceternityPrimitives';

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

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: [city.lat, city.lon],
      zoom: 13,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);

    if (alert.hazardRadiusMeters > 0) {
      L.circle([city.lat, city.lon], {
        radius: alert.hazardRadiusMeters,
        color: '#EF4444',
        fillColor: '#EF4444',
        fillOpacity: 0.14,
        weight: 1.5,
        dashArray: '5 5',
      }).addTo(map);
    }

    const homeIcon = L.divIcon({
      className: 'custom-home-pin',
      html: `<div style="width:14px;height:14px;border-radius:50%;background:#FFFFFF;border:3px solid #09090B;box-shadow:0 0 0 4px rgba(255,255,255,0.22);"></div>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
    });
    L.marker([city.lat, city.lon], { icon: homeIcon })
      .addTo(map)
      .bindPopup(`<strong>Your Home (${city.name})</strong>`);

    shelters.forEach((s) => {
      const color = s.type === 'hospital' ? '#60A5FA' : s.type === 'fire_station' ? '#F59E0B' : '#10B981';
      const icon = L.divIcon({
        className: 'custom-shelter-pin',
        html: `<div style="width:12px;height:12px;border-radius:50%;background:${color};border:2px solid #09090B;box-shadow:0 2px 8px rgba(0,0,0,0.5);"></div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6],
      });
      const gmapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${city.lat},${city.lon}&destination=${s.lat},${s.lon}`;
      L.marker([s.lat, s.lon], { icon })
        .addTo(map)
        .bindPopup(
          `<div style="min-width:190px"><strong>${s.name}</strong><br/><span style="font-size:12px;color:#A1A1AA">${s.address}</span><br/><a href="${gmapsUrl}" target="_blank" rel="noreferrer" style="display:inline-block;margin-top:6px;font-size:12px;font-weight:600;color:#60A5FA;">Navigate in Google Maps</a></div>`
        );
    });

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [city.lat, city.lon, city.name, alert.hazardRadiusMeters, alert.severity, shelters]);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
      <SpotlightCard className="p-4 md:col-span-7">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div>
            <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-white">{copy.safeHavensTitle}</h2>
            <p className="text-[12.5px] text-zinc-500">
              {loading ? 'Refreshing nearby facilities...' : shelterSource}
            </p>
          </div>
          <div className="flex items-center gap-4 text-[11.5px] text-zinc-400">
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-blue-400" /> Hospital</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Shelter</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" /> Rescue</span>
          </div>
        </div>
        <div ref={mapContainerRef} className="ac-dark-map h-[460px] w-full overflow-hidden rounded-xl border border-white/[0.08]" />
      </SpotlightCard>

      <SpotlightCard className="p-5 md:col-span-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[14.5px] font-semibold text-white">Nearest safe facilities</h3>
          <span className="font-mono-data text-[12px] text-zinc-500">{shelters.length} listed</span>
        </div>

        <div className="divide-y divide-white/[0.07] border-t border-b border-white/[0.07] max-h-[430px] overflow-y-auto pr-1">
          {shelters.map((s) => {
            const gmapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${city.lat},${city.lon}&destination=${s.lat},${s.lon}`;
            const dot = s.type === 'hospital' ? 'bg-blue-400' : s.type === 'fire_station' ? 'bg-amber-400' : 'bg-emerald-400';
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
                <div className="pl-4">
                  <a
                    href={gmapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.10] bg-zinc-900 px-3 py-1.5 text-[12px] font-medium text-zinc-200 transition-colors hover:border-white/[0.22] hover:text-white"
                  >
                    <Navigation className="h-3 w-3" />
                    Directions
                    <ExternalLink className="h-3 w-3 text-zinc-500" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </SpotlightCard>
    </div>
  );
};

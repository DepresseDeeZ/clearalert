import { apiUrl } from './apiBase';
import { countryToRegionalLang } from './languages';
import { CityPreset } from './types';

export function resolveCountryEmergencyWeb(isoCountryCode?: string | null): {
  agency: string;
  agencyUrl: string;
  numbers: { label: string; number: string; purpose: string }[];
} {
  const code = String(isoCountryCode || '').trim().toUpperCase();
  if (code === 'DE' || code === 'AT' || code === 'CH') {
    return {
      agency: code === 'DE' ? 'DWD / BBK NINA Civil Protection' : 'UN/EC GDACS & Local Civil Defense',
      agencyUrl: code === 'DE'
        ? 'https://www.bbk.bund.de/DE/Warnung-Vorsorge/Warn-App-NINA/nina_node.html'
        : 'https://www.gdacs.org/',
      numbers: [
        { label: 'Emergency / Fire / Medical', number: '112', purpose: 'EU-wide life-threatening emergencies' },
        { label: 'Police', number: '110', purpose: 'Immediate police assistance' },
        ...(code === 'DE' ? [{ label: 'Medical On-Call', number: '116 117', purpose: 'Non-emergency urgent care' }] : []),
      ],
    };
  }
  if (code === 'US' || code === 'CA') {
    return {
      agency: code === 'US' ? 'NOAA National Weather Service' : 'UN/EC GDACS & USGS',
      agencyUrl: code === 'US' ? 'https://www.weather.gov/' : 'https://www.gdacs.org/',
      numbers: [
        { label: 'Emergency / Police / Fire / EMS', number: '911', purpose: 'Nationwide life-threatening emergencies' },
        { label: 'Non-Emergency Services', number: '311', purpose: 'Local shelters and city services' },
        { label: 'Health & Crisis Helpline', number: '988', purpose: '24/7 crisis support line' },
      ],
    };
  }
  if (code === 'IN') {
    return {
      agency: 'UN/EC GDACS & NDMA Feed',
      agencyUrl: 'https://ndma.gov.in/',
      numbers: [
        { label: 'National Emergency', number: '112', purpose: 'All-in-one emergency helpline' },
        { label: 'Police', number: '100', purpose: 'Immediate police assistance' },
        { label: 'Ambulance', number: '108', purpose: 'Emergency medical transport' },
      ],
    };
  }
  if (code === 'GB') {
    return {
      agency: 'UN/EC GDACS & Local Civil Defense',
      agencyUrl: 'https://www.gdacs.org/',
      numbers: [
        { label: 'Emergency Services', number: '999', purpose: 'UK emergency dispatch' },
        { label: 'EU Fallback', number: '112', purpose: 'Works on UK mobile networks' },
        { label: 'NHS Urgent Care', number: '111', purpose: 'Non-emergency medical help' },
      ],
    };
  }
  if (code === 'JP') {
    return {
      agency: 'UN/EC GDACS & USGS Seismic',
      agencyUrl: 'https://www.jma.go.jp/jma/indexe.html',
      numbers: [
        { label: 'Fire / Ambulance', number: '119', purpose: 'Medical & fire emergencies' },
        { label: 'Police', number: '110', purpose: 'Police assistance' },
      ],
    };
  }
  if (code === 'AU') {
    return {
      agency: 'UN/EC GDACS & USGS',
      agencyUrl: 'https://www.gdacs.org/',
      numbers: [
        { label: 'Emergency Services', number: '000', purpose: 'Australia Triple Zero' },
        { label: 'Mobile Fallback', number: '112', purpose: 'Works out of home network' },
      ],
    };
  }
  if (code === 'BR') {
    return {
      agency: 'UN/EC GDACS & USGS',
      agencyUrl: 'https://www.gdacs.org/',
      numbers: [
        { label: 'Fire and Rescue', number: '193', purpose: 'Brazil fire/rescue' },
        { label: 'Ambulance (SAMU)', number: '192', purpose: 'Medical emergency' },
        { label: 'Police', number: '190', purpose: 'Police assistance' },
      ],
    };
  }
  return {
    agency: 'UN/EC GDACS & USGS',
    agencyUrl: 'https://www.gdacs.org/',
    numbers: [
      { label: 'International Emergency', number: '112', purpose: 'Standard GSM emergency number' },
    ],
  };
}

export async function detectBrowserLocation(options?: {
  maximumAge?: number;
  timeout?: number;
}): Promise<{ ok: true; city: CityPreset } | { ok: false; error: string }> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return { ok: false, error: 'Geolocation is not available in this browser.' };
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        let cityName = `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
        let country = 'Global';
        let countryCode = 'GLOBAL';

        try {
          const resp = await fetch(
            apiUrl(`/api/reverse-geocode?lat=${lat.toFixed(5)}&lon=${lon.toFixed(5)}`)
          );
          if (resp.ok) {
            const data = await resp.json();
            if (data?.ok) {
              if (data.city) cityName = String(data.city);
              if (data.country) country = String(data.country);
              if (data.countryCode) countryCode = String(data.countryCode).toUpperCase();
            }
          }
        } catch {
          // Coordinate fallback below
        }

        if (countryCode === 'GLOBAL') {
          if (lat >= 47 && lat <= 55.5 && lon >= 5.5 && lon <= 15.5) {
            cityName = 'Germany';
            country = 'Germany';
            countryCode = 'DE';
          } else if (lat >= 18 && lat <= 72 && lon >= -180 && lon <= -64) {
            country = 'United States';
            countryCode = 'US';
          }
        }

        const em = resolveCountryEmergencyWeb(countryCode);
        const city: CityPreset = {
          id: 'gps-current',
          name: cityName,
          country,
          countryCode,
          lat,
          lon,
          defaultLang: countryToRegionalLang(countryCode),
          officialAgency: em.agency,
          agencyUrl: em.agencyUrl,
          emergencyNumbers: em.numbers,
          coastal: false,
        };
        resolve({ ok: true, city });
      },
      () => {
        resolve({ ok: false, error: 'Location permission denied. Using Germany default or your chosen region.' });
      },
      {
        enableHighAccuracy: false,
        timeout: options?.timeout ?? 8000,
        maximumAge: options?.maximumAge ?? 60_000,
      }
    );
  });
}

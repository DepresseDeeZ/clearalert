import { LANGUAGES } from './languages';
import { Language } from './types';

export const LANGUAGE_OPTIONS: { code: Language; label: string; native: string; bcp47: string }[] =
  LANGUAGES.map((l) => ({ code: l.code, label: l.label, native: l.native, bcp47: l.bcp47 }));

export const BASE_UI_COPY: Record<
  'en' | 'hi' | 'de',
  {
    tagline: string;
    tabs: {
      alert: string;
      map: string;
      supplies: string;
      monitor: string;
      family: string;
    };
    safetyBanner: string;
    testBadge: string;
    officialLabel: string;
    clearAlertLabel: string;
    speakBtn: string;
    stopBtn: string;
    refreshGemini: string;
    countdownLabel: string;
    emergencyNumbers: string;
    navigateGoogleMaps: string;
    safeHavensTitle: string;
    suppliesTitle: string;
    photoAuditTitle: string;
    exportCsv: string;
    familyTitle: string;
    imSafe: string;
    needHelp: string;
    editProfile: string;
    resetChecklist: string;
    allClearTitle: string;
  }
> = {
  en: {
    tagline: 'Official warnings turned into calm, personal steps.',
    tabs: {
      alert: 'Alert',
      map: 'Safe Map',
      supplies: 'Supplies',
      monitor: 'Monitor',
      family: 'Family',
    },
    safetyBanner:
      'ClearAlert never predicts disasters or invents warnings. It only translates official alerts and displays verified emergency numbers.',
    testBadge: 'TEST SIMULATION',
    officialLabel: 'Official Alert (Verbatim)',
    clearAlertLabel: 'ClearAlert Action Plan',
    speakBtn: 'Listen in English',
    stopBtn: 'Stop Voice',
    refreshGemini: 'Refresh plan',
    countdownLabel: 'Action window',
    emergencyNumbers: 'Verified emergency numbers',
    navigateGoogleMaps: 'Navigate in Google Maps',
    safeHavensTitle: 'Nearest Safe Havens & Shelters',
    suppliesTitle: '72-Hour Household Reserve',
    photoAuditTitle: 'Monthly Photo Stock Audit',
    exportCsv: 'Export CSV (Sheets)',
    familyTitle: 'Family Safety Check-In',
    imSafe: "I'm safe",
    needHelp: 'I need help',
    editProfile: 'Household Profile',
    resetChecklist: 'Reset steps',
    allClearTitle: 'No active official emergency alerts.',
  },
  hi: {
    tagline: 'सरकारी चेतावनियाँ, आपके परिवार के लिए सरल और शांत कदम।',
    tabs: {
      alert: 'चेतावनी',
      map: 'सुरक्षित नक्शा',
      supplies: 'सामग्री',
      monitor: 'मॉनिटर',
      family: 'परिवार',
    },
    safetyBanner:
      'ClearAlert कभी भी आपदा की भविष्यवाणी नहीं करता या नकली चेतावनी नहीं बनाता। यह केवल सरकारी अलर्ट को सरल भाषा में समझाता है।',
    testBadge: 'टेस्ट सिमुलेशन',
    officialLabel: 'मूल सरकारी चेतावनी',
    clearAlertLabel: 'ClearAlert कार्य योजना',
    speakBtn: 'हिन्दी में सुनें',
    stopBtn: 'आवाज़ रोकें',
    refreshGemini: 'Gemini से फिर बनाएँ',
    countdownLabel: 'कार्रवाई समय-सीमा',
    emergencyNumbers: 'सत्यापित आपातकालीन नंबर',
    navigateGoogleMaps: 'Google Maps में रास्ता खोलें',
    safeHavensTitle: 'नज़दीकी सुरक्षित स्थान और आश्रय',
    suppliesTitle: '72-घंटे का घरेलू आपात भंडार',
    photoAuditTitle: 'मासिक फ़ोटो स्टॉक जाँच',
    exportCsv: 'CSV निर्यात (Sheets)',
    familyTitle: 'परिवार सुरक्षा चेक-इन',
    imSafe: 'मैं सुरक्षित हूँ',
    needHelp: 'मुझे मदद चाहिए',
    editProfile: 'परिवार प्रोफ़ाइल',
    resetChecklist: 'रीसेट करें',
    allClearTitle: 'अभी कोई सक्रिय सरकारी आपात चेतावनी नहीं है।',
  },
  de: {
    tagline: 'Amtliche Warnungen, ruhig und klar für Ihren Haushalt übersetzt.',
    tabs: {
      alert: 'Warnung',
      map: 'Schutzkarte',
      supplies: 'Vorrat',
      monitor: 'Monitor',
      family: 'Familie',
    },
    safetyBanner:
      'ClearAlert sagt keine Katastrophen voraus und erfindet keine Warnungen. Es erklärt ausschließlich amtliche Meldungen und geprüfte Notrufnummern.',
    testBadge: 'TESTSIMULATION',
    officialLabel: 'Amtliche Meldung (Original)',
    clearAlertLabel: 'ClearAlert Aktionsplan',
    speakBtn: 'Auf Deutsch anhören',
    stopBtn: 'Vorlesen stoppen',
    refreshGemini: 'Mit Gemini neu erstellen',
    countdownLabel: 'Zeitfenster',
    emergencyNumbers: 'Geprüfte Notrufnummern',
    navigateGoogleMaps: 'In Google Maps navigieren',
    safeHavensTitle: 'Nächste Schutzorte & Notunterkünfte',
    suppliesTitle: '72-Stunden-Haushaltsvorrat',
    photoAuditTitle: 'Monatlicher Foto-Vorratscheck',
    exportCsv: 'CSV exportieren (Sheets)',
    familyTitle: 'Familien-Sicherheitsstatus',
    imSafe: 'Ich bin sicher',
    needHelp: 'Ich brauche Hilfe',
    editProfile: 'Haushaltsprofil',
    resetChecklist: 'Zurücksetzen',
    allClearTitle: 'Derzeit keine aktiven amtlichen Notfallwarnungen.',
  },
};

export function getUiCopy(lang: Language) {
  if (lang === 'hi') return BASE_UI_COPY.hi;
  if (lang === 'de') return BASE_UI_COPY.de;
  return BASE_UI_COPY.en;
}

export const UI_COPY: Record<Language, (typeof BASE_UI_COPY)['en']> = new Proxy(
  BASE_UI_COPY as Record<Language, (typeof BASE_UI_COPY)['en']>,
  {
    get(target, prop: string) {
      if (prop in target) return target[prop as 'en' | 'hi' | 'de'];
      return target.en;
    },
  }
);

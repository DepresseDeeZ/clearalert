export type LanguageCode =
  | 'en' | 'de' | 'hi' | 'es' | 'fr' | 'ja' | 'pt' | 'ar' | 'ko' | 'zh'
  | 'it' | 'tr' | 'id' | 'tl' | 'th' | 'vi' | 'uk' | 'pl' | 'nl' | 'ru';

export interface LanguageMeta {
  code: LanguageCode;
  short: string;
  label: string;
  native: string;
  bcp47: string;
  voiceId: string;
  rtl?: boolean;
}

export const LANGUAGES: LanguageMeta[] = [
  { code: 'en', short: 'EN', label: 'English', native: 'English', bcp47: 'en-US', voiceId: 'Kore' },
  { code: 'de', short: 'DE', label: 'German', native: 'Deutsch', bcp47: 'de-DE', voiceId: 'de-de-advisor-3' },
  { code: 'hi', short: 'HI', label: 'Hindi', native: 'हिन्दी', bcp47: 'hi-IN', voiceId: 'hi-in-advisor-1' },
  { code: 'es', short: 'ES', label: 'Spanish', native: 'Español', bcp47: 'es-419', voiceId: 'es-419-advisor-1' },
  { code: 'fr', short: 'FR', label: 'French', native: 'Français', bcp47: 'fr-FR', voiceId: 'fr-fr-advisor-1' },
  { code: 'ja', short: 'JA', label: 'Japanese', native: '日本語', bcp47: 'ja-JP', voiceId: 'ja-jp-advisor-1' },
  { code: 'pt', short: 'PT', label: 'Portuguese', native: 'Português', bcp47: 'pt-BR', voiceId: 'pt-br-advisor-1' },
  { code: 'ar', short: 'AR', label: 'Arabic', native: 'العربية', bcp47: 'ar-001', voiceId: 'ar-001-advisor-1', rtl: true },
  { code: 'ko', short: 'KO', label: 'Korean', native: '한국어', bcp47: 'ko-KR', voiceId: 'ko-kr-advisor-1' },
  { code: 'zh', short: 'ZH', label: 'Chinese', native: '中文', bcp47: 'zh-CN', voiceId: 'zh-cn-concierge-1' },
  { code: 'it', short: 'IT', label: 'Italian', native: 'Italiano', bcp47: 'it-IT', voiceId: 'it-it-advisor-1' },
  { code: 'tr', short: 'TR', label: 'Turkish', native: 'Türkçe', bcp47: 'tr-TR', voiceId: 'tr-tr-storyteller-1' },
  { code: 'id', short: 'ID', label: 'Indonesian', native: 'Bahasa Indonesia', bcp47: 'id-ID', voiceId: 'id-id-podcaster-1' },
  { code: 'tl', short: 'TL', label: 'Filipino', native: 'Filipino', bcp47: 'fil-PH', voiceId: 'fil-ph-assistant-1' },
  { code: 'th', short: 'TH', label: 'Thai', native: 'ไทย', bcp47: 'th-TH', voiceId: 'th-th-podcaster-1' },
  { code: 'vi', short: 'VI', label: 'Vietnamese', native: 'Tiếng Việt', bcp47: 'vi-VN', voiceId: 'vi-vn-advisor-1' },
  { code: 'uk', short: 'UK', label: 'Ukrainian', native: 'Українська', bcp47: 'uk-UA', voiceId: 'uk-ua-advisor-1' },
  { code: 'pl', short: 'PL', label: 'Polish', native: 'Polski', bcp47: 'pl-PL', voiceId: 'pl-pl-advisor-1' },
  { code: 'nl', short: 'NL', label: 'Dutch', native: 'Nederlands', bcp47: 'nl-NL', voiceId: 'nl-nl-advisor-1' },
  { code: 'ru', short: 'RU', label: 'Russian', native: 'Русский', bcp47: 'ru-RU', voiceId: 'ru-ru-concierge-1' },
];

export const LANGUAGE_BY_CODE: Record<LanguageCode, LanguageMeta> = Object.fromEntries(
  LANGUAGES.map((l) => [l.code, l])
) as Record<LanguageCode, LanguageMeta>;

const COUNTRY_TO_LANG: Record<string, LanguageCode> = {
  DE: 'de', AT: 'de', CH: 'de',
  IN: 'hi',
  ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', US: 'es',
  FR: 'fr', BE: 'fr', CA: 'fr',
  JP: 'ja',
  BR: 'pt', PT: 'pt',
  SA: 'ar', AE: 'ar', EG: 'ar', JO: 'ar', MA: 'ar', QA: 'ar',
  KR: 'ko',
  CN: 'zh', TW: 'zh', HK: 'zh', SG: 'zh',
  IT: 'it',
  TR: 'tr',
  ID: 'id',
  PH: 'tl',
  TH: 'th',
  VN: 'vi',
  UA: 'uk',
  PL: 'pl',
  NL: 'nl',
  RU: 'ru',
};

export function countryToRegionalLang(isoCountryCode?: string | null): LanguageCode {
  const code = String(isoCountryCode || '').trim().toUpperCase();
  return COUNTRY_TO_LANG[code] || 'es';
}

export function getLanguageMeta(code?: string | null): LanguageMeta {
  const base = String(code || 'en').trim().toLowerCase().split(/[-_]/)[0];
  if (base === 'fil') return LANGUAGE_BY_CODE.tl;
  if (base === 'cmn' || base === 'yue') return LANGUAGE_BY_CODE.zh;
  return (LANGUAGE_BY_CODE as Record<string, LanguageMeta>)[base] || LANGUAGE_BY_CODE.en;
}

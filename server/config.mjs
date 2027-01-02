/**
 * Central verified model identifiers, safety policy, and server constants.
 * All Gemini model IDs verified against official Google Gemini API docs (MCP).
 */
export const MODELS = {
  text: 'gemini-3.5-flash-lite',
  decision: 'gemini-decision-2',
  ttsPrimary: 'gemini-3.8-flash-tts',
  ttsFallback: 'gemini-3.8-flash-lite-tts',
  ttsVoice: 'Kore',
};

export const SUPPORTED_LANGUAGES = {
  en: { label: 'English', nativeLabel: 'English', bcp47: 'en-US', promptName: 'English', voice: 'Kore', style: 'calm, warm, natural human emergency guidance with crisp articulation and measured pacing', unknownFallback: 'I cannot answer that from the official alert. Follow local emergency instructions.', photoDisclaimer: 'Preliminary visual guidance only. This does not replace official emergency responders or structural inspection.' },
  de: { label: 'German', nativeLabel: 'Deutsch', bcp47: 'de-DE', promptName: 'German', voice: 'de-de-advisor-3', style: 'ruhige, warme, natuerliche Notfallanleitung mit klarem Tempo und sauberer Aussprache', unknownFallback: 'Dazu steht nichts in der amtlichen Warnung. Bitte folgen Sie den lokalen Notfallhinweisen.', photoDisclaimer: 'Dies ist nur eine vorlaeufige Foto-Einschaetzung und ersetzt keine amtliche Einsatzleitung oder statische Pruefung.' },
  hi: { label: 'Hindi', nativeLabel: 'हिन्दी', bcp47: 'hi-IN', promptName: 'Hindi (Devanagari script)', voice: 'hi-in-advisor-1', style: 'शांत, सहज और स्पष्ट आपातकालीन मार्गदर्शन, साफ उच्चारण और धीमी गति के साथ', unknownFallback: 'सरकारी चेतावनी में इसकी जानकारी नहीं है। स्थानीय आपातकालीन निर्देशों का पालन करें।', photoDisclaimer: 'यह केवल फ़ोटो पर आधारित प्रारंभिक सहायता है। यह सरकारी आपातकालीन मूल्यांकन या इंजीनियरिंग जाँच का विकल्प नहीं है।' },
  es: { label: 'Spanish', nativeLabel: 'Español', bcp47: 'es-419', promptName: 'Spanish', voice: 'es-419-advisor-1', style: 'voz humana tranquila, clara y pausada para guiar pasos de emergencia con naturalidad', unknownFallback: 'No puedo responder eso a partir de la alerta oficial. Siga las instrucciones de emergencia locales.', photoDisclaimer: 'Guia visual preliminar solamente. No reemplaza a los servicios de emergencia ni a una inspeccion estructural.' },
  fr: { label: 'French', nativeLabel: 'Français', bcp47: 'fr-FR', promptName: 'French', voice: 'fr-fr-advisor-1', style: 'voix humaine calme, rassurante et tres claire avec un debit mesure', unknownFallback: 'Cette information ne figure pas dans l alerte officielle. Suivez les consignes de secours locales.', photoDisclaimer: 'Analyse visuelle preliminaire uniquement. Elle ne remplace pas les secours officiels ni une expertise.' },
  ja: { label: 'Japanese', nativeLabel: '日本語', bcp47: 'ja-JP', promptName: 'Japanese', voice: 'ja-jp-advisor-1', style: '落ち着いて聞き取りやすい自然な声で、ゆっくり丁寧に安全行動を伝える', unknownFallback: '公式警報にその情報はありません。地域の緊急指示に従ってください。', photoDisclaimer: 'これは写真に基づく初期確認であり、公式の救助機関や構造点検の代わりにはなりません。' },
  pt: { label: 'Portuguese', nativeLabel: 'Português', bcp47: 'pt-BR', promptName: 'Portuguese', voice: 'pt-br-advisor-1', style: 'voz humana calma, acolhedora e clara, com ritmo pausado para emergencia', unknownFallback: 'Nao e possivel responder isso com base no alerta oficial. Siga as instrucoes locais de emergencia.', photoDisclaimer: 'Orientacao visual preliminar apenas. Nao substitui equipes de emergencia nem vistoria estrutural.' },
  ar: { label: 'Arabic', nativeLabel: 'العربية', bcp47: 'ar-001', promptName: 'Arabic', voice: 'ar-001-advisor-1', style: 'صوت بشري هادئ وواضح ومطمئن بنبرة ثابتة ومخارج حروف دقيقة', unknownFallback: 'لا تتوفر هذه المعلومة في التحذير الرسمي. اتبع تعليمات الطوارئ المحلية.', photoDisclaimer: 'هذه مجرد قراءة بصرية أولية ولا تغني عن فرق الطوارئ أو الفحص الإنشائي الرسمي.' },
  ko: { label: 'Korean', nativeLabel: '한국어', bcp47: 'ko-KR', promptName: 'Korean', voice: 'ko-kr-advisor-1', style: '차분하고 자연스러운 목소리로 또렷하고 안정적인 속도로 안내한다', unknownFallback: '공식 경보에 해당 정보가 없습니다. 지역 긴급 안내를 따르세요.', photoDisclaimer: '사진을 통한 예비 안내일 뿐이며 공식 구조 기관이나 안전 점검을 대신하지 않습니다.' },
  zh: { label: 'Chinese', nativeLabel: '中文', bcp47: 'zh-CN', promptName: 'Simplified Chinese', voice: 'zh-cn-concierge-1', style: '沉稳、自然、清晰的人声，语速适中，让人安心听清安全步骤', unknownFallback: '官方警报中没有相关信息。请遵循当地应急指示。', photoDisclaimer: '仅为照片初步参考，不能替代官方应急人员或建筑安全检查。' },
  it: { label: 'Italian', nativeLabel: 'Italiano', bcp47: 'it-IT', promptName: 'Italian', voice: 'it-it-advisor-1', style: 'voce umana calma, naturale e nitida con ritmo regolare', unknownFallback: 'Questa informazione non e presente nell allerta ufficiale. Segui le istruzioni locali.', photoDisclaimer: 'Solo una valutazione visiva preliminare. Non sostituisce i soccorsi ufficiali o verifiche tecniche.' },
  tr: { label: 'Turkish', nativeLabel: 'Türkçe', bcp47: 'tr-TR', promptName: 'Turkish', voice: 'tr-tr-storyteller-1', style: 'sakin, dogal, anlasilir ve guven veren insan sesi, olculu konusma hizi', unknownFallback: 'Resmi uyarida bu bilgi yer almiyor. Yerel acil durum talimatlarini izleyin.', photoDisclaimer: 'Yalnizca on gorsel degerlendirmedir. Resmi ekiplerin veya yapi denetiminin yerini tutmaz.' },
  id: { label: 'Indonesian', nativeLabel: 'Bahasa Indonesia', bcp47: 'id-ID', promptName: 'Indonesian', voice: 'id-id-podcaster-1', style: 'suara manusia yang tenang, hangat, jelas, dan mudah dipahami dengan tempo sedang', unknownFallback: 'Informasi tersebut tidak ada dalam peringatan resmi. Ikuti arahan darurat setempat.', photoDisclaimer: 'Hanya panduan visual awal dan tidak menggantikan petugas resmi atau inspeksi bangunan.' },
  tl: { label: 'Filipino', nativeLabel: 'Filipino', bcp47: 'fil-PH', promptName: 'Filipino (Tagalog)', voice: 'fil-ph-assistant-1', style: 'kalmado, natural, at malinaw na boses ng tao na may tamang bilis ng pagsasalita', unknownFallback: 'Walang ganoong detalye sa opisyal na babala. Sundin ang lokal na gabay sa sakuna.', photoDisclaimer: 'Pansamantalang gabay na biswal lamang ito at hindi pamalit sa opisyal na inspeksyon o rescuer.' },
  th: { label: 'Thai', nativeLabel: 'ไทย', bcp47: 'th-TH', promptName: 'Thai', voice: 'th-th-podcaster-1', style: 'น้ำเสียงมนุษย์ที่สงบ อบอุ่น ชัดเจน และจังหวะพูดสม่ำเสมอ', unknownFallback: 'ไม่มีข้อมูลนี้ในประกาศเตือนอย่างเป็นทางการ กรุณาปฏิบัติตามคำแนะนำฉุกเฉินในพื้นที่', photoDisclaimer: 'เป็นเพียงการประเมินภาพเบื้องต้น ไม่สามารถใช้แทนเจ้าหน้าที่กู้ภัยหรือการตรวจโครงสร้างได้' },
  vi: { label: 'Vietnamese', nativeLabel: 'Tiếng Việt', bcp47: 'vi-VN', promptName: 'Vietnamese', voice: 'vi-vn-advisor-1', style: 'giong noi tu nhien, binh tinh, ro rang voi toc do vua phai', unknownFallback: 'Thong tin nay khong co trong canh bao chinh thuc. Hay lam theo huong dan khan cap dia phuong.', photoDisclaimer: 'Chi la huong dan truc quan so bo, khong thay the luc luong cuu ho hoac kiem tra cong trinh.' },
  uk: { label: 'Ukrainian', nativeLabel: 'Українська', bcp47: 'uk-UA', promptName: 'Ukrainian', voice: 'uk-ua-advisor-1', style: 'спокійний, природний і чіткий голос у помірному темпі', unknownFallback: 'У офіційному попередженні немає цієї інформації. Дотримуйтесь місцевих інструкцій.', photoDisclaimer: 'Це лише попередня візуальна оцінка і вона не замінює рятувальників або огляд будівлі.' },
  pl: { label: 'Polish', nativeLabel: 'Polski', bcp47: 'pl-PL', promptName: 'Polish', voice: 'pl-pl-advisor-1', style: 'spokojny, naturalny i wyrazny glos ludzki w rownym tempie', unknownFallback: 'Ta informacja nie znajduje sie w oficjalnym ostrzezeniu. Stosuj sie do lokalnych zalecen.', photoDisclaimer: 'To tylko wstepna ocena zdjecia i nie zastepuje sluzb ratunkowych ani kontroli technicznej.' },
  nl: { label: 'Dutch', nativeLabel: 'Nederlands', bcp47: 'nl-NL', promptName: 'Dutch', voice: 'nl-nl-advisor-1', style: 'kalme, natuurlijke en duidelijke stem met rustig spreektempo', unknownFallback: 'Deze informatie staat niet in de officiele waarschuwing. Volg de lokale noodinstructies.', photoDisclaimer: 'Alleen een voorlopige visuele inschatting. Vervangt geen hulpdiensten of bouwkundige keuring.' },
  ru: { label: 'Russian', nativeLabel: 'Русский', bcp47: 'ru-RU', promptName: 'Russian', voice: 'ru-ru-concierge-1', style: 'спокойный, естественный и четкий голос с размеренным темпом речи', unknownFallback: 'Этой информации нет в официальном предупреждении. Следуйте местным указаниям.', photoDisclaimer: 'Это лишь предварительная визуальная оценка, она не заменяет службы спасения или осмотр.' },
};

export const SUPPORTED_LANGUAGE_CODES = Object.keys(SUPPORTED_LANGUAGES);

export const TTS_VOICE_BY_LANG = Object.fromEntries(
  Object.entries(SUPPORTED_LANGUAGES).map(([code, meta]) => [code, meta.voice])
);

export const FAST_GEN_CONFIG = { thinking_level: 'minimal' };

export const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://localhost:8081',
  'http://localhost:19006',
  'https://clearalert.umangraval.me',
];

export const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_SHELTER_RADIUS_KM = 25;
export const PADERBORN_CENTER = { lat: 51.7189, lon: 8.7575 };

export const SAFETY_POLICY = [
  'Official warnings must remain accessible in their original wording.',
  'Gemini may explain or simplify warnings, but must not replace the original source.',
  'Gemini must not invent evacuation instructions.',
  'Gemini must not invent emergency telephone numbers.',
  'Gemini must not claim a location is safe without authoritative evidence.',
  'Uncertain information must be explicitly labelled.',
  'Missing information must remain missing rather than being fabricated.',
  'Simulated scenarios must be visibly labelled as DEMO DATA: NOT AN OFFICIAL EMERGENCY WARNING.',
  'Emergency guidance must distinguish official instructions from general preparedness suggestions.',
  'Gemini must never provide clinical, medical, or mental-health advice; mention only practical preparedness logistics (such as packing prescribed medicines or mobility aids).',
  'ClearAlert never replaces official emergency services or civil protection agencies.',
];

export const PADERBORN_REFERENCE_SHELTERS = [
  {
    id: 'pb-1',
    name: 'St. Vincenz-Krankenhaus Paderborn',
    type: 'hospital',
    lat: 51.7204,
    lon: 8.7545,
    address: 'Am Busdorf 2, 33098 Paderborn',
    note: '24/7 emergency department on elevated ground',
    verification: 'cached-regional-reference',
  },
  {
    id: 'pb-3',
    name: 'Schutzenhof Paderborn',
    type: 'shelter',
    lat: 51.7248,
    lon: 8.7618,
    address: 'Schutzenplatz 1, 33102 Paderborn',
    note: 'Large municipal gathering hall',
    verification: 'cached-regional-reference',
  },
  {
    id: 'pb-4',
    name: 'Bruderkrankenhaus St. Josef',
    type: 'hospital',
    lat: 51.7186,
    lon: 8.7676,
    address: 'Husener Str. 46, 33098 Paderborn',
    note: 'Emergency medical center with backup power',
    verification: 'cached-regional-reference',
  },
  {
    id: 'pb-2',
    name: 'Feuerwehr Paderborn (Hauptwache)',
    type: 'fire_station',
    lat: 51.7145,
    lon: 8.742,
    address: 'Breslauer Str. 36, 33098 Paderborn',
    note: 'Rescue and civil defense coordination hub',
    verification: 'cached-regional-reference',
  },
];

export const TTS_STYLE_BY_LANG = Object.fromEntries(
  Object.entries(SUPPORTED_LANGUAGES).map(([code, meta]) => [code, meta.style])
);

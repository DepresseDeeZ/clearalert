import {
  CityPreset,
  ClearAlertPlan,
  HazardScenarioId,
  HouseholdProfile,
  Language,
  OfficialAlert,
  SupplyItem,
} from '../lib/types';

export const CITY_PRESETS: CityPreset[] = [
  {
    id: 'los-angeles',
    name: 'Los Angeles',
    country: 'United States',
    countryCode: 'US',
    lat: 34.0522,
    lon: -118.2437,
    defaultLang: 'en',
    officialAgency: 'NOAA National Weather Service',
    agencyUrl: 'https://www.weather.gov/lox/',
    coastal: true,
    emergencyNumbers: [
      { label: 'Emergency / Police / Fire / EMS', number: '911', purpose: 'US nationwide life-threatening emergencies' },
      { label: 'Non-Emergency City Services', number: '311', purpose: 'Local shelter updates and city services' },
      { label: 'Health & Crisis Helpline', number: '988', purpose: '24/7 crisis support line' },
    ],
  },
  {
    id: 'new-york',
    name: 'New York',
    country: 'United States',
    countryCode: 'US',
    lat: 40.7128,
    lon: -74.006,
    defaultLang: 'en',
    officialAgency: 'NOAA National Weather Service',
    agencyUrl: 'https://www.weather.gov/okx/',
    coastal: true,
    emergencyNumbers: [
      { label: 'Emergency / Police / Fire / EMS', number: '911', purpose: 'US nationwide life-threatening emergencies' },
      { label: 'NYC Services / Notify NYC', number: '311', purpose: 'Local shelter updates and transit advisories' },
      { label: 'Health & Crisis Helpline', number: '988', purpose: '24/7 crisis support line' },
    ],
  },
  {
    id: 'paderborn',
    name: 'Paderborn',
    country: 'Germany',
    countryCode: 'DE',
    lat: 51.7189,
    lon: 8.7575,
    defaultLang: 'de',
    officialAgency: 'DWD / BBK NINA Civil Protection',
    agencyUrl: 'https://www.bbk.bund.de/DE/Warnung-Vorsorge/Warn-App-NINA/nina_node.html',
    coastal: false,
    emergencyNumbers: [
      { label: 'Emergency / Fire / Medical', number: '112', purpose: 'EU-wide life-threatening emergencies' },
      { label: 'Police', number: '110', purpose: 'Immediate police assistance' },
      { label: 'Medical On-Call', number: '116 117', purpose: 'Non-emergency urgent care' },
    ],
  },
  {
    id: 'mumbai',
    name: 'Mumbai',
    country: 'India',
    countryCode: 'IN',
    lat: 19.076,
    lon: 72.8777,
    defaultLang: 'hi',
    officialAgency: 'UN/EC GDACS & NDMA Feed',
    agencyUrl: 'https://ndma.gov.in/',
    coastal: true,
    emergencyNumbers: [
      { label: 'National Emergency', number: '112', purpose: 'All-in-one emergency helpline' },
      { label: 'Disaster Helpline (BMC)', number: '1916', purpose: 'Mumbai flood & civic emergencies' },
      { label: 'Ambulance', number: '108', purpose: 'Emergency medical transport' },
      { label: 'Fire Brigade', number: '101', purpose: 'Fire & rescue dispatch' },
    ],
  },
  {
    id: 'tokyo',
    name: 'Tokyo',
    country: 'Japan',
    countryCode: 'JP',
    lat: 35.6762,
    lon: 139.6503,
    defaultLang: 'ja',
    officialAgency: 'UN/EC GDACS & USGS Seismic',
    agencyUrl: 'https://www.jma.go.jp/jma/indexe.html',
    coastal: true,
    emergencyNumbers: [
      { label: 'Fire / Ambulance', number: '119', purpose: 'Medical & fire emergencies' },
      { label: 'Police', number: '110', purpose: 'Police assistance' },
      { label: 'Coast Guard', number: '118', purpose: 'Maritime / coastal emergencies' },
    ],
  },
];

export const DEFAULT_PROFILE: HouseholdProfile = {
  cityId: 'los-angeles',
  city: 'Los Angeles, United States',
  age: 26,
  hasPets: true,
  livingAlone: false,
  mobilityLevel: 'limited',
  medicalConditions: 'Daily heart medication (elderly household member)',
  ageGroups: ['adult', 'elderly', 'child'],
  mobilityNotes: 'Grandmother uses a walker and lives on the ground floor.',
  lastStockCheck: new Date(Date.now() - 22 * 24 * 60 * 60 * 1000).toISOString(),
  checkIntervalDays: 30,
  members: [
    { id: 'm1', name: 'Umang (You)', role: 'self', age: 26, note: 'Primary household contact', status: 'safe', updatedAt: new Date().toISOString() },
    { id: 'm2', name: 'Dadi (Grandma)', role: 'elderly', age: 74, note: 'Needs heart meds + walker', status: 'pending', updatedAt: new Date().toISOString() },
    { id: 'm3', name: 'Aarav', role: 'child', age: 7, note: 'Spare clothes & comfort item', status: 'safe', updatedAt: new Date().toISOString() },
    { id: 'm4', name: 'Milo (Dog)', role: 'pet', age: 4, note: 'Leash + 3 days kibble', status: 'pending', updatedAt: new Date().toISOString() },
  ],
};

export function getOfficialAlert(scenario: HazardScenarioId, city: CityPreset): OfficialAlert {
  const issuedAt = new Date().toISOString();
  switch (scenario) {
    case 'flood':
      return {
        id: 'flood',
        title: `Urban Flood Warning: ${city.name}`,
        source: city.officialAgency,
        issuedAt,
        severity: 'warning',
        isTest: true,
        countdownMinutes: 90,
        hazardRadiusMeters: 2200,
        verifiedSourceUrl: city.agencyUrl,
        officialText: `TEST ALERT: NOT AN ACTUAL EMERGENCY. Official hydrological bulletin for low-lying streets and basement zones in ${city.name}: cumulative rainfall expected to exceed 45 mm/3h with localized surface runoff and rising drainage levels. Avoid underground garages, basements, and submerged roadways. Prepare to move vulnerable persons and essential medical supplies to elevated floors. Monitor municipal broadcasts and dial ${city.emergencyNumbers[0].number} only for life-threatening emergencies.`,
      };
    case 'tsunami':
      return {
        id: 'tsunami',
        title: `Coastal Tsunami Advisory: ${city.name}`,
        source: city.officialAgency,
        issuedAt,
        severity: 'warning',
        isTest: true,
        countdownMinutes: 25,
        hazardRadiusMeters: 3800,
        verifiedSourceUrl: city.agencyUrl,
        officialText: `TEST ALERT: NOT AN ACTUAL EMERGENCY. Simulated coastal sea-level advisory following an offshore seismic event. Residents within 2 km of coastal flats or low-lying estuaries near ${city.name} should immediately move inland and to higher ground above 10 m elevation on foot. Do not wait to collect vehicles. Remain at designated safe havens until the official all-clear is issued.`,
      };
    case 'heatwave':
      return {
        id: 'heatwave',
        title: `Extreme Heat Warning: ${city.name}`,
        source: city.officialAgency,
        issuedAt,
        severity: 'watch',
        isTest: true,
        countdownMinutes: 180,
        hazardRadiusMeters: 5000,
        verifiedSourceUrl: city.agencyUrl,
        officialText: `TEST ALERT: NOT AN ACTUAL EMERGENCY. Meteorological heat advisory for ${city.name}: afternoon ambient temperatures forecasted above 37°C with elevated overnight minimums. High risk of heat exhaustion for elderly adults, young children, and outdoor workers. Restrict strenuous activity between 11:00 and 17:00, hydrate regularly, close sun-facing shutters, and check on dependent neighbors.`,
      };
    case 'clear':
    default:
      return {
        id: 'clear',
        title: `All Clear: ${city.name}`,
        source: city.officialAgency,
        issuedAt,
        severity: 'clear',
        isTest: true,
        countdownMinutes: 0,
        hazardRadiusMeters: 0,
        verifiedSourceUrl: city.agencyUrl,
        officialText: `No active emergency warning for ${city.name}. Continue routine monthly emergency-kit checks and verify family contact details.`,
      };
  }
}

export function buildDemoPlan(
  alert: OfficialAlert,
  profile: HouseholdProfile,
  lang: Language
): ClearAlertPlan {
  const hasElderly = profile.members.some((m) => m.role === 'elderly');
  const hasChild = profile.members.some((m) => m.role === 'child');
  const hasPets = profile.hasPets || profile.members.some((m) => m.role === 'pet');

  if (alert.id === 'clear') {
    const clearCopy: Partial<Record<Language, ClearAlertPlan>> = {
      en: {
        headline: 'Everything is calm: good time for a quick readiness check.',
        plainSummary: 'There are no active official alerts for your area. Keep your emergency stock updated so your household stays ready.',
        spokenScript: `All clear for ${profile.city}. There are no active emergency warnings right now. Consider checking your drinking water and medicine dates this month.`,
        mode: 'demo',
        model: 'local-deterministic-engine',
        steps: [
          { id: 'c1', title: 'Review emergency water & food', detail: `Ensure at least ${profile.members.length * 9} L of sealed drinking water is stored.`, priority: 'prepare', forWho: 'Whole household', suppliesToGrab: ['Water bottles', 'Canned food'] },
          { id: 'c2', title: 'Check phone & power bank charge', detail: 'Keep backup batteries topped up to 80%+ for unexpected outages.', priority: 'prepare', forWho: 'Everyone', suppliesToGrab: ['Power bank', 'Flashlight'] },
        ],
      },
      hi: {
        headline: 'अभी स्थिति शांत है: तैयारी जाँचने का अच्छा समय है।',
        plainSummary: 'आपके क्षेत्र में कोई सक्रिय सरकारी चेतावनी नहीं है। महीने में एक बार अपना आपात भंडार जांच लें।',
        spokenScript: `${profile.city} में अभी कोई आपात चेतावनी नहीं है। सब शांत है। कृपया इस महीने अपने पानी और दवाइयों की तारीख जांच लें।`,
        mode: 'demo',
        model: 'local-deterministic-engine',
        steps: [
          { id: 'c1', title: 'पानी और राशन जांचें', detail: `परिवार के लिए कम से कम ${profile.members.length * 9} लीटर पीने का पानी रखें।`, priority: 'prepare', forWho: 'पूरा परिवार', suppliesToGrab: ['पीने का पानी', 'सूखा राशन'] },
          { id: 'c2', title: 'पावर बैंक और टॉर्च चार्ज रखें', detail: 'बिजली कटने की स्थिति के लिए बैकअप बैटरी तैयार रखें।', priority: 'prepare', forWho: 'सभी सदस्य', suppliesToGrab: ['पावर बैंक', 'टॉर्च'] },
        ],
      },
      de: {
        headline: 'Alles ruhig. Ein guter Moment für einen kurzen Vorsorge-Check.',
        plainSummary: 'Für Ihre Region liegen derzeit keine aktiven amtlichen Warnungen vor. Prüfen Sie einmal im Monat Ihren Notvorrat.',
        spokenScript: `Entwarnung für ${profile.city}. Derzeit gibt es keine aktiven Notfallwarnungen. Prüfen Sie bei Gelegenheit Ihren Wasservorrat und wichtige Medikamente.`,
        mode: 'demo',
        model: 'local-deterministic-engine',
        steps: [
          { id: 'c1', title: 'Wasservorrat prüfen', detail: `Halten Sie mindestens ${profile.members.length * 9} Liter Trinkwasser bereit.`, priority: 'prepare', forWho: 'Gesamter Haushalt', suppliesToGrab: ['Trinkwasser', 'Haltbare Lebensmittel'] },
          { id: 'c2', title: 'Powerbank & Taschenlampe laden', detail: 'Für unerwartete Stromausfälle Backup-Akkus voll geladen halten.', priority: 'prepare', forWho: 'Alle', suppliesToGrab: ['Powerbank', 'Taschenlampe'] },
        ],
      },
    };
    return clearCopy[lang] || clearCopy.en!;
  }

  if (alert.id === 'tsunami') {
    const map: Partial<Record<Language, ClearAlertPlan>> = {
      en: {
        headline: 'Move inland to higher ground right now: do not wait for your car.',
        plainSummary: `TEST SIMULATION: Based on the official coastal advisory for ${profile.city}, low-lying shoreline areas could experience sudden water surges. Leave on foot toward elevated shelter immediately.`,
        spokenScript: `Test alert for ${profile.city}. Move inland and to higher ground immediately on foot. Grab only essential medicines, documents, and family members. Open Safe Map for the nearest elevated shelter.`,
        mode: 'demo',
        model: 'local-deterministic-engine',
        steps: [
          { id: 't1', title: 'Leave low-lying zones immediately', detail: 'Walk uphill away from the coast or river mouth. Skip cars to avoid traffic jams.', priority: 'now', forWho: 'Whole household', suppliesToGrab: ['Sturdy shoes', 'ID folder'] },
          { id: 't2', title: hasElderly ? 'Assist elderly & mobility aid first' : 'Take your go-bag & phone', detail: hasElderly ? 'Bring heart medication, glasses, and walker. Ask a neighbor if you need lifting help.' : 'Keep phone on low-power mode with emergency contacts ready.', priority: 'now', forWho: hasElderly ? 'Elderly member' : 'Primary adult', suppliesToGrab: ['Daily medicines', 'Charger / power bank'] },
          { id: 't3', title: hasChild ? 'Keep children beside you' : 'Account for everyone', detail: hasChild ? 'Hold hands while walking uphill. Pack water and one small comfort item.' : 'Send an "I\'m safe" check-in once you reach higher ground.', priority: 'soon', forWho: hasChild ? 'Children' : 'Household members', suppliesToGrab: ['Drinking water', 'Flashlight'] },
          { id: 't4', title: hasPets ? 'Bring pet leash & carrier' : 'Head to mapped safe haven', detail: hasPets ? 'Keep pets leashed or in a carrier before exiting.' : 'Stay at higher ground until the official all-clear message.', priority: 'soon', forWho: hasPets ? 'Pets' : 'Everyone', suppliesToGrab: ['Leash / carrier', 'Small pet food pouch'] },
        ],
      },
      hi: {
        headline: 'तुरंत ऊँचे और अंदरूनी सुरक्षित स्थान की ओर पैदल निकलें।',
        plainSummary: `टेस्ट सिमुलेशन: ${profile.city} की तटीय चेतावनी के अनुसार निचले इलाकों में अचानक पानी भर सकता है। गाड़ी का इंतज़ार न करें, तुरंत पैदल ऊँची जगह जाएँ।`,
        spokenScript: `यह ${profile.city} के लिए टेस्ट चेतावनी है। तुरंत निचला इलाका छोड़कर ऊँची जगह पैदल जाएँ। केवल ज़रूरी दवाइयाँ, कागज़ात और पानी साथ लें। नज़दीकी आश्रय देखने के लिए सुरक्षित नक्शा खोलें।`,
        mode: 'demo',
        model: 'local-deterministic-engine',
        steps: [
          { id: 't1', title: 'तटीय क्षेत्र तुरंत छोड़ें', detail: 'समुद्र तट या निचले रास्तों से दूर ऊँचाई पर पैदल जाएँ। ट्रैफ़िक से बचने के लिए गाड़ी न निकालें।', priority: 'now', forWho: 'पूरा परिवार', suppliesToGrab: ['मज़बूत जूते', 'पहचान पत्र'] },
          { id: 't2', title: hasElderly ? 'बुज़ुर्गों और दवाइयों को पहले संभालें' : 'इमरजेंसी बैग और फ़ोन साथ लें', detail: hasElderly ? 'दिल की दवाइयाँ, चश्मा और वॉकर साथ लें। जरूरत हो तो पड़ोसी की मदद लें।' : 'बैटरी बचाने के लिए फ़ोन पावर-सेव मोड पर रखें।', priority: 'now', forWho: hasElderly ? 'बुज़ुर्ग सदस्य' : 'मुख्य सदस्य', suppliesToGrab: ['रोज़ की दवाइयाँ', 'पावर बैंक'] },
          { id: 't3', title: hasChild ? 'बच्चों को अपने पास रखें' : 'सभी सदस्यों की गिनती करें', detail: hasChild ? 'बच्चे का हाथ पकड़कर साथ चलें और पीने का पानी रखें।' : 'ऊँची जगह पहुँचते ही "मैं सुरक्षित हूँ" स्टेटस अपडेट करें।', priority: 'soon', forWho: hasChild ? 'बच्चे' : 'परिवार', suppliesToGrab: ['पीने का पानी', 'टॉर्च'] },
          { id: 't4', title: hasPets ? 'पालतू जानवर का पट्टा साथ लें' : 'आधिकारिक घोषणा तक रुकें', detail: hasPets ? 'बाहर निकलने से पहले पट्टा या कैरियर ज़रूर लगाएँ।' : 'जब तक सरकारी "ऑल क्लियर" न आए, वापस तट पर न जाएँ।', priority: 'soon', forWho: hasPets ? 'पालतू जानवर' : 'सभी', suppliesToGrab: ['पट्टा / कैरियर', 'पेट फ़ूड'] },
        ],
      },
      de: {
        headline: 'Begeben Sie sich sofort zu Fuß auf höher gelegenes Gelände.',
        plainSummary: `TESTSIMULATION: Laut amtlicher Küstenwarnung für ${profile.city} drohen in flachen Küstenbereichen plötzliche Wellen. Nehmen Sie nicht das Auto, sondern gehen Sie sofort zu Fuß landeinwärts.`,
        spokenScript: `Testwarnung für ${profile.city}. Verlassen Sie sofort tiefliegende Gebiete und gehen Sie zu Fuß auf höheres Gelände. Nehmen Sie nur wichtige Medikamente, Ausweise und Wasser mit.`,
        mode: 'demo',
        model: 'local-deterministic-engine',
        steps: [
          { id: 't1', title: 'Gefahrenzone sofort verlassen', detail: 'Gehen Sie zu Fuß bergauf und weg vom Wasser. Nutzen Sie kein Auto, um Staus zu vermeiden.', priority: 'now', forWho: 'Gesamter Haushalt', suppliesToGrab: ['Festes Schuhwerk', 'Ausweise'] },
          { id: 't2', title: hasElderly ? 'Ältere Angehörige zuerst begleiten' : 'Notfalltasche mitnehmen', detail: hasElderly ? 'Medikamente, Brille und Gehhilfe einpacken. Bei Bedarf Nachbarn um Hilfe bitten.' : 'Smartphone im Energiesparmodus lassen.', priority: 'now', forWho: hasElderly ? 'Ältere Person' : 'Erwachsene', suppliesToGrab: ['Medikamente', 'Powerbank'] },
          { id: 't3', title: hasChild ? 'Kinder eng bei sich halten' : 'Vollzähligkeit prüfen', detail: hasChild ? 'An die Hand nehmen, Trinkwasser und eine kleine Decke einpacken.' : 'Sobald Sie oben sind, „Ich bin sicher“ antippen.', priority: 'soon', forWho: hasChild ? 'Kinder' : 'Haushalt', suppliesToGrab: ['Trinkwasser', 'Taschenlampe'] },
          { id: 't4', title: hasPets ? 'Haustier sichern' : 'Offizielle Entwarnung abwarten', detail: hasPets ? 'Leine oder Transportbox vor dem Verlassen anlegen.' : 'Erst zurückkehren, wenn die Behörden Entwarnung geben.', priority: 'soon', forWho: hasPets ? 'Haustier' : 'Alle', suppliesToGrab: ['Leine / Box', 'Futterbeutel'] },
        ],
      },
    };
    return map[lang] || map.en!;
  }

  if (alert.id === 'heatwave') {
    const map: Partial<Record<Language, ClearAlertPlan>> = {
      en: {
        headline: 'Stay cool indoors from 11:00 to 17:00 and check on elderly family.',
        plainSummary: `TEST SIMULATION: Extreme heat is expected in ${profile.city}. Older adults, children, and pets dehydrate quickly, darken sun-facing rooms and drink water before you feel thirsty.`,
        spokenScript: `Test heatwave advisory for ${profile.city}. Stay indoors during peak afternoon heat, drink plenty of water, and check on elderly relatives and pets every two hours.`,
        mode: 'demo',
        model: 'local-deterministic-engine',
        steps: [
          { id: 'h1', title: 'Cool & shade living rooms', detail: 'Close curtains and blinds on sun-facing windows. Open windows only after sunset.', priority: 'now', forWho: 'Whole household', suppliesToGrab: ['Wet towels', 'Fan'] },
          { id: 'h2', title: 'Set hourly hydration reminders', detail: hasElderly ? 'Offer Grandma small glasses of water every hour, heat dampens thirst signals.' : 'Drink water steadily even if not thirsty; avoid heavy caffeine.', priority: 'now', forWho: hasElderly ? 'Elderly member' : 'Everyone', suppliesToGrab: ['Water bottles', 'Electrolytes / ORS'] },
          { id: 'h3', title: hasChild ? 'Cancel outdoor play until evening' : 'Limit outdoor errands', detail: hasChild ? 'Switch to quiet indoor activities and dress kids in light cotton.' : 'Reschedule errands before 10:00 or after 18:00.', priority: 'soon', forWho: hasChild ? 'Children' : 'Adults', suppliesToGrab: ['Sun hat', 'Light cotton clothes'] },
          { id: 'h4', title: hasPets ? 'Protect pets from hot pavement' : 'Check on neighbors', detail: hasPets ? 'Refill cool water bowls and avoid midday walks on asphalt.' : 'Message nearby neighbors who live alone.', priority: 'prepare', forWho: hasPets ? 'Pets' : 'Neighbors', suppliesToGrab: ['Cool water bowl'] },
        ],
      },
      hi: {
        headline: 'सुबह 11 से शाम 5 बजे तक घर के अंदर ठंडी जगह पर रहें।',
        plainSummary: `टेस्ट सिमुलेशन: ${profile.city} में तेज़ गर्मी और लू की आशंका है। बुज़ुर्गों, बच्चों और पालतू जानवरों को पानी की कमी से बचाएँ।`,
        spokenScript: `यह ${profile.city} के लिए गर्मी की टेस्ट चेतावनी है। दोपहर में बाहर न निकलें, नियमित पानी और ओआरएस पिएँ, और हर दो घंटे में बुज़ुर्गों की हालचाल लें।`,
        mode: 'demo',
        model: 'local-deterministic-engine',
        steps: [
          { id: 'h1', title: 'कमरे को धूप से बचाएँ', detail: 'धूप वाली खिड़कियों पर पर्दे बंद रखें। शाम के बाद ही हवा आने के लिए खिड़कियाँ खोलें।', priority: 'now', forWho: 'पूरा परिवार', suppliesToGrab: ['गीला तौलिया', 'पंखा'] },
          { id: 'h2', title: 'हर घंटे पानी पिएँ', detail: hasElderly ? 'दादी को हर घंटे थोड़ा-थोड़ा पानी और ओआरएस दें।' : 'प्यास न लगने पर भी पानी पीते रहें।', priority: 'now', forWho: hasElderly ? 'बुज़ुर्ग सदस्य' : 'सभी सदस्य', suppliesToGrab: ['पीने का पानी', 'ओआरएस / इलेक्ट्रोलाइट'] },
          { id: 'h3', title: hasChild ? 'बच्चों को दोपहर में बाहर न भेजें' : 'काम सुबह या शाम में करें', detail: hasChild ? 'हल्के सूती कपड़े पहनाएँ और घर के अंदर शांत खेल खेलें।' : 'बाहर के काम सुबह 10 से पहले या शाम 6 के बाद करें।', priority: 'soon', forWho: hasChild ? 'बच्चे' : 'वयस्क', suppliesToGrab: ['टोपी', 'सूती कपड़े'] },
          { id: 'h4', title: hasPets ? 'पालतू जानवर को ठंडा पानी दें' : 'पड़ोसियों का हाल पूछें', detail: hasPets ? 'दोपहर में गर्म सड़क पर टहलाने से बचें।' : 'अकेले रहने वाले बुज़ुर्ग पड़ोसियों को कॉल करें।', priority: 'prepare', forWho: hasPets ? 'पालतू जानवर' : 'पड़ोसी', suppliesToGrab: ['पानी का कटोरा'] },
        ],
      },
      de: {
        headline: 'Zwischen 11 und 17 Uhr drinnen bleiben und regelmäßig trinken.',
        plainSummary: `TESTSIMULATION: Für ${profile.city} ist extreme Hitze angekündigt. Ältere Menschen, Kinder und Haustiere trocknen schnell aus. Räume abdunkeln und stündlich Wasser trinken.`,
        spokenScript: `Test-Hitzewarnung für ${profile.city}. Meiden Sie die Mittagssonne, trinken Sie regelmäßig Wasser und schauen Sie alle zwei Stunden nach älteren Angehörigen.`,
        mode: 'demo',
        model: 'local-deterministic-engine',
        steps: [
          { id: 'h1', title: 'Wohnräume abdunkeln', detail: 'Rollläden auf der Sonnenseite schließen. Erst nach Sonnenuntergang stoßlüften.', priority: 'now', forWho: 'Gesamter Haushalt', suppliesToGrab: ['Feuchte Tücher', 'Ventilator'] },
          { id: 'h2', title: 'Stündlich trinken', detail: hasElderly ? 'Bieten Sie älteren Personen aktiv jede Stunde Wasser an.' : 'Auch ohne Durstgefühl gleichmäßig Wasser trinken.', priority: 'now', forWho: hasElderly ? 'Ältere Person' : 'Alle', suppliesToGrab: ['Trinkwasser', 'Elektrolyte'] },
          { id: 'h3', title: hasChild ? 'Kein Spielen in der Mittagssonne' : 'Erledigungen verschieben', detail: hasChild ? 'Lockere Baumwollkleidung anziehen und drinnen bleiben.' : 'Einkäufe vor 10 Uhr oder nach 18 Uhr erledigen.', priority: 'soon', forWho: hasChild ? 'Kinder' : 'Erwachsene', suppliesToGrab: ['Sonnenhut', 'Leichte Kleidung'] },
          { id: 'h4', title: hasPets ? 'Pfoten vor heißem Asphalt schützen' : 'Nachbarn kontaktieren', detail: hasPets ? 'Kühles Wasser nachfüllen und Gassigehen in den Abend legen.' : 'Kurz bei alleinlebenden Nachbarn nachfragen.', priority: 'prepare', forWho: hasPets ? 'Haustier' : 'Nachbarn', suppliesToGrab: ['Wassernapf'] },
        ],
      },
    };
    return map[lang] || map.en!;
  }

  // Default: Flood warning (the flagship ClearAlert example!)
  const floodMap: Partial<Record<Language, ClearAlertPlan>> = {
    en: {
      headline: 'Water may reach low streets tonight. Move medicine & documents upstairs now.',
      plainSummary: `TEST SIMULATION: Heavy rainfall is filling drains in ${profile.city}. Avoid basements and underground garages, prepare your household go-bag, and check on anyone who has trouble walking.`,
      spokenScript: `Test flood warning for ${profile.city}. Water may reach low-lying streets tonight. Move medicine, important documents, and electronics upstairs now. Stay out of basements and underground garages, and check on elderly family members who need mobility help.`,
      mode: 'demo',
      model: 'local-deterministic-engine',
      steps: [
        {
          id: 'f1',
          title: 'Move medicines & documents upstairs',
          detail: 'Put passports, insurance papers, prescriptions, and chargers in a waterproof bag on an upper floor.',
          priority: 'now',
          forWho: hasElderly ? 'Grandma & Household' : 'Whole household',
          suppliesToGrab: ['ID / documents bag', 'Prescription medicines', 'Phone charger'],
        },
        {
          id: 'f2',
          title: 'Stay out of basements & garages',
          detail: 'Rising water traps doors quickly and carries live electrical risk. Do not park or enter underground levels.',
          priority: 'now',
          forWho: 'Everyone',
          suppliesToGrab: ['Flashlight', 'Power bank'],
        },
        {
          id: 'f3',
          title: hasElderly ? 'Help mobility-limited members early' : 'Confirm family meeting point',
          detail: hasElderly
            ? 'Move Grandma to an upper room or check the Safe Map now, do not wait until water enters the street.'
            : 'Ask every family member to tap "I\'m safe" so you know where everyone is.',
          priority: 'soon',
          forWho: hasElderly ? 'Elderly member' : 'Family members',
          suppliesToGrab: ['Mobility aid', 'Extra glasses', 'Water bottles'],
        },
        {
          id: 'f4',
          title: hasChild || hasPets ? 'Pack dry clothes, water & pet gear' : 'Top up clean drinking water',
          detail: `Keep sealed water (${profile.members.length * 9} L for 72h), dry snacks,${hasChild ? ' spare clothes for kids,' : ''}${hasPets ? ' and leash + pet food' : ''} ready beside the exit.`,
          priority: 'prepare',
          forWho: hasChild && hasPets ? 'Children & pets' : hasPets ? 'Pets' : 'Household',
          suppliesToGrab: ['Drinking water', 'Dry food', ...(hasPets ? ['Pet leash', 'Kibble'] : [])],
        },
      ],
    },
    hi: {
      headline: 'आज रात निचली सड़कों पर पानी भर सकता है। दवाइयाँ और कागज़ात ऊपर रखें।',
      plainSummary: `टेस्ट सिमुलेशन: ${profile.city} में भारी बारिश से नालियाँ भर सकती हैं। बेसमेंट और अंडरग्राउंड पार्किंग से दूर रहें और चलने में असमर्थ बुज़ुर्गों की पहले मदद करें।`,
      spokenScript: `${profile.city} के लिए टेस्ट बाढ़ चेतावनी। आज रात आपकी सड़क पर पानी आ सकता है। अभी ज़रूरी दवाइयाँ और कागज़ात ऊपर की मंज़िल पर रख लें। बेसमेंट में न जाएँ और बुज़ुर्ग सदस्यों का ध्यान रखें।`,
      mode: 'demo',
      model: 'local-deterministic-engine',
      steps: [
        {
          id: 'f1',
          title: 'दवाइयाँ और ज़रूरी कागज़ात ऊपर रखें',
          detail: 'आधार/पासपोर्ट, बीमे के कागज़, रोज़ की दवाइयाँ और चार्जर वाटरप्रूफ बैग में ऊपरी मंज़िल पर रखें।',
          priority: 'now',
          forWho: hasElderly ? 'दादी और पूरा परिवार' : 'पूरा परिवार',
          suppliesToGrab: ['ज़रूरी कागज़ात', 'दवाइयाँ', 'चार्जर'],
        },
        {
          id: 'f2',
          title: 'बेसमेंट और पार्किंग से दूर रहें',
          detail: 'पानी भरने पर दरवाज़े बंद हो सकते हैं और करंट का ख़तरा रहता है। नीचे न जाएँ।',
          priority: 'now',
          forWho: 'सभी सदस्य',
          suppliesToGrab: ['टॉर्च', 'पावर बैंक'],
        },
        {
          id: 'f3',
          title: hasElderly ? 'बुज़ुर्गों को समय रहते सुरक्षित करें' : 'परिवार का मिलन स्थान तय करें',
          detail: hasElderly
            ? 'सड़क पर पानी आने का इंतज़ार न करें: दादी को ऊपर के कमरे में या नज़दीकी आश्रय में ले जाएँ।'
            : 'सभी सदस्यों से "मैं सुरक्षित हूँ" स्टेटस अपडेट करवाएँ।',
          priority: 'soon',
          forWho: hasElderly ? 'बुज़ुर्ग सदस्य' : 'परिवार',
          suppliesToGrab: ['वॉकर / छड़ी', 'चश्मा', 'पानी'],
        },
        {
          id: 'f4',
          title: 'पानी, सूखे कपड़े और पेट सामान तैयार रखें',
          detail: `72 घंटे के लिए कम से कम ${profile.members.length * 9} लीटर साफ़ पानी और सूखा खाना दरवाज़े के पास रखें।`,
          priority: 'prepare',
          forWho: hasChild || hasPets ? 'बच्चे और पालतू जानवर' : 'परिवार',
          suppliesToGrab: ['पीने का पानी', 'सूखा राशन', ...(hasPets ? ['पट्टा', 'पेट फ़ूड'] : [])],
        },
      ],
    },
    de: {
      headline: 'Wasser könnte heute Abend tiefe Straßen erreichen. Medikamente nach oben bringen.',
      plainSummary: `TESTSIMULATION: Starkregen füllt die Kanäle in ${profile.city}. Meiden Sie Keller und Tiefgaragen und helfen Sie Personen mit eingeschränkter Mobilität frühzeitig.`,
      spokenScript: `Test-Hochwasserwarnung für ${profile.city}. Wasser kann heute Abend Ihre Straße erreichen. Bringen Sie Medikamente und wichtige Dokumente sofort nach oben. Betreten Sie keine Keller und schauen Sie nach älteren Angehörigen.`,
      mode: 'demo',
      model: 'local-deterministic-engine',
      steps: [
        {
          id: 'f1',
          title: 'Medikamente & Dokumente sichern',
          detail: 'Ausweise, Versicherungen, wichtige Medikamente und Ladegeräte wasserdicht in ein oberes Stockwerk bringen.',
          priority: 'now',
          forWho: hasElderly ? 'Oma & Haushalt' : 'Gesamter Haushalt',
          suppliesToGrab: ['Dokumentenmappe', 'Medikamente', 'Ladegerät'],
        },
        {
          id: 'f2',
          title: 'Keller & Tiefgaragen meiden',
          detail: 'Steigendes Wasser blockiert Türen und birgt Stromschlaggefahr. Fahrzeuge rechtzeitig umparken.',
          priority: 'now',
          forWho: 'Alle',
          suppliesToGrab: ['Taschenlampe', 'Powerbank'],
        },
        {
          id: 'f3',
          title: hasElderly ? 'Mobilitätseingeschränkte früh begleiten' : 'Treffpunkt bestätigen',
          detail: hasElderly
            ? 'Nicht warten, bis Wasser auf der Straße steht: Oma rechtzeitig nach oben bringen oder Schutzort öffnen.'
            : 'Alle Familienmitglieder sollen kurz „Ich bin sicher“ antippen.',
          priority: 'soon',
          forWho: hasElderly ? 'Ältere Person' : 'Familie',
          suppliesToGrab: ['Gehhilfe', 'Brille', 'Wasser'],
        },
        {
          id: 'f4',
          title: '72h-Notvorrat griffbereit halten',
          detail: `Mindestens ${profile.members.length * 9} Liter Trinkwasser, trockene Snacks${hasPets ? ' und Haustierfutter' : ''} bereitstellen.`,
          priority: 'prepare',
          forWho: hasChild || hasPets ? 'Kinder & Haustier' : 'Haushalt',
          suppliesToGrab: ['Trinkwasser', 'Konserven', ...(hasPets ? ['Leine', 'Futter'] : [])],
        },
      ],
    },
  };
  return floodMap[lang] || floodMap.en!;
}

export function buildDefaultSupplies(profile: HouseholdProfile): SupplyItem[] {
  const people = Math.max(1, profile.members.filter((m) => m.role !== 'pet').length);
  const items: SupplyItem[] = [
    { id: 's-water', name: 'Drinking Water (sealed)', category: 'water', have: people * 6, target: people * 9, unit: 'L', expiresAt: '2027-09-01' },
    { id: 's-food', name: 'Ready-to-eat / Canned Food', category: 'food', have: people * 3, target: people * 6, unit: 'cans', expiresAt: '2027-06-15' },
    { id: 's-meds', name: 'Prescription Meds & First Aid', category: 'medical', have: 1, target: 2, unit: 'kits', expiresAt: '2027-03-01' },
    { id: 's-power', name: 'Power Bank & Charged Batteries', category: 'power', have: 1, target: 2, unit: 'units' },
    { id: 's-light', name: 'Flashlight / Headlamp', category: 'power', have: 2, target: 2, unit: 'pcs' },
    { id: 's-docs', name: 'Waterproof ID & Insurance Folder', category: 'documents', have: 1, target: 1, unit: 'folder' },
  ];
  if (profile.hasPets || profile.members.some((m) => m.role === 'pet')) {
    items.push({ id: 's-pet', name: 'Pet Food & Spare Leash', category: 'pets', have: 2, target: 3, unit: 'days', expiresAt: '2027-04-20' });
  }
  return items;
}

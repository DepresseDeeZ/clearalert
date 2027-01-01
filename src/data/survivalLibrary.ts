export interface SurvivalGuide {
  id: string;
  title: string;
  category: 'natural' | 'civil' | 'health' | 'drill';
  isDrill?: boolean;
  summary: string;
  sourceTitle: string;
  sourceUrl: string;
  first5Minutes: string[];
  kitPriorities: string[];
  avoid: string[];
}

/**
 * Structured emergency playbook distilled strictly from official, public-domain
 * civil defense and humanitarian manuals (FEMA Ready.gov, US CDC, Red Cross,
 * Germany BBK, WHO, NOAA, and ICRC). Never cites pirated copyrighted books.
 */
export const SURVIVAL_GUIDES: SurvivalGuide[] = [
  {
    id: 'flood',
    title: 'Flood & Flash Flood',
    category: 'natural',
    summary: 'Rapidly rising surface or river water threatening basements, ground floors, and roads.',
    sourceTitle: 'FEMA Ready.gov Flood Safety & BBK Ratgeber',
    sourceUrl: 'https://www.ready.gov/floods',
    first5Minutes: [
      'Move people, medicines, IDs, and phone chargers to an upper floor immediately.',
      'Turn off basement electricity at the breaker only if it is completely dry and safe.',
      'Keep emergency water, radio, and shoes ready by the exit.',
      'Follow evacuation orders early if mobility assistance is needed.',
    ],
    kitPriorities: ['Waterproof ID pouch', '9 L water per person (72 h)', 'Flashlight & spare batteries', 'First-aid kit'],
    avoid: ['Walking or driving through moving water (15 cm can knock you down)', 'Entering flooded basements or underground garages'],
  },
  {
    id: 'earthquake',
    title: 'Earthquake & Aftershocks',
    category: 'natural',
    summary: 'Sudden ground shaking with falling glass, masonry, and possible utility leaks.',
    sourceTitle: 'USGS Earthquake Country Alliance & Red Cross',
    sourceUrl: 'https://www.ready.gov/earthquakes',
    first5Minutes: [
      'Drop to your hands and knees before shaking knocks you down.',
      'Cover your head and neck under a sturdy table or against an interior wall.',
      'Hold on until shaking completely stops, then expect aftershocks.',
      'Check for gas smell or damaged wires; shut off valves only if leaking.',
    ],
    kitPriorities: ['Sturdy closed shoes by the bed', 'Whistle for signaling', 'Dust mask (N95)', 'Backup battery bank'],
    avoid: ['Standing in doorways', 'Running outside during active shaking', 'Using elevators'],
  },
  {
    id: 'tsunami',
    title: 'Tsunami & Coastal Wave',
    category: 'natural',
    summary: 'Series of dangerous sea waves triggered by offshore earthquakes or landslides.',
    sourceTitle: 'NOAA Tsunami Safety & UNESCO IOC',
    sourceUrl: 'https://www.ready.gov/tsunamis',
    first5Minutes: [
      'Move inland and uphill immediately (above 10 m elevation or 2 km inland).',
      'Go on foot if roads are jammed; leave vehicles behind.',
      'Do not wait for a second warning if you feel a strong coastal quake or see receding water.',
      'Stay on high ground until officials issue the formal all-clear.',
    ],
    kitPriorities: ['Go-bag already packed', 'Critical medications', 'Water bottles', 'Battery weather radio'],
    avoid: ['Going to the beach to watch waves', 'Returning after the first wave (later waves can be larger)'],
  },
  {
    id: 'wildfire',
    title: 'Wildfire & Heavy Smoke',
    category: 'natural',
    summary: 'Fast-moving fire fronts, embers, and hazardous fine particulate smoke.',
    sourceTitle: 'NFPA Firewise & Ready.gov Wildfires',
    sourceUrl: 'https://www.ready.gov/wildfires',
    first5Minutes: [
      'Close all windows, vents, and doors to block smoke and flying embers.',
      'Back your vehicle into the driveway facing the exit with essentials loaded.',
      'Wear an N95/FFP2 respirator outdoors when ash or heavy smoke is present.',
      'Leave immediately at the first evacuation order.',
    ],
    kitPriorities: ['N95/FFP2 masks', 'Goggles & cotton clothes', 'Prescriptions & passports', 'Pet carrier and leash'],
    avoid: ['Staying to defend structures with garden hoses', 'Driving through zero-visibility smoke'],
  },
  {
    id: 'blackout',
    title: 'Power Grid Failure & Blackout',
    category: 'civil',
    summary: 'Extended loss of electricity affecting heating, water pumps, refrigeration, and mobile towers.',
    sourceTitle: 'Germany BBK Guide for Emergency Preparedness',
    sourceUrl: 'https://www.bbk.bund.de/',
    first5Minutes: [
      'Switch phones to low-power mode and preserve battery for official alerts.',
      'Keep refrigerator and freezer doors closed (food stays cold up to 48 h in a full freezer).',
      'Use battery LED lanterns instead of open candles to reduce fire risk.',
      'Check on neighbors relying on powered medical equipment.',
    ],
    kitPriorities: ['Crank or battery radio', 'Power bank (20,000 mAh)', 'Cash in small notes', 'Blankets & shelf-stable food'],
    avoid: ['Running gas generators, grills, or camp stoves indoors (lethal carbon monoxide risk)'],
  },
  {
    id: 'conflict',
    title: 'Armed Conflict & Shelter-in-Place',
    category: 'civil',
    summary: 'Air-raid sirens, shelling, or civil unrest requiring rapid interior cover and verified communications.',
    sourceTitle: 'ICRC Civilian Safety Guidance & Civil Defense Basics',
    sourceUrl: 'https://www.icrc.org/',
    first5Minutes: [
      'Move immediately to a reinforced basement, underground metro, or interior windowless room (two-wall rule).',
      'Stay low, away from glass, exterior doors, and balconies.',
      'Turn off bright lights if instructed and silence loud audio so sirens stay audible.',
      'Keep IDs, medical records, water, and emergency cash on your person.',
    ],
    kitPriorities: ['Original & copied IDs', 'Trauma bandage & prescriptions', 'Small cash reserves', 'Offline maps & flashlight'],
    avoid: ['Approaching unexploded ordnance or debris', 'Sharing live troop or shelter locations publicly on social media'],
  },
  {
    id: 'radiation',
    title: 'Nuclear & Radiological Incident',
    category: 'civil',
    summary: 'Fallout hazard where concrete shielding and rapid indoor sheltering sharply reduce exposure.',
    sourceTitle: 'FEMA Ready.gov Nuclear Explosion Guidance',
    sourceUrl: 'https://www.ready.gov/nuclear-explosion',
    first5Minutes: [
      'Get inside immediately: brick, concrete, or basement walls block fallout best.',
      'Stay inside away from roofs and outer walls for at least 24 hours unless ordered otherwise.',
      'If caught outside, remove outer clothing carefully, wash gently with soap and water (no conditioner), and seal clothes in a plastic bag.',
      'Stay tuned to emergency radio broadcasts for safe evacuation routes.',
    ],
    kitPriorities: ['Bottled water (sealed)', 'Canned food', 'Plastic sheeting & duct tape', 'Battery radio'],
    avoid: ['Looking at a flash', 'Driving immediately after an incident while fallout is settling'],
  },
  {
    id: 'outbreak',
    title: 'Outbreak & Pandemic Hygiene',
    category: 'health',
    summary: 'Infectious disease surges requiring clean water, isolation planning, and reliable medical triage.',
    sourceTitle: 'WHO Emergency Preparedness & CDC Guidance',
    sourceUrl: 'https://www.who.int/emergencies',
    first5Minutes: [
      'Follow verified health-ministry isolation, vaccination, and testing instructions.',
      'Wash hands thoroughly with soap for 20 seconds or use alcohol sanitizer.',
      'Set aside a ventilated room and separate towels if one member shows symptoms.',
      'Keep a 2-week supply of regular prescriptions and fever thermometers.',
    ],
    kitPriorities: ['FFP2 / N95 masks', 'Oral rehydration salts (ORS)', 'Soap & disinfectant', 'Two-week prescription buffer'],
    avoid: ['Unverified home cures or rumor-based medicines', 'Overloading emergency rooms for mild symptoms'],
  },
  {
    id: 'zombie-drill',
    title: 'Zombie Apocalypse (Preparedness Drill)',
    category: 'drill',
    isDrill: true,
    summary: 'Practice drill based on the real US CDC Preparedness 101 campaign. Preparing for an imaginative scenario builds the exact same real 72-hour kit, family rally plan, and calm habits needed for floods, quakes, and storms.',
    sourceTitle: 'US CDC Preparedness 101: Zombie Pandemic (Public Health Campaign)',
    sourceUrl: 'https://stacks.cdc.gov/view/cdc/13290',
    first5Minutes: [
      'Grab your real 72-hour kit: 9 L water per person, non-perishable food, meds, and battery radio.',
      'Confirm your two family meeting places (one right outside your street, one outside town).',
      'Secure ground-floor entry points and lock pets and children safely inside.',
      'Use ClearAlert Family Check-In to confirm everyone status before moving anywhere.',
    ],
    kitPriorities: ['Water & ready-to-eat food', 'First aid & trauma kit', 'Hand-crank radio & flashlight', 'Copies of IDs & offline map'],
    avoid: ['Treating fiction as a real warning (this guide is strictly a readiness drill)', 'Panicking or splitting up your household without a meeting time'],
  },
];

export const REFERENCE_HANDBOOKS = [
  {
    title: 'Are You Ready? An In-Depth Guide to Citizen Preparedness',
    publisher: 'FEMA / US Ready.gov (Public Domain)',
    url: 'https://www.ready.gov/',
  },
  {
    title: 'Ratgeber für Notfallvorsorge und richtiges Handeln in Notsituationen',
    publisher: 'German Federal Office of Civil Protection (BBK)',
    url: 'https://www.bbk.bund.de/',
  },
  {
    title: 'Preparedness 101: Zombie Pandemic',
    publisher: 'US Centers for Disease Control and Prevention (CDC)',
    url: 'https://stacks.cdc.gov/view/cdc/13290',
  },
  {
    title: 'Health Emergency & Disaster Risk Management Framework',
    publisher: 'World Health Organization (WHO)',
    url: 'https://www.who.int/emergencies',
  },
  {
    title: 'Global Disaster Alert and Coordination System (GDACS)',
    publisher: 'United Nations & European Commission',
    url: 'https://www.gdacs.org/',
  },
];

export interface LocalSeoPageConfig {
  slug: string;
  locationName: string;
  regionLabel: string;
  filterType: 'state' | 'city';
  filterValue: string;
  seoTitle: string;
  metaDescription: string;
  heroSummary: string;
  localContext: string;
  typicalConnectors: string[];
  relatedSlugs: string[];
  localFaqs: { question: string; answer: string }[];
}

export const LOCAL_SEO_PAGES: LocalSeoPageConfig[] = [
  {
    slug: 'haryana',
    locationName: 'Haryana',
    regionLabel: 'Statewide EV Charging Discovery',
    filterType: 'state',
    filterValue: 'Haryana',
    seoTitle: 'EV Charging in Haryana — Private & Peer-to-Peer Chargers',
    metaDescription:
      'Discover available private EV charging points across Haryana including Gurugram, Panipat, and NCR corridors. Check connectors, IST slots, and direct INR rates on VoltShare India.',
    heroSummary:
      'Find host-listed 15A sockets, Type 2 AC wallboxes, and CCS2 DC chargers across Haryana cities and residential belts, or list your own idle charger.',
    localContext:
      'Haryana connects Delhi NCR commuters, industrial hubs along NH-44 and NH-48, and growing residential societies. Peer-to-peer charger sharing helps bridge gaps between sparse highway fast chargers and everyday neighborhood top-ups for both two-wheelers and electric cars.',
    typicalConnectors: [
      '15A Socket (3.3 kW) for electric scooters and overnight slow charging',
      'Type 2 AC (7.4 kW – 22 kW) for residential cars and office parks',
      'CCS2 DC for intercity EV commuters along highway corridors',
    ],
    relatedSlugs: ['gurgaon', 'panipat', 'delhi', 'chandigarh'],
    localFaqs: [
      {
        question: 'Can residential EV owners in Haryana list their home charger?',
        answer:
          'Yes. After completing host onboarding on VoltShare India, homeowners and commercial bay owners in Haryana can publish schedules, set INR pricing, and approve bookings.',
      },
      {
        question: 'Are exact residential addresses shown publicly in Haryana listings?',
        answer:
          'No. Public listings display only city, state, PIN code, and general locality. Exact street details are shared only after a host confirms a booking.',
      },
    ],
  },
  {
    slug: 'panipat',
    locationName: 'Panipat',
    regionLabel: 'Panipat, Haryana (NH-44 Corridor)',
    filterType: 'city',
    filterValue: 'Panipat',
    seoTitle: 'EV Charging in Panipat — Book Private EV Chargers',
    metaDescription:
      'Search private EV charging points in Panipat, Haryana. View connector types, kW power, INR pricing, and verified IST availability slots on VoltShare India.',
    heroSummary:
      'Browse active private chargers listed by Panipat hosts for local 2W/4W drivers and NH-44 travelers passing between Delhi NCR and Chandigarh.',
    localContext:
      'Positioned along the busy NH-44 corridor between Delhi NCR, Karnal, and Chandigarh, Panipat sees steady commuter and highway EV traffic alongside local textile and residential demand where dependable scheduled charging reduces waiting anxiety.',
    typicalConnectors: [
      '15A Socket for neighborhood electric scooters and e-bikes',
      'Type 2 AC wallboxes for overnight or mid-trip car top-ups',
      'CCS2 DC where commercial or highway hosts enable fast charging',
    ],
    relatedSlugs: ['haryana', 'delhi', 'chandigarh', 'gurgaon'],
    localFaqs: [
      {
        question: 'How do I book an EV charger in Panipat on VoltShare India?',
        answer:
          'Select an active Panipat charger from the live list below (or search by Panipat PIN codes), pick an open IST slot, and send a booking request.',
      },
      {
        question: 'What if no chargers are currently available in Panipat?',
        answer:
          'VoltShare never fabricates charger availability. If no hosts are active right now, you can browse nearby Haryana or Delhi NCR listings—or become the first Panipat host.',
      },
    ],
  },
  {
    slug: 'gurgaon',
    locationName: 'Gurugram (Gurgaon)',
    regionLabel: 'Gurugram, Haryana • Delhi NCR',
    filterType: 'city',
    filterValue: 'Gurgaon',
    seoTitle: 'EV Charging in Gurgaon (Gurugram) — Private Chargers & Slots',
    metaDescription:
      'Find private EV charging points in Gurgaon / Gurugram across residential sectors and commercial bays. Transparent INR pricing and direct host booking on VoltShare India.',
    heroSummary:
      'Locate scheduled private EV chargers across Gurugram sectors, Cyber City corridors, and residential townships with clear INR per-hour or per-kWh rates.',
    localContext:
      'Gurugram hosts one of North India’s highest concentrations of daily EV commuters, gated condominiums, and office complexes. Shared residential Type 2 AC and workplace parking chargers help residents without dedicated basement points schedule predictable charging windows.',
    typicalConnectors: [
      'Type 2 AC (7.4 kW – 22 kW) in condominiums and office bays',
      '15A Socket for two-wheeler commuters',
      'CCS2 DC / CHAdeMO where private commercial hosts operate fast units',
    ],
    relatedSlugs: ['haryana', 'delhi', 'panipat', 'chandigarh'],
    localFaqs: [
      {
        question: 'Can Gurgaon society or office hosts control who uses their charger?',
        answer:
          'Yes. Every booking starts in PENDING status until the host explicitly reviews and confirms the time slot.',
      },
      {
        question: 'How is payment handled for Gurgaon bookings?',
        answer:
          'Payment is handled directly between the customer and the charger host in INR—VoltShare India does not collect or process payments.',
      },
    ],
  },
  {
    slug: 'delhi',
    locationName: 'Delhi',
    regionLabel: 'New Delhi & NCR Discovery',
    filterType: 'state',
    filterValue: 'Delhi',
    seoTitle: 'EV Charging in Delhi NCR — Private & Residential Chargers',
    metaDescription:
      'Explore private EV charging stations in Delhi NCR. Filter by Type 2 AC, CCS2 DC, 15A sockets, PIN code, and IST booking slots on VoltShare India.',
    heroSummary:
      'Discover private EV charging options across Delhi neighborhoods and nearby NCR hubs with transparent INR pricing and scheduled IST availability.',
    localContext:
      'Across Delhi NCR, dense residential colonies, multi-floor builder homes, and commercial markets make dedicated home parking scarce for many EV owners. Community-shared private chargers complement public networks by offering pre-booked neighborhood slots.',
    typicalConnectors: [
      '15A Socket for Delhi electric scooters, e-rickshaws, and light EVs',
      'Type 2 AC wallboxes for passenger EVs',
      'CCS2 DC and CHAdeMO points listed by commercial hosts',
    ],
    relatedSlugs: ['gurgaon', 'haryana', 'panipat', 'chandigarh'],
    localFaqs: [
      {
        question: 'How do I check chargers near my Delhi PIN code?',
        answer:
          'Use the Find Chargers directory and enter your 6-digit Delhi PIN code to filter active chargers currently accepting bookings.',
      },
      {
        question: 'Can I switch my account to list a charger in Delhi?',
        answer:
          'Yes, one VoltShare account lets you book chargers as a customer and also complete host onboarding to list your own charger.',
      },
    ],
  },
  {
    slug: 'chandigarh',
    locationName: 'Chandigarh',
    regionLabel: 'Chandigarh Tricity Region',
    filterType: 'city',
    filterValue: 'Chandigarh',
    seoTitle: 'EV Charging in Chandigarh — Scheduled Private EV Chargers',
    metaDescription:
      'Find private EV charging points in Chandigarh Tricity. Check connector compatibility, kW power, INR rates, and host schedules on VoltShare India.',
    heroSummary:
      'Check live host-listed EV chargers in Chandigarh for daily Tricity commutes and trips toward Haryana, Punjab, and Himachal corridors.',
    localContext:
      'Chandigarh’s planned sector layout and strong EV adoption make scheduled neighborhood and commercial-bay charger sharing a practical addition to public charging stations, especially before hill-highway departures.',
    typicalConnectors: [
      'Type 2 AC for sector residences and commercial parking',
      '15A Socket for urban electric two-wheelers',
      'CCS2 DC for quick pre-highway top-ups',
    ],
    relatedSlugs: ['haryana', 'panipat', 'delhi', 'bengaluru'],
    localFaqs: [
      {
        question: 'Do I pay VoltShare online to book a Chandigarh charger?',
        answer:
          'No. VoltShare India coordinates booking availability and pricing transparency, while payment happens directly between customer and host.',
      },
    ],
  },
  {
    slug: 'bengaluru',
    locationName: 'Bengaluru',
    regionLabel: 'Bengaluru, Karnataka',
    filterType: 'city',
    filterValue: 'Bengaluru',
    seoTitle: 'EV Charging in Bengaluru — Book Private EV Chargers',
    metaDescription:
      'Discover private EV charging stations in Bengaluru across Indiranagar, Whitefield, Koramangala, and residential PIN codes on VoltShare India.',
    heroSummary:
      'Search private 15A sockets, Type 2 AC wallboxes, and CCS2 DC chargers hosted across Bengaluru neighborhoods and tech corridors.',
    localContext:
      'With high electric scooter and electric car penetration across Bengaluru, peak-hour congestion at public hubs creates strong utility for neighborhood peer-to-peer charging slots in areas such as Indiranagar, Koramangala, Whitefield, and HSR Layout.',
    typicalConnectors: [
      '15A Socket (3.3 kW) for daily electric scooter commuters',
      'Type 2 AC (7.4 kW – 22 kW) in independent homes and apartments',
      'CCS2 DC for quick inter-zone charging',
    ],
    relatedSlugs: ['gurgaon', 'delhi', 'haryana', 'chandigarh'],
    localFaqs: [
      {
        question: 'Can Bengaluru hosts limit bookings to specific days or hours?',
        answer:
          'Yes. Hosts can enable specific weekdays, define multiple time windows per day, and mark blocked dates in Asia/Kolkata time.',
      },
    ],
  },
];

export function getLocalSeoPageBySlug(
  slug: string | undefined
): LocalSeoPageConfig | undefined {
  if (!slug) {
    return undefined;
  }
  return LOCAL_SEO_PAGES.find((page) => page.slug === slug.toLowerCase());
}

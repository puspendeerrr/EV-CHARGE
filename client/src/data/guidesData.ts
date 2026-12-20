export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface GuideSource {
  label: string;
  url: string;
  note: string;
}

export interface EditorialRoadmapItem {
  id: number;
  title: string;
  slug: string;
  searchIntent:
    | 'Informational'
    | 'Commercial'
    | 'Host Intent'
    | 'Local India'
    | 'Customer Intent';
  targetKeyword: string;
  status: 'Published' | 'Scheduled';
  category: string;
  summary: string;
}

export interface FullGuideArticle extends EditorialRoadmapItem {
  seoTitle: string;
  metaDescription: string;
  readTimeMinutes: number;
  publishedAt: string;
  lastReviewed: string;
  reviewedBy: string;
  directAnswer: string;
  factsVsEstimates: {
    verifiedFacts: string[];
    estimatesAndLimits: string[];
  };
  sections: GuideSection[];
  sources: GuideSource[];
  faqs: GuideFaq[];
  relatedLinks: { label: string; to: string }[];
}

export const LEGACY_GUIDE_SLUG_REDIRECTS: Record<string, string> = {
  'complete-guide-to-ev-charging-in-india': 'private-ev-charger-sharing-india',
  'how-ev-charger-sharing-works': 'how-ev-charging-marketplaces-work',
  'type-2-vs-ccs2-ev-charging-india':
    'ev-charging-connector-compatibility-guide',
  'share-home-ev-charger-india': 'ev-charger-host-responsibilities-and-safety',
  'ev-charging-apartment-residents-india':
    'home-ev-charging-vs-public-ev-charging',
  'ev-charging-electric-cars-and-scooters-india':
    'ev-charging-for-electric-two-wheelers',
  'ev-charging-safety-and-direct-payments':
    'ev-charger-host-responsibilities-and-safety',
  'ev-charging-infrastructure-haryana-delhi-ncr':
    'private-ev-charger-sharing-india',
};

export const PUBLISHED_GUIDES: FullGuideArticle[] = [
  {
    id: 1,
    slug: 'private-ev-charger-sharing-india',
    title: 'Private EV Charger Sharing in India: Complete Guide',
    seoTitle:
      'Private EV Charger Sharing in India: Complete Guide | VoltShare India',
    metaDescription:
      'How private EV charger sharing works in India: supported 15A, Type 2 AC, CCS2 DC, and CHAdeMO plugs, privacy controls, booking flow, and direct INR payment rules.',
    searchIntent: 'Informational',
    targetKeyword: 'Private EV charger sharing in India',
    status: 'Published',
    category: 'Marketplace Fundamentals',
    summary:
      'Complete reference covering how residential and private chargers supplement public networks across India with clear connector, pricing, and privacy standards.',
    readTimeMinutes: 7,
    publishedAt: '2026-12-20',
    lastReviewed: '2026-12-20',
    reviewedBy: 'VoltShare India',
    directAnswer:
      'Private EV charger sharing allows owners of idle residential, office, or commercial chargers in India to list their charging points on a marketplace like VoltShare India so nearby EV drivers can filter by connector, request scheduled time slots in IST (Asia/Kolkata), and settle charges directly in INR.',
    factsVsEstimates: {
      verifiedFacts: [
        'VoltShare India connects EV drivers and private charger hosts through a unified account model.',
        'The platform supports 15A Socket (IS 1293), Type 2 AC (IEC 62196-2), CCS2 DC (IEC 62196-3), and CHAdeMO.',
        'Public search hides exact residential street addresses and precise host coordinates; exact address access is limited to confirmed bookings and the host.',
        'Payment is handled directly between the customer and charger host in INR. VoltShare India does not collect or process payments.',
      ],
      estimatesAndLimits: [
        'Charger density varies significantly by city and neighborhood because listings depend on verified hosts opting in.',
        'Real-world charging speed depends on site electrical supply and vehicle onboard charger or Battery Management System limits, not solely the connector rating.',
        'State DISCOM electricity rules and Resident Welfare Association (RWA) bye-laws vary across Indian states and properties.',
      ],
    },
    sections: [
      {
        heading: 'Why Private Charger Sharing Matters in India',
        paragraphs: [
          'Many urban EV owners rely on highway DC fast corridors or public commercial stations that can be far from residential apartments, rented homes, or workplace pockets. At the same time, thousands of private wallboxes and weatherproof 15A sockets sit unused for large portions of the day.',
          'Peer-to-peer EV charger sharing unlocks those existing electrical points through scheduled booking requests instead of waiting solely for large commercial plazas to expand.',
        ],
        bullets: [
          'Helps apartment dwellers and travelers who lack dedicated home parking access.',
          'Supports two-wheelers, three-wheelers, and electric cars with one marketplace directory.',
          'Lets hosts decide exact weekly hours and date exceptions before accepting requests.',
        ],
      },
      {
        heading: 'Supported Connectors and Pricing Transparency',
        paragraphs: [
          'Every listing on VoltShare India records one standardized connector type (15A Socket, Type 2 AC, CCS2 DC, or CHAdeMO), rated power in kW, and either a per-hour or per-kWh tariff set by the host in Indian Rupees (₹).',
          'For example, a driver booking a ₹20/kWh Type 2 AC charger with an estimated 15 kWh requirement sees an estimated ₹300 calculation computed server-side before submitting a request.',
        ],
      },
      {
        heading: 'Privacy and Trust Architecture',
        paragraphs: [
          'Because many private chargers sit at residences or gated compounds, public listings show only city, state, PIN code, optional locality, and approximate area coordinates. Full street addresses are withheld on anonymous and pending views and unlock only after the host confirms the booking.',
          'Completed sessions unlock verified driver reviews so future customers can evaluate reliability from actual past bookings.',
        ],
      },
    ],
    sources: [
      {
        label: 'Ministry of Power — EV Charging Infrastructure Guidelines',
        url: 'https://powermin.gov.in/',
        note: 'Official Government of India policy portal for EV charging standards and regulatory updates.',
      },
      {
        label: 'Central Electricity Authority (CEA)',
        url: 'https://cea.nic.in/',
        note: 'Technical electricity and grid safety authority in India.',
      },
      {
        label: 'VoltShare India FAQ & Platform Rules',
        url: 'https://voltshare.algorithyum.in/faq',
        note: 'Canonical customer and host operational documentation.',
      },
    ],
    faqs: [
      {
        question: 'Does VoltShare India require separate customer and host accounts?',
        answer:
          'No. One registered account lets a user book chargers as a customer and activate host tools later through host onboarding.',
      },
      {
        question: 'Does VoltShare India collect charging payments online?',
        answer:
          'No. Payment is handled directly between the customer and charger host. VoltShare India does not collect or process payments.',
      },
    ],
    relatedLinks: [
      { label: 'How It Works', to: '/how-it-works' },
      { label: 'Find Chargers', to: '/chargers' },
      { label: 'How Marketplaces Work', to: '/guides/how-ev-charging-marketplaces-work' },
    ],
  },
  {
    id: 2,
    slug: 'how-ev-charging-marketplaces-work',
    title: 'How EV Charging Marketplaces Work',
    seoTitle: 'How EV Charging Marketplaces Work | VoltShare India',
    metaDescription:
      'Step-by-step explanation of how two-sided EV charging marketplaces manage discovery, IST availability windows, double-booking prevention, host approvals, and direct settlement.',
    searchIntent: 'Informational',
    targetKeyword: 'How EV charging marketplaces work',
    status: 'Published',
    category: 'Marketplace Fundamentals',
    summary:
      'How VoltShare India structures charger search, schedule enforcement, concurrency-safe bookings, notifications, and reviews.',
    readTimeMinutes: 6,
    publishedAt: '2026-12-20',
    lastReviewed: '2026-12-20',
    reviewedBy: 'VoltShare India',
    directAnswer:
      'An EV charging marketplace acts as a coordination layer between drivers and charger owners: hosts publish verified connector specs, INR rates, and schedules, while drivers filter locations, check open time slots, send booking requests, receive confirmation with exact access instructions, and review completed sessions.',
    factsVsEstimates: {
      verifiedFacts: [
        'VoltShare India enforces Asia/Kolkata timestamps, weekly availability windows, and date-specific exceptions server-side.',
        'Database transactions prevent overlapping PENDING or CONFIRMED bookings on the same charger.',
        'Booking states follow strict transitions: PENDING to CONFIRMED/REJECTED/CANCELLED, and CONFIRMED to COMPLETED/CANCELLED.',
      ],
      estimatesAndLimits: [
        'Request approval speed depends on the individual host responding to in-app notifications.',
        'For PER_KWH chargers, total amount displayed at booking time is an estimate derived from the driver-supplied estimated kWh until physical delivery is measured directly by customer and host.',
      ],
    },
    sections: [
      {
        heading: '1. Discovery Without Exposing Private Addresses',
        paragraphs: [
          'Drivers filter available listings by city, PIN code, connector standard, pricing type, power output, and price range. Public cards display general locality and area-level map placement so hosts keep residential privacy until a booking is approved.',
        ],
      },
      {
        heading: '2. Schedule Validation and Conflict Protection',
        paragraphs: [
          'When a driver selects a date and start/end window, the server confirms the request falls inside effective opening hours (checking date-specific exceptions before falling back to weekly rules) and checks for overlapping bookings.',
        ],
        bullets: [
          'Date-specific unavailable blocks override weekly recurring availability.',
          'Hosts cannot book their own charger.',
          'Pricing snapshot (unit price, pricing type, and total estimate) is stored at booking creation.',
        ],
      },
      {
        heading: '3. Confirmation, Charging, Direct Settlement, and Review',
        paragraphs: [
          'Hosts confirm or reject requests from their booking dashboard. Once confirmed, both parties coordinate site entry directly, settle payment directly between themselves without VoltShare handling funds, and mark the session completed so the customer can submit a verified 1–5 star review.',
        ],
      },
    ],
    sources: [
      {
        label: 'VoltShare India — How VoltShare Works',
        url: 'https://voltshare.algorithyum.in/how-it-works',
        note: 'Detailed breakdown of driver, host, and booking lifecycle workflows.',
      },
      {
        label: 'VoltShare India — Customer Guide',
        url: 'https://voltshare.algorithyum.in/customer-guide',
        note: 'Driver guide covering filtering, estimation, and pre-booking checks.',
      },
    ],
    faqs: [
      {
        question: 'Can two drivers accidentally book the same slot at the same time?',
        answer:
          'No. Booking creation runs inside database transactions that reject overlapping PENDING or CONFIRMED bookings for the same charger.',
      },
    ],
    relatedLinks: [
      { label: 'Learn How It Works', to: '/how-it-works' },
      { label: 'How to Book Private Charging', to: '/guides/how-to-find-and-book-private-ev-charging' },
      { label: 'Browse Chargers', to: '/chargers' },
    ],
  },
  {
    id: 3,
    slug: 'ev-charging-connector-compatibility-guide',
    title: 'EV Charging Connector Compatibility Guide',
    seoTitle:
      'EV Charging Connector Compatibility Guide (15A, Type 2, CCS2, CHAdeMO) | VoltShare India',
    metaDescription:
      'Compare 15A Socket (IS 1293), Type 2 AC (IEC 62196-2), CCS2 DC (IEC 62196-3), and CHAdeMO connectors in India to match your electric car or two-wheeler before booking.',
    searchIntent: 'Customer Intent',
    targetKeyword: 'EV charging connector compatibility India',
    status: 'Published',
    category: 'Connectors & Hardware',
    summary:
      'Technical reference comparing AC and DC connectors used across Indian EV cars and two-wheelers, including cable requirements and Type 2 vs CCS2 differences.',
    readTimeMinutes: 7,
    publishedAt: '2026-12-20',
    lastReviewed: '2026-12-20',
    reviewedBy: 'VoltShare India',
    directAnswer:
      'Indian private and public EV chargers primarily use four connector standards supported on VoltShare India: 15A 3-pin sockets (IS 1293, up to ~3.3 kW AC for two-wheelers and portable EVSE cables), Type 2 AC (IEC 62196-2, typically 3.3–22 kW AC for cars), CCS2 DC (IEC 62196-3, DC fast charging), and CHAdeMO (legacy DC fast charging).',
    factsVsEstimates: {
      verifiedFacts: [
        'Type 2 AC (IEC 62196-2) has 7 pins for AC power delivery; the vehicle’s onboard charger converts AC to DC for the battery.',
        'CCS2 DC (IEC 62196-3) combines the upper Type 2 control/communication section with two lower high-current DC pins to deliver DC directly to the battery.',
        'IS 1293 15A/16A 3-pin sockets deliver single-phase 230V AC and require the vehicle’s original portable charger or adapter.',
      ],
      estimatesAndLimits: [
        'Typical single-phase home Type 2 AC chargers run around 3.3 kW or 7.4 kW; three-phase units can reach 11 kW or 22 kW, limited by whatever maximum AC rate your car’s onboard charger accepts.',
        'Private chargers listed as Type 2 AC may require you to bring your own Type 2 cable (untethered socket) or use a tethered cable — confirm in host notes.',
      ],
    },
    sections: [
      {
        heading: '15A Socket vs Type 2 AC vs CCS2 DC vs CHAdeMO',
        paragraphs: [
          'Matching the physical plug is the single most important check before requesting a booking. Choosing the wrong connector wastes travel time because adapters cannot safely bridge incompatible AC/DC communication protocols.',
        ],
        bullets: [
          '15A Socket (IS 1293): Best for electric scooters, motorcycles, and emergency overnight car top-ups using your portable charger.',
          'Type 2 AC (IEC 62196-2): Widely used AC standard for modern Indian electric cars; ideal for 2–6 hour workplace, apartment, or residential visits.',
          'CCS2 DC (IEC 62196-3): High-power DC fast charging standard on most modern four-wheelers in India when quick highway or commercial top-ups are needed.',
          'CHAdeMO: Found on select legacy import EVs and compatible older DC units.',
        ],
      },
      {
        heading: 'Type 2 vs CCS2: Why the Upper Plug Looks Similar',
        paragraphs: [
          'A car equipped with a CCS2 inlet has both the upper 7-pin Type 2 section and the two lower DC pins. That means a CCS2-equipped electric car can plug a Type 2 AC gun into its upper section for AC charging, OR use a full CCS2 DC gun at a DC charger.',
          'However, a car or charger that only supports Type 2 AC (without the lower DC pins) cannot accept a CCS2 DC connector.',
        ],
      },
    ],
    sources: [
      {
        label: 'Ministry of Power — EV Charging Standards Portal',
        url: 'https://powermin.gov.in/',
        note: 'Covers Indian public and semi-public connector policy frameworks including Type 2 AC and CCS2.',
      },
      {
        label: 'VoltShare India Connector Matrix & FAQs',
        url: 'https://voltshare.algorithyum.in/faq',
        note: 'Lists all four platform connector filters and compatibility guidelines.',
      },
    ],
    faqs: [
      {
        question: 'Can a Type 2 EV plug use a CCS2 DC charger?',
        answer:
          'Only if the vehicle has a full CCS2 inlet (including the two lower DC pins). An AC-only vehicle inlet lacks the DC pins and cannot connect to a CCS2 DC plug.',
      },
    ],
    relatedLinks: [
      { label: 'Understanding AC & DC Charging', to: '/guides/understanding-ac-and-dc-ev-charging' },
      { label: 'Filter Chargers by Connector', to: '/chargers' },
      { label: 'Read Customer Guide', to: '/customer-guide' },
    ],
  },
  {
    id: 4,
    slug: 'home-ev-charging-vs-public-ev-charging',
    title: 'Home EV Charging vs Public EV Charging',
    seoTitle:
      'Home EV Charging vs Public EV Charging in India | VoltShare India',
    metaDescription:
      'Compare private/home EV charging and public charging stations in India across scheduling, AC vs DC speed, pricing transparency, access reliability, and parking.',
    searchIntent: 'Commercial',
    targetKeyword: 'Home EV charging vs public EV charging India',
    status: 'Published',
    category: 'Charging Strategy',
    summary:
      'Objective comparison helping Indian EV owners decide when to book scheduled private residential/workplace AC points versus highway/commercial public DC stations.',
    readTimeMinutes: 6,
    publishedAt: '2026-12-20',
    lastReviewed: '2026-12-20',
    reviewedBy: 'VoltShare India',
    directAnswer:
      'Home and shared private chargers typically provide scheduled 15A or Type 2 AC top-ups in residential or office neighborhoods with predictable bay reservation, whereas public charging networks specialize in high-power CCS2 DC fast charging along highways and commercial plazas.',
    factsVsEstimates: {
      verifiedFacts: [
        'Private VoltShare listings support advance time-slot reservations validated against weekly schedules and date-specific blocks.',
        'Public DC networks prioritize high-throughput turnover rather than multi-hour neighborhood parking.',
        'Host chargers set their own INR per-hour or per-kWh pricing transparently on every listing card.',
      ],
      estimatesAndLimits: [
        'Private chargers are primarily AC (3.3 kW to 22 kW) because residential three-phase or single-phase connections rarely support high-power DC equipment.',
        'Whether private charging costs less than a commercial DC station depends on each host’s published rate and local electricity costs.',
      ],
    },
    sections: [
      {
        heading: 'When Private Shared Charging Fits Best',
        paragraphs: [
          'If you live in a rented apartment without society charger permission, spend several hours parked near an office district, or need an overnight 15A/Type 2 refill while visiting family, reserving a private charger removes queue uncertainty.',
        ],
        bullets: [
          'Pre-booked IST slot avoids arriving to find an occupied public bay.',
          'Gentler AC charging aligns well with daily top-ups while parked.',
          'Ideal for electric scooters and cars alike depending on the connector listed.',
        ],
      },
      {
        heading: 'When Public DC Networks Fit Best',
        paragraphs: [
          'During intercity expressway drives where you want to add range in 30–60 minutes and resume driving immediately, dedicated highway CCS2 DC stations remain the fastest tool.',
          'Combining planned private neighborhood top-ups with public DC fast stops creates practical flexibility across India.',
        ],
      },
    ],
    sources: [
      {
        label: 'Central Electricity Authority (CEA) — Grid & EV Context',
        url: 'https://cea.nic.in/',
        note: 'Official electricity planning context across residential and commercial supply categories.',
      },
      {
        label: 'VoltShare India Marketplace Search',
        url: 'https://voltshare.algorithyum.in/chargers',
        note: 'Compare live private charger tariffs, power ratings, and locations across India.',
      },
    ],
    faqs: [
      {
        question: 'Do residential societies allow private chargers to be shared?',
        answer:
          'Housing society and property rules vary across India. Hosts are responsible for confirming permission from their society or property owner before listing a charger.',
      },
    ],
    relatedLinks: [
      { label: 'Explore Chargers', to: '/chargers' },
      { label: 'Customer Guide', to: '/customer-guide' },
      { label: 'EV Charging Marketplaces', to: '/guides/how-ev-charging-marketplaces-work' },
    ],
  },
  {
    id: 5,
    slug: 'ev-charger-host-responsibilities-and-safety',
    title: 'EV Charger Host Responsibilities and Safety',
    seoTitle:
      'EV Charger Host Responsibilities and Safety Guidelines | VoltShare India',
    metaDescription:
      'Essential electrical safety, proper earthing, society permission, clear listing accuracy, schedule control, and direct payment expectations for VoltShare India hosts.',
    searchIntent: 'Host Intent',
    targetKeyword: 'EV charger host responsibilities and safety India',
    status: 'Published',
    category: 'Host Operations & Safety',
    summary:
      'Practical guide for private EV charger owners in India covering site readiness, electrical earthing, accurate pricing, availability exceptions, and customer handoffs.',
    readTimeMinutes: 7,
    publishedAt: '2026-12-20',
    lastReviewed: '2026-12-20',
    reviewedBy: 'VoltShare India',
    directAnswer:
      'Private EV charger hosts are responsible for listing accurate connector and power specifications, maintaining safe earthed electrical hardware, holding any required property or society approvals, honoring confirmed booking slots, and coordinating access and direct INR payment cleanly with confirmed drivers.',
    factsVsEstimates: {
      verifiedFacts: [
        'VoltShare India enables hosts to configure weekly schedules, block specific dates, pause listing availability, and approve or decline requests.',
        'Exact host street addresses and precise coordinates remain hidden from public pages and unlock only after booking confirmation.',
        'Hosts must never book their own chargers, and VoltShare does not collect commissions or handle payment disputes.',
      ],
      estimatesAndLimits: [
        'Electrical safety readiness (MCB/RCCB protection, dedicated cabling, moisture protection, and earthing) should be inspected by a licensed electrician — VoltShare cannot physically audit private premises.',
        'Monsoon exposure and covered parking access should be disclosed clearly in charger descriptions.',
      ],
    },
    sections: [
      {
        heading: 'Electrical & Physical Bay Readiness',
        paragraphs: [
          'Continuous EV charging draws sustained current for hours, unlike brief household appliances. Before hosting external vehicles, ensure the socket or wallbox runs on properly rated wiring with residual current protection (RCCB/RCBO) and reliable earthing.',
        ],
        bullets: [
          'Verify 15A/16A sockets are industrial-grade or heavy-duty weather-protected if outdoors.',
          'Check that parking bay dimensions safely accommodate the vehicle classes you accept.',
          'State clearly whether a Type 2 charger is tethered or requires the driver’s cable.',
        ],
      },
      {
        heading: 'Honest Schedules, Access Notes, and Direct Settlement',
        paragraphs: [
          'Use VoltShare’s date-exception tools whenever traveling, expecting power maintenance, or needing the bay yourself. Keep host notes concise on gate security or intercom instructions so confirmed drivers arrive smoothly.',
          'Confirm payment method (such as UPI or cash directly between host and driver) clearly upfront, as VoltShare India does not process payments.',
        ],
      },
    ],
    sources: [
      {
        label: 'Central Electricity Authority (CEA) — Electrical Safety Standards',
        url: 'https://cea.nic.in/',
        note: 'Indian electricity safety regulations and earthing requirements.',
      },
      {
        label: 'VoltShare India Host Guide',
        url: 'https://voltshare.algorithyum.in/host-guide',
        note: 'Host onboarding workflow, schedule management, and listing guidelines.',
      },
    ],
    faqs: [
      {
        question: 'Can a host pause a listing anytime without deleting past bookings?',
        answer:
          'Yes. Hosts can toggle listing availability or add unavailable dates while preserving past booking records and historical reviews.',
      },
    ],
    relatedLinks: [
      { label: 'Read Host Guide', to: '/host-guide' },
      { label: 'Become a Host', to: '/host/onboarding' },
      { label: 'Host FAQ', to: '/faq' },
    ],
  },
  {
    id: 6,
    slug: 'how-to-find-and-book-private-ev-charging',
    title: 'How to Find and Book Private EV Charging',
    seoTitle:
      'How to Find and Book Private EV Charging in India | VoltShare India',
    metaDescription:
      'Learn how to search chargers by city or PIN code, filter connectors, read weekly schedules, interpret INR price estimates, and confirm a private booking on VoltShare India.',
    searchIntent: 'Customer Intent',
    targetKeyword: 'How to book private EV charger online India',
    status: 'Published',
    category: 'Customer Playbook',
    summary:
      'Step-by-step driver checklist from location search and connector checks to booking confirmation and post-session review.',
    readTimeMinutes: 6,
    publishedAt: '2026-12-20',
    lastReviewed: '2026-12-20',
    reviewedBy: 'VoltShare India',
    directAnswer:
      'To book a private charger on VoltShare India, search by city, locality, or PIN code on the Chargers page, filter by your vehicle’s connector type, open the listing to inspect effective IST availability and INR pricing, choose a date and start/end time, review the server-calculated estimate, and submit your request for host confirmation.',
    factsVsEstimates: {
      verifiedFacts: [
        'All prices are displayed in INR (₹) using either PER_HOUR or PER_KWH pricing.',
        'Booking totals are always calculated on the server from the charger’s stored unit price before submission.',
        'Exact street address unlocks for the customer once the booking status becomes CONFIRMED.',
      ],
      estimatesAndLimits: [
        'For PER_KWH chargers, you provide an estimated kWh value; actual metered energy consumed on site should be verified directly with the host during payment.',
        'Submitted requests start as PENDING until the host confirms; plan buffer time before departing.',
      ],
    },
    sections: [
      {
        heading: 'Pre-Booking Checklist for Drivers',
        paragraphs: [
          'Take sixty seconds to confirm technical and logistical fit before sending a booking request so there are zero surprises on arrival.',
        ],
        bullets: [
          'Confirm connector match (15A Socket, Type 2 AC, CCS2 DC, or CHAdeMO).',
          'Check rated kW output and calculate realistic parking time needed.',
          'Read host notes for cable expectations, gate timing, or two-wheeler vs car bay size.',
          'Review cancellation rules and keep a clear buffer before your scheduled IST start time.',
        ],
      },
      {
        heading: 'What Happens After Confirmation',
        paragraphs: [
          'You receive an in-app notification once the host confirms. Your Booking Details page then displays the charger’s full street address, alongside the payment disclaimer confirming direct customer-host settlement.',
        ],
      },
    ],
    sources: [
      {
        label: 'VoltShare India — Public Charger Search',
        url: 'https://voltshare.algorithyum.in/chargers',
        note: 'Filter chargers by city, PIN code, connector, power kW, and price.',
      },
      {
        label: 'VoltShare India — Customer Guide',
        url: 'https://voltshare.algorithyum.in/customer-guide',
        note: 'Official customer walkthrough and booking checklist.',
      },
    ],
    faqs: [
      {
        question: 'When can I see the exact charger address?',
        answer:
          'Public charger views show city, state, PIN code, and general area only. The exact street address becomes visible in your booking details once the host confirms the request.',
      },
    ],
    relatedLinks: [
      { label: 'Find Chargers Now', to: '/chargers' },
      { label: 'Customer Guide', to: '/customer-guide' },
      { label: 'Create Account', to: '/register' },
    ],
  },
  {
    id: 7,
    slug: 'ev-charging-for-electric-two-wheelers',
    title: 'EV Charging for Electric Two-Wheelers',
    seoTitle:
      'EV Charging for Electric Two-Wheelers & Scooters in India | VoltShare India',
    metaDescription:
      'Practical guide to charging electric scooters and motorcycles in India using 15A sockets, portable chargers, voltage/earthing checks, and private shared bays.',
    searchIntent: 'Informational',
    targetKeyword: 'EV charging for electric scooters India',
    status: 'Published',
    category: 'Two-Wheelers & Light EVs',
    summary:
      'How electric scooter and motorcycle riders can safely use shared 15A residential sockets and portable chargers across Indian cities.',
    readTimeMinutes: 5,
    publishedAt: '2026-12-20',
    lastReviewed: '2026-12-20',
    reviewedBy: 'VoltShare India',
    directAnswer:
      'Most electric scooters and motorcycles in India charge through a portable AC adapter plugged into a standard 15A (IS 1293) domestic 230V AC socket — unless a proprietary fast-charge connector is required — making shared 15A host chargers on VoltShare India a practical neighborhood charging option.',
    factsVsEstimates: {
      verifiedFacts: [
        'VoltShare India lets users explicitly filter listings by the SOCKET_15A (15A Socket) connector category.',
        'Drivers must bring their OEM-approved portable charger compatible with the 3-pin 15A socket unless the host note mentions an included unit.',
      ],
      estimatesAndLimits: [
        'Charging time varies widely by battery capacity (typically 2–4 kWh for urban scooters) and OEM charger wattage (often 500W to 1.5 kW).',
        'High-power CCS2 DC and most Type 2 AC car guns do not fit electric scooters without manufacturer-approved adapters.',
      ],
    },
    sections: [
      {
        heading: 'Why 15A Socket Sharing Works Well for Two-Wheelers',
        paragraphs: [
          'Unlike electric cars that benefit from dedicated 7.4 kW wallboxes or DC fast corridors, two-wheelers draw modest power well suited to standard protected 15A sockets found in porches, driveways, and small shops.',
        ],
        bullets: [
          'Filter VoltShare chargers by “15A Socket” and your city or PIN code.',
          'Check for covered weather protection if charging during monsoon or harsh afternoon heat.',
          'Never bypass the 3-pin earth pin or plug high-draw adapters into loose multi-plug extension strips.',
        ],
      },
      {
        heading: 'Planning Per-Hour vs Per-kWh Two-Wheeler Sessions',
        paragraphs: [
          'Because a typical scooter draws less energy per hour than a car, check both the INR unit rate and parking window length carefully so the total fits your range needs cleanly.',
        ],
      },
    ],
    sources: [
      {
        label: 'Ministry of Power — EV Charging Infrastructure Policy',
        url: 'https://powermin.gov.in/',
        note: 'Policy framework covering light EV and domestic/public charging infrastructure.',
      },
      {
        label: 'VoltShare India — 15A Socket Search Filter',
        url: 'https://voltshare.algorithyum.in/chargers?connectorType=SOCKET_15A',
        note: 'Live directory view filtered for 15A socket listings.',
      },
    ],
    faqs: [
      {
        question: 'Can I plug my electric scooter into a Type 2 car charger?',
        answer:
          'Only if your scooter manufacturer supplies an officially rated Type 2 to 15A/socket or native Type 2 interface. For most Indian electric scooters, select a 15A Socket listing.',
      },
    ],
    relatedLinks: [
      { label: 'Find 15A Chargers', to: '/chargers?connectorType=SOCKET_15A' },
      { label: 'Connector Compatibility Guide', to: '/guides/ev-charging-connector-compatibility-guide' },
      { label: 'Customer Guide', to: '/customer-guide' },
    ],
  },
  {
    id: 8,
    slug: 'understanding-ac-and-dc-ev-charging',
    title: 'Understanding AC and DC EV Charging',
    seoTitle:
      'Understanding AC and DC EV Charging Speed & Power in India | VoltShare India',
    metaDescription:
      'Clear explanation of AC vs DC EV charging, onboard charger limits, kW power vs kWh energy, charging taper above 80%, and how VoltShare India listings categorize power.',
    searchIntent: 'Informational',
    targetKeyword: 'AC vs DC EV charging explained India',
    status: 'Published',
    category: 'Technical Foundations',
    summary:
      'Demystifies AC vs DC power conversion, kW vs kWh math, real-world charging speed bottlenecks, and battery taper behavior.',
    readTimeMinutes: 6,
    publishedAt: '2026-12-20',
    lastReviewed: '2026-12-20',
    reviewedBy: 'VoltShare India',
    directAnswer:
      'AC charging supplies alternating current (via 15A or Type 2 connectors) to your EV’s onboard charger, which converts it to DC to charge the battery, whereas DC fast charging (via CCS2 or CHAdeMO) performs AC-to-DC conversion outside the vehicle and feeds direct current straight into the battery pack for significantly faster sessions.',
    factsVsEstimates: {
      verifiedFacts: [
        'Power (kW) measures the rate of energy transfer; Energy (kWh) measures the total electricity stored in the battery.',
        'AC charging speed is capped at the lowest link in the chain: electrical supply, EVSE rating, cable rating, or the car’s onboard charger.',
      ],
      estimatesAndLimits: [
        'DC charging power tapers down automatically — commonly above ~80% state of charge — as the Battery Management System protects cell temperature and longevity.',
        'Rough energy added over a steady AC session is charger kW multiplied by hours minus conversion losses (usually small single-digit percentages).',
      ],
    },
    sections: [
      {
        heading: 'AC Charging (15A Socket & Type 2 AC)',
        paragraphs: [
          'In AC charging, the wall unit primarily manages safety handshakes and current limits while your car’s internal onboard charger determines how fast AC becomes DC. Even if a host lists a 22 kW three-phase Type 2 unit, a car with a 7.2 kW single-phase onboard charger will only draw up to ~7.2 kW.',
        ],
      },
      {
        heading: 'DC Fast Charging (CCS2 & CHAdeMO)',
        paragraphs: [
          'DC stations house large rectifiers outside the car, enabling higher power delivery straight to the high-voltage battery under active CAN/PLC communication with the car’s BMS.',
        ],
        bullets: [
          'Choose AC when parked for 2+ hours at homes, offices, or markets.',
          'Choose DC when minimizing stop duration on long drives.',
          'Keep battery taper above ~80% in mind so you do not overbook high per-hour DC slots unnecessarily.',
        ],
      },
    ],
    sources: [
      {
        label: 'Central Electricity Authority (CEA)',
        url: 'https://cea.nic.in/',
        note: 'Technical power system standards in India.',
      },
      {
        label: 'VoltShare India — Connector Guide',
        url: 'https://voltshare.algorithyum.in/guides/ev-charging-connector-compatibility-guide',
        note: 'Platform connector comparison across AC and DC plugs.',
      },
    ],
    faqs: [
      {
        question: 'Why did my 7.4 kW car only draw 3.3 kW at a 22 kW AC charger?',
        answer:
          'Single-phase onboard chargers draw from only one phase of a three-phase 22 kW wallbox, capping power to roughly one-third of the three-phase rating or the car’s own limit.',
      },
    ],
    relatedLinks: [
      { label: 'Connector Compatibility', to: '/guides/ev-charging-connector-compatibility-guide' },
      { label: 'Find Chargers', to: '/chargers' },
      { label: 'FAQ', to: '/faq' },
    ],
  },
];

export const EDITORIAL_ROADMAP_20: EditorialRoadmapItem[] = [
  ...PUBLISHED_GUIDES.map(
    ({
      id,
      title,
      slug,
      searchIntent,
      targetKeyword,
      status,
      category,
      summary,
    }) => ({
      id,
      title,
      slug,
      searchIntent,
      targetKeyword,
      status,
      category,
      summary,
    })
  ),
  {
    id: 9,
    slug: 'ev-charging-in-bengaluru-guide',
    title: 'EV Charging Guide for Bengaluru Neighbourhoods & Tech Corridors',
    searchIntent: 'Local India',
    targetKeyword: 'EV charging station near me Bengaluru',
    status: 'Scheduled',
    category: 'City Guides',
    summary: 'Neighborhood charging clusters, Type 2 AC demand, and residential hosting.',
  },
  {
    id: 10,
    slug: 'ev-charging-in-delhi-ncr-gurgaon-noida',
    title: 'EV Charging Guide for Delhi NCR, Gurgaon & Noida',
    searchIntent: 'Local India',
    targetKeyword: 'Private EV charging Delhi NCR Gurgaon',
    status: 'Scheduled',
    category: 'City Guides',
    summary: 'Commuter corridor patterns across Delhi, Gurgaon, Noida, and Sonipat.',
  },
  {
    id: 11,
    slug: 'ev-charging-in-mumbai-pune-expressway',
    title: 'EV Charging Guide for Mumbai, Thane & Pune Commuters',
    searchIntent: 'Local India',
    targetKeyword: 'EV charger booking Mumbai Pune',
    status: 'Scheduled',
    category: 'City Guides',
    summary: 'Apartment charging shortages and weekend expressway planning.',
  },
  {
    id: 12,
    slug: 'ev-charging-in-hyderabad-chennai',
    title: 'Private EV Charging Overview for Hyderabad & Chennai',
    searchIntent: 'Local India',
    targetKeyword: 'EV charging point near me Hyderabad Chennai',
    status: 'Scheduled',
    category: 'City Guides',
    summary: 'AC workplace backups and gated community hosting considerations.',
  },
  {
    id: 13,
    slug: 'per-hour-vs-per-kwh-ev-charger-pricing-india',
    title: 'Per-Hour vs Per-kWh EV Charging Pricing: Which Is Better?',
    searchIntent: 'Commercial',
    targetKeyword: 'EV charging cost per kWh India',
    status: 'Scheduled',
    category: 'Pricing & Economics',
    summary: 'Compare hourly parking-plus-power billing against energy-based estimates.',
  },
  {
    id: 14,
    slug: 'how-to-install-type-2-wallbox-at-home-india',
    title: 'Installing a 7.4 kW Type 2 AC Home Wallbox in India: Checklist',
    searchIntent: 'Host Intent',
    targetKeyword: 'Share your home EV charger',
    status: 'Scheduled',
    category: 'Host Setup',
    summary: 'Sanctioned load checks, earthing, MCB protection, and cable placement.',
  },
  {
    id: 15,
    slug: 'ev-charging-for-indian-electric-cars-nexon-tiago-mg-byd',
    title: 'EV Charging Speed Guide for Popular Indian Electric Cars',
    searchIntent: 'Customer Intent',
    targetKeyword: 'EV charging for electric cars India',
    status: 'Scheduled',
    category: 'Vehicle Compatibility',
    summary: 'How AC onboard charger limits differ across Indian EV hatchbacks and SUVs.',
  },
  {
    id: 16,
    slug: 'can-you-offset-ev-charger-costs-by-sharing',
    title: 'Can You Offset EV Charger Costs by Sharing Idle Hours?',
    searchIntent: 'Host Intent',
    targetKeyword: 'Earn money by sharing EV chargers',
    status: 'Scheduled',
    category: 'Host Success',
    summary: 'Realistic cost-offset considerations, tariff setting, and schedule management.',
  },
  {
    id: 17,
    slug: 'ev-charging-for-residential-societies-rwa',
    title: 'How RWAs & Commercial Complexes Can Share EV Parking Bays',
    searchIntent: 'Host Intent',
    targetKeyword: 'EV charging points in residential areas',
    status: 'Scheduled',
    category: 'Residential Societies',
    summary: 'Governance, dedicated bay scheduling, and clear society rules for EV hosts.',
  },
  {
    id: 18,
    slug: 'how-to-become-an-ev-charger-host-voltshare',
    title: 'Step-by-Step Checklist to Become a VoltShare Charger Host',
    searchIntent: 'Host Intent',
    targetKeyword: 'List your EV charger',
    status: 'Scheduled',
    category: 'Host Onboarding',
    summary: 'Prepare location info, connector ratings, schedules, and clear guest notes.',
  },
  {
    id: 19,
    slug: 'monsoon-ev-charging-safety-checklist-india',
    title: 'Monsoon EV Charging Safety Checklist for Drivers & Hosts',
    searchIntent: 'Informational',
    targetKeyword: 'EV charging safety in rain India',
    status: 'Scheduled',
    category: 'Trust & Safety',
    summary: 'IP ratings, covered bays, earthing verification, and safe cable handling.',
  },
  {
    id: 20,
    slug: 'future-of-peer-to-peer-ev-charging-india',
    title: 'The Role of Peer-to-Peer Charging in India’s EV Transition',
    searchIntent: 'Informational',
    targetKeyword: 'Private EV charging in India',
    status: 'Scheduled',
    category: 'Industry Outlook',
    summary: 'Why distributed residential and workplace chargers accelerate urban EV adoption.',
  },
];

export function getPublishedGuideBySlug(
  slug: string | undefined
): FullGuideArticle | undefined {
  if (!slug) {
    return undefined;
  }
  return PUBLISHED_GUIDES.find((g) => g.slug === slug.toLowerCase());
}

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface GuideFaq {
  question: string;
  answer: string;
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
  directAnswer: string;
  sections: GuideSection[];
  faqs: GuideFaq[];
  relatedLinks: { label: string; to: string }[];
}

export const PUBLISHED_GUIDES: FullGuideArticle[] = [
  {
    id: 1,
    slug: 'complete-guide-to-ev-charging-in-india',
    title: 'Complete Guide to EV Charging in India',
    seoTitle: 'Complete Guide to EV Charging in India (Connectors, Costs & Booking)',
    metaDescription:
      'Learn how EV charging works in India across 15A sockets, Type 2 AC, CCS2 DC, and CHAdeMO, typical pricing models, and how private charger sharing fills neighborhood gaps.',
    searchIntent: 'Informational',
    targetKeyword: 'EV charging stations in India',
    status: 'Published',
    category: 'EV Basics',
    summary:
      'Understand Indian EV connector standards, AC vs DC charging speeds, residential socket usage, and how peer-to-peer booking complements public stations.',
    readTimeMinutes: 6,
    directAnswer:
      'EV charging in India relies primarily on 15A domestic sockets for electric two-wheelers, Type 2 AC wallboxes (3.3 kW–22 kW) for passenger EVs at homes and offices, and CCS2 DC fast chargers (25 kW+) on highways. Private charger sharing lets drivers book idle residential or commercial chargers by time slot with transparent INR rates.',
    sections: [
      {
        heading: 'AC vs DC EV Charging in India',
        paragraphs: [
          'AC charging supplies alternating current to your vehicle’s onboard charger, which converts it into DC power for the battery. Most electric scooters and entry-level home installations use a standard 15A three-pin socket (up to ~3.3 kW) or a Type 2 AC box (3.3 kW to 7.4 kW single-phase, or up to 22 kW three-phase).',
          'DC fast charging bypasses the vehicle onboard converter and feeds controlled high-voltage DC directly into the battery pack—most commonly using CCS2 in India for passenger electric cars and commercial fleets.',
        ],
      },
      {
        heading: 'How Pricing Works in INR (Per Hour vs Per kWh)',
        paragraphs: [
          'Across Indian peer-to-peer and commercial charging points, hosts generally price either per hour (₹/hr) for predictable parking-plus-power slots, or per kilowatt-hour (₹/kWh) based on energy consumed.',
          'On VoltShare India, hosts choose their pricing type when creating a listing, and customers always see the unit rate and estimated session total before requesting confirmation. Payment is settled directly between the customer and host.',
        ],
      },
      {
        heading: 'Why Private Charger Sharing Matters for India',
        paragraphs: [
          'Public fast chargers cluster around major highways and select urban malls, leaving apartment residents, suburban neighborhoods, and tier-2/tier-3 corridors underserved. Private charger sharing unlocks verified residential driveways and private commercial bays without waiting for massive new civil grid rollouts.',
        ],
        bullets: [
          'Search by city, state, or 6-digit Indian PIN code',
          'Check connector compatibility and kW rating before traveling',
          'Respect host availability windows in Asia/Kolkata (IST) time',
        ],
      },
    ],
    faqs: [
      {
        question: 'Which EV charger type is most common for cars in India?',
        answer:
          'Type 2 AC is the primary standard for AC home and workplace car charging, while CCS2 is the dominant DC fast-charging standard for electric cars in India.',
      },
      {
        question: 'Can electric scooters use VoltShare India?',
        answer:
          'Yes. Electric scooter and motorcycle riders can filter VoltShare specifically for 15A Socket chargers alongside compatible AC points.',
      },
    ],
    relatedLinks: [
      { label: 'Find EV Chargers Across India', to: '/chargers' },
      { label: 'Type 2 vs CCS2 Comparison', to: '/guides/type-2-vs-ccs2-ev-charging-india' },
      { label: 'Read VoltShare FAQs', to: '/faq' },
    ],
  },
  {
    id: 2,
    slug: 'how-ev-charger-sharing-works',
    title: 'How EV Charger Sharing Works',
    seoTitle: 'How EV Charger Sharing Works — Driver & Host Walkthrough',
    metaDescription:
      'Step-by-step explanation of peer-to-peer EV charger sharing on VoltShare India: search, schedule selection, host approval, privacy protection, and direct payment.',
    searchIntent: 'Informational',
    targetKeyword: 'EV charger sharing',
    status: 'Published',
    category: 'Marketplace Guide',
    summary:
      'See how EV drivers and private charger owners coordinate conflict-free charging slots using one VoltShare account.',
    readTimeMinutes: 5,
    directAnswer:
      'EV charger sharing connects EV drivers who need reliable charging access with private owners whose chargers sit idle during the day or night. Drivers request an open time slot online, hosts review and confirm the booking, exact address details unlock upon confirmation, and payment is handled directly between both parties.',
    sections: [
      {
        heading: 'For EV Drivers: Search, Request, and Charge',
        paragraphs: [
          'Start on the Find Chargers directory and filter by city, PIN code, connector standard (15A Socket, Type 2 AC, CCS2 DC, or CHAdeMO), kW output, and INR rate. Open a charger page to review its published weekly schedule, blocked dates, and verified driver reviews.',
          'Once you submit a future IST booking window, VoltShare prevents overlapping reservations. While the request is PENDING, only general neighborhood information is shown—exact street address details unlock once the host confirms.',
        ],
      },
      {
        heading: 'For Charger Owners: Full Control Without a Separate Account',
        paragraphs: [
          'Every VoltShare account can both book chargers and activate host functionality after completing host onboarding. Hosts decide open weekdays, multiple daily time slots, blocked personal dates, pricing type, and which requests to confirm or decline.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can one account both book chargers and host a charger?',
        answer:
          'Yes. VoltShare India uses one unified user account so customers can become hosts anytime without creating a second login.',
      },
    ],
    relatedLinks: [
      { label: 'Browse Available Chargers', to: '/chargers' },
      { label: 'Become a Charger Host', to: '/host/onboarding' },
    ],
  },
  {
    id: 3,
    slug: 'type-2-vs-ccs2-ev-charging-india',
    title: 'Type 2 vs CCS2 EV Charging in India',
    seoTitle: 'Type 2 vs CCS2 EV Charging in India — Differences & Speed',
    metaDescription:
      'Compare Type 2 AC and CCS2 DC EV connectors in India: power output, charging duration, home feasibility, and how to pick the right charger on VoltShare India.',
    searchIntent: 'Informational',
    targetKeyword: 'Type 2 EV charger near me',
    status: 'Published',
    category: 'Connectors & Tech',
    summary:
      'Know when to book a Type 2 AC wallbox versus a CCS2 DC fast charger based on your EV model and stop duration.',
    readTimeMinutes: 5,
    directAnswer:
      'Type 2 AC chargers deliver 3.3 kW–22 kW alternating current ideal for home, office, and overnight stays, whereas CCS2 DC chargers deliver high-power direct current (typically 25 kW+) for rapid intercity or urgent top-ups.',
    sections: [
      {
        heading: 'Key Technical Differences',
        paragraphs: [
          'A Type 2 plug has 7 pins carrying single-phase or three-phase AC power into the vehicle onboard charger. A CCS2 plug keeps the upper Type 2 geometry for communication and adds two thick DC pins underneath to deliver high current directly into the battery.',
        ],
        bullets: [
          'Type 2 AC: Lower installation cost, gentle on battery health, common in homes and apartments.',
          'CCS2 DC: Fast turnaround during highway travel or commercial shifts; requires three-phase high-capacity supply.',
        ],
      },
      {
        heading: 'Choosing the Right Option Before Booking',
        paragraphs: [
          'If your vehicle will stay parked for 2 to 6 hours near work or overnight in a residential area, a Type 2 AC host is usually practical and economical. If you are on a tight intercity itinerary, filter for CCS2 DC listings.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does a Type 2 plug fit into a CCS2 car port?',
        answer:
          'Yes, in India CCS2 vehicles accept a Type 2 AC plug in the upper section of the vehicle inlet for AC charging.',
      },
    ],
    relatedLinks: [
      { label: 'Filter Type 2 AC Chargers', to: '/chargers' },
      { label: 'About VoltShare Connectors', to: '/about' },
    ],
  },
  {
    id: 4,
    slug: 'share-home-ev-charger-india',
    title: 'How to Share Your Home EV Charger Responsibly',
    seoTitle: 'How to Share Your Home EV Charger in India — Host Guide',
    metaDescription:
      'Learn how private EV charger owners in India can list a home wallbox or 15A socket on VoltShare India with custom IST schedules, manual booking approval, and address privacy.',
    searchIntent: 'Host Intent',
    targetKeyword: 'Share your home EV charger',
    status: 'Published',
    category: 'Host Success',
    summary:
      'Set up clear parking expectations, safe schedules, fair INR pricing, and privacy protection when sharing a residential EV point.',
    readTimeMinutes: 5,
    directAnswer:
      'To share your home EV charger on VoltShare India, complete host onboarding, publish clear connector and kW details, enable only the weekdays and hours you want guests, and confirm bookings manually—your exact street address stays hidden until a booking is confirmed.',
    sections: [
      {
        heading: '1. Publish Accurate Electrical & Parking Details',
        paragraphs: [
          'Clearly note whether your bay suits a two-wheeler, compact hatchback, or SUV, and confirm that your 15A socket or wallbox has proper earthing and an MCB/RCCB breaker.',
        ],
      },
      {
        heading: '2. Control Access With Schedules & Manual Approval',
        paragraphs: [
          'Use VoltShare weekly scheduling to restrict bookings to daytime office hours or overnight windows when your own EV is away, and mark family travel or maintenance dates as unavailable.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can VoltShare guarantee monthly income for my home charger?',
        answer:
          'No. Utilization depends on local EV density, pricing, and open hours. VoltShare provides the scheduling and discovery tools, and hosts retain full pricing and approval control.',
      },
    ],
    relatedLinks: [
      { label: 'Start Host Onboarding', to: '/host/onboarding' },
      { label: 'EV Charging Safety Guide', to: '/guides/ev-charging-safety-and-direct-payments' },
    ],
  },
  {
    id: 5,
    slug: 'ev-charging-apartment-residents-india',
    title: 'EV Charging Solutions for Apartment Residents & RWAs in India',
    seoTitle: 'EV Charging for Apartment Residents & Societies in India',
    metaDescription:
      'Practical options for Indian apartment and housing society residents without dedicated parking chargers, including scheduled peer-to-peer charging nearby.',
    searchIntent: 'Informational',
    targetKeyword: 'EV charging in apartments',
    status: 'Published',
    category: 'Residential EV',
    summary:
      'How flat dwellers and housing society residents handle EV charging while society infrastructure catches up.',
    readTimeMinutes: 5,
    directAnswer:
      'Apartment residents without individual basement meter connections can combine scheduled charging at nearby private hosts in the same PIN code with RWA-approved shared bays, reducing dependence on distant highway DC stations.',
    sections: [
      {
        heading: 'Why Apartment Charging Takes Planning',
        paragraphs: [
          'In many Indian RWAs and multi-storey societies, sanctioned load limits, visitor-bay rules, and meter billing approvals delay personal charger installation. Scheduled neighborhood sharing gives residents predictable weekly top-ups nearby.',
        ],
      },
      {
        heading: 'Shared Society Parking Bays on VoltShare',
        paragraphs: [
          'Authorized owners of designated parking bays or commercial society shops can also list shared slots with clear hours so fellow neighbors or local drivers can reserve time without unscheduled cord conflicts.',
        ],
      },
    ],
    faqs: [
      {
        question: 'How do I check if hosts exist near my apartment PIN code?',
        answer:
          'Open the Find Chargers page and enter your 6-digit PIN code to view active hosts in your immediate area.',
      },
    ],
    relatedLinks: [
      { label: 'Search by PIN Code', to: '/chargers' },
      { label: 'Explore Gurgaon EV Charging', to: '/ev-charging/gurgaon' },
    ],
  },
  {
    id: 6,
    slug: 'ev-charging-electric-cars-and-scooters-india',
    title: 'EV Charging Guide for Electric Cars and Scooters in India',
    seoTitle: 'EV Charging for Electric Cars & Scooters in India',
    metaDescription:
      'Understand connector choices, charging power, and booking tips for Indian electric scooters (2W) and electric cars (4W) using VoltShare India.',
    searchIntent: 'Customer Intent',
    targetKeyword: 'EV charging for electric cars',
    status: 'Published',
    category: 'Vehicle Guides',
    summary:
      'Match your 2-wheeler portable charger or 4-wheeler EV inlet with the right charger listing.',
    readTimeMinutes: 4,
    directAnswer:
      'Electric scooters in India typically carry a portable 15A three-pin charger (up to 3.3 kW), whereas electric cars use Type 2 AC for slow/medium charging and CCS2 DC or CHAdeMO for fast charging.',
    sections: [
      {
        heading: 'Two-Wheelers & Three-Wheelers',
        paragraphs: [
          'Always filter for 15A Socket when booking with a portable scooter brick, and verify with the host note if you need sheltered rain cover during monsoon months.',
        ],
      },
      {
        heading: 'Electric Cars (Hatchbacks, SUVs & Fleet)',
        paragraphs: [
          'Check your car’s maximum onboard AC acceptance rate (often 3.3 kW or 7.2 kW) before booking a higher-kW Type 2 AC box on a per-hour tariff so your session budget matches actual vehicle intake.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Are both per-hour and per-kWh listings available?',
        answer:
          'Yes. Hosts select either PER_HOUR or PER_KWH pricing, and VoltShare clearly labels estimated per-kWh amounts before booking.',
      },
    ],
    relatedLinks: [
      { label: 'Browse All Chargers', to: '/chargers' },
      { label: 'Complete EV Guide', to: '/guides/complete-guide-to-ev-charging-in-india' },
    ],
  },
  {
    id: 7,
    slug: 'ev-charging-safety-and-direct-payments',
    title: 'EV Charging Safety & Direct Payment Guidelines',
    seoTitle: 'EV Charging Safety & Direct Customer-Host Payment Guide',
    metaDescription:
      'Essential electrical safety, booking etiquette, address privacy, and transparent direct customer-host payment guidelines on VoltShare India.',
    searchIntent: 'Informational',
    targetKeyword: 'Book a private EV charging station',
    status: 'Published',
    category: 'Trust & Safety',
    summary:
      'Best practices for safe electrical connections, timely check-ins, and transparent direct INR settlement.',
    readTimeMinutes: 4,
    directAnswer:
      'Safe private charging starts with properly earthed sockets/wallboxes, respecting scheduled IST start and end times, protecting private host addresses until confirmation, and settling INR amounts directly between driver and host.',
    sections: [
      {
        heading: 'Electrical & Parking Safety Checks',
        paragraphs: [
          'Hosts should inspect sockets, cables, and weatherproofing regularly and pause listings whenever maintenance is required. Drivers should never force damaged plugs or use unapproved extension cords across wet surfaces.',
        ],
      },
      {
        heading: 'Direct Customer-Host Settlement Model',
        paragraphs: [
          'Payment is handled directly between the customer and charger host. VoltShare India does not collect or process payments. Keep booking status updates accurate inside VoltShare so reviews and history remain reliable.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Why does VoltShare keep exact addresses hidden until CONFIRMED?',
        answer:
          'Protecting residential hosts against unconfirmed visits prevents address scraping while still giving drivers area, PIN code, and connector transparency before booking.',
      },
    ],
    relatedLinks: [
      { label: 'About VoltShare Privacy & Payments', to: '/about' },
      { label: 'Read Full FAQs', to: '/faq' },
    ],
  },
  {
    id: 8,
    slug: 'ev-charging-infrastructure-haryana-delhi-ncr',
    title: 'EV Charging Landscape Across Haryana & Delhi NCR',
    seoTitle: 'EV Charging Infrastructure in Haryana & Delhi NCR',
    metaDescription:
      'Overview of EV charging needs across Haryana, Gurugram, Panipat, and Delhi NCR, and how private charger sharing supports commuters and highway travelers.',
    searchIntent: 'Local India',
    targetKeyword: 'EV charging in Haryana and Delhi NCR',
    status: 'Published',
    category: 'Regional India',
    summary:
      'Understand regional commuter and highway EV patterns connecting Delhi NCR, Gurgaon, Panipat, and Chandigarh.',
    readTimeMinutes: 5,
    directAnswer:
      'Across Delhi NCR and Haryana (including Gurugram, Panipat, and NH-44 corridors toward Chandigarh), high urban EV adoption alongside residential parking constraints makes pre-booked private AC and 15A chargers a practical complement to highway CCS2 stations.',
    sections: [
      {
        heading: 'Key Regional Corridors',
        paragraphs: [
          'Daily inter-city commutes between Delhi, Gurugram, Faridabad, Noida, and Panipat create steady demand for workplace and neighborhood charging. Scheduled private listings let hosts monetize daytime parking bays while commuters work.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Which regional EV charging pages are active on VoltShare?',
        answer:
          'Explore live filtered pages for Haryana, Panipat, Gurugram, Delhi, Chandigarh, and Bengaluru.',
      },
    ],
    relatedLinks: [
      { label: 'Haryana EV Charging', to: '/ev-charging/haryana' },
      { label: 'Gurgaon EV Charging', to: '/ev-charging/gurgaon' },
      { label: 'Delhi EV Charging', to: '/ev-charging/delhi' },
    ],
  },
];

export const EDITORIAL_ROADMAP_20: EditorialRoadmapItem[] = [
  ...PUBLISHED_GUIDES,
  {
    id: 9,
    slug: 'ev-charging-for-electric-scooters-india',
    title: 'EV Charging Guide for Electric Scooters & Two-Wheelers',
    searchIntent: 'Customer Intent',
    targetKeyword: 'EV charging point near me',
    status: 'Scheduled',
    category: '2W EV Guides',
    summary: '15A socket safety, charging times, and portable brick tips for Indian 2W riders.',
  },
  {
    id: 10,
    slug: 'understanding-ev-charging-costs-in-india',
    title: 'Understanding EV Charging Costs in India (Home vs Commercial)',
    searchIntent: 'Commercial',
    targetKeyword: 'EV charging cost per kWh India',
    status: 'Scheduled',
    category: 'Pricing & Economics',
    summary: 'Break down state electricity slabs, per-hour vs per-kWh pricing, and session math.',
  },
  {
    id: 11,
    slug: 'how-to-choose-an-ev-charger',
    title: 'How to Choose the Right Home EV Charger to Buy & Share',
    searchIntent: 'Commercial',
    targetKeyword: 'best home EV charger India',
    status: 'Scheduled',
    category: 'Hardware Guide',
    summary: 'Compare 3.3 kW sockets vs 7.4 kW Type 2 wallboxes for Indian residential loads.',
  },
  {
    id: 12,
    slug: 'private-vs-public-ev-charging-india',
    title: 'Private vs Public EV Charging Stations in India',
    searchIntent: 'Commercial',
    targetKeyword: 'Private EV charging stations',
    status: 'Scheduled',
    category: 'Comparisons',
    summary: 'Queue reliability, overnight AC economics, and scheduling vs public fast hubs.',
  },
  {
    id: 13,
    slug: 'how-ev-charger-booking-works',
    title: 'How EV Charger Booking & IST Slot Locking Works',
    searchIntent: 'Customer Intent',
    targetKeyword: 'EV charger booking',
    status: 'Scheduled',
    category: 'Marketplace Guide',
    summary: 'Walkthrough of IST time windows, host exceptions, confirmations, and reviews.',
  },
  {
    id: 14,
    slug: 'guide-to-ev-charging-connectors-india',
    title: 'Visual Guide to EV Charging Connectors Used in India',
    searchIntent: 'Informational',
    targetKeyword: 'EV charging connectors India',
    status: 'Scheduled',
    category: 'Connectors & Tech',
    summary: 'Identify 15A, Type 2 AC, CCS2 DC, and CHAdeMO plugs before booking.',
  },
  {
    id: 15,
    slug: 'ev-charging-infrastructure-panipat-nh44',
    title: 'Planning EV Trips Around Panipat & NH-44 Highway',
    searchIntent: 'Local India',
    targetKeyword: 'EV charging in Panipat',
    status: 'Scheduled',
    category: 'Regional India',
    summary: 'Backup neighborhood AC and highway top-up planning on Delhi–Chandigarh routes.',
  },
  {
    id: 16,
    slug: 'can-you-earn-money-sharing-ev-charger',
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

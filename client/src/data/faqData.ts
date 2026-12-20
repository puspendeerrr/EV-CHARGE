export interface FaqItem {
  id: string;
  question: string;
  shortAnswer: string;
  details: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'what-is-ev-charger-sharing',
    question: 'What is EV charger sharing?',
    shortAnswer:
      'EV charger sharing lets private electric vehicle charger owners open their unused home, apartment, or commercial charging points for scheduled bookings by nearby EV drivers.',
    details:
      'On VoltShare India, private hosts list idle 15A sockets, Type 2 AC wallboxes, CCS2 DC chargers, or CHAdeMO units with custom schedules and transparent INR pricing. Drivers search by city or PIN code and request time slots instead of relying solely on crowded public stations.',
  },
  {
    id: 'how-does-private-booking-work',
    question: 'How does private EV charger booking work?',
    shortAnswer:
      'Search available chargers by location and connector type, choose an open time slot within the host schedule in Asia/Kolkata time, submit a booking request, and receive exact address details once the host confirms.',
    details:
      'VoltShare checks overlapping pending or confirmed bookings on the server before creating your request. For per-hour chargers, totals are calculated from slot duration; for per-kWh chargers, an estimated total is shown based on your expected energy usage.',
  },
  {
    id: 'can-i-share-home-charger',
    question: 'Can I share my home EV charger?',
    shortAnswer:
      'Yes. Any registered VoltShare India user can activate host tools through one-time host onboarding, add their charger specifications, and control exactly when the charger is available.',
    details:
      'You do not need a separate host account. During onboarding you provide host contact details and accept host terms. Afterward, you can configure weekly hours, block personal dates, pause availability anytime, and manually approve or decline each incoming booking request.',
  },
  {
    id: 'how-hosts-earn-from-unused-capacity',
    question: 'How can EV charger owners earn from unused charging capacity?',
    shortAnswer:
      'Hosts set their own per-hour or per-kWh rates in INR (₹) for hours when their charger sits idle and collect payment directly from drivers upon confirmed sessions.',
    details:
      'Actual demand depends on location, connector compatibility, pricing, and schedule availability, so VoltShare does not promise fixed income. Hosts always remain in control of rates, open time slots, and guest approvals.',
  },
  {
    id: 'how-to-find-private-ev-charger',
    question: 'How do I find a private EV charger?',
    shortAnswer:
      'Open the Find Chargers directory on VoltShare India and filter by city, state, 6-digit PIN code, connector standard, power output (kW), and price.',
    details:
      'You can toggle between List View and approximate Map View (when configured) to inspect general neighborhood coverage. Private street addresses remain protected until a host confirms your booking.',
  },
  {
    id: 'what-is-type-2-connector',
    question: 'What is a Type 2 EV connector?',
    shortAnswer:
      'Type 2 AC (IEC 62196-2) is the standard 7-pin AC charging connector used by most modern electric cars in India for 3.3 kW to 22 kW home and workplace charging.',
    details:
      'Single-phase Type 2 AC wallboxes commonly deliver 3.3 kW or 7.4 kW (ideal for overnight or multi-hour top-ups), while three-phase Type 2 units deliver up to 11 kW or 22 kW depending on the vehicle onboard charger.',
  },
  {
    id: 'what-is-ccs2-charging',
    question: 'What is CCS2 charging?',
    shortAnswer:
      'CCS2 (Combined Charging System Type 2) adds two high-power DC pins below the Type 2 AC plug, enabling fast DC charging typically from 25 kW upwards for compatible electric cars.',
    details:
      'Because DC power bypasses the car onboard AC-DC converter, CCS2 DC chargers replenish highway or commercial fleet vehicles substantially faster than standard AC wallboxes.',
  },
  {
    id: 'ev-charging-residential-areas',
    question: 'Is EV charging available in residential areas?',
    shortAnswer:
      'Yes, residential neighborhoods and apartment zones are a core focus of peer-to-peer EV charger sharing, alongside local commercial bays listed by hosts.',
    details:
      'Availability varies by city and PIN code based on active hosts in that locality. You can browse regional pages or filter the live charger directory by PIN code to check current availability without guessing.',
  },
  {
    id: 'how-payments-work',
    question: 'How do payments work on VoltShare India?',
    shortAnswer:
      'Payment is handled directly between the customer and charger host. VoltShare India does not collect or process payments.',
    details:
      'VoltShare displays transparent per-hour or per-kWh estimates before you request a booking so both driver and host agree on expected INR pricing upfront, and settlement happens directly between the two parties.',
  },
  {
    id: 'when-exact-address-shared',
    question: 'When is a host’s exact street address revealed?',
    shortAnswer:
      'Exact street addresses and precise navigation coordinates are shared only with the host and with a customer whose booking status is CONFIRMED.',
    details:
      'Public listings, search results, maps, and pending or cancelled booking views show only city, state, PIN code, sanitized area/locality where available, and approximate map placement to safeguard host privacy.',
  },
];

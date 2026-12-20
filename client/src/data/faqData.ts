export interface FaqItem {
  id: string;
  audience: 'CUSTOMER' | 'HOST';
  question: string;
  shortAnswer: string;
  details: string;
  limitations: string;
  relatedLink: {
    label: string;
    to: string;
  };
}

export const CUSTOMER_FAQ_ITEMS: FaqItem[] = [
  {
    id: 'find-ev-charging-station-near-me',
    audience: 'CUSTOMER',
    question: 'How can I find an EV charging station near me?',
    shortAnswer:
      'Use the VoltShare India Find Chargers directory to search live host listings by city, state, 6-digit Indian PIN code, or optional browser geolocation.',
    details:
      'Filter results by connector standard (15A Socket, Type 2 AC, CCS2 DC, or CHAdeMO), power output in kW, pricing model, and sort order. You can also toggle Map View when Google Maps is configured to see approximate neighborhood coverage.',
    limitations:
      'Results depend on active hosts currently marked available in your selected city or PIN code. Exact street addresses remain hidden until a booking is confirmed.',
    relatedLink: { label: 'Find Chargers', to: '/chargers' },
  },
  {
    id: 'book-private-ev-charger-india',
    audience: 'CUSTOMER',
    question: 'Can I book a private EV charger in India?',
    shortAnswer:
      'Yes. Registered VoltShare India users can browse verified private chargers listed by homeowners and commercial bay hosts across India and submit time-slot booking requests.',
    details:
      'VoltShare connects EV drivers with private charger owners using a single unified account. Every booking checks the host’s published weekly schedule, date-specific exceptions, and existing pending or confirmed reservations in Asia/Kolkata (IST) time.',
    limitations:
      'A booking starts as PENDING until the host reviews and confirms it. Availability varies by city and local host participation.',
    relatedLink: {
      label: 'Read Private Booking Guide',
      to: '/guides/how-to-find-and-book-private-ev-charging',
    },
  },
  {
    id: 'how-private-ev-charger-sharing-works',
    audience: 'CUSTOMER',
    question: 'How does private EV charger sharing work?',
    shortAnswer:
      'Private charger owners publish idle charging hours and INR rates on VoltShare India, drivers request available time windows, hosts approve requests, and payment happens directly between customer and host.',
    details:
      'Once a booking transitions to CONFIRMED, the exact street address and navigation coordinates become visible to that customer. After charging, the host marks the session COMPLETED and the driver can submit an authenticated review.',
    limitations:
      'VoltShare coordinates discovery, conflict-free scheduling, and notifications, and does not process online payments or guarantee on-site electricity uptime.',
    relatedLink: { label: 'How VoltShare Works', to: '/how-it-works' },
  },
  {
    id: 'find-home-ev-charger',
    audience: 'CUSTOMER',
    question: 'How can I find a home EV charger?',
    shortAnswer:
      'Search VoltShare India by your 6-digit PIN code or residential neighborhood keyword and filter for 15A Socket or Type 2 AC wallboxes commonly installed at Indian residences.',
    details:
      'Public directory cards display city, state, PIN code, and general locality where available without revealing private house numbers before booking confirmation.',
    limitations:
      'Home chargers are subject to residential parking space size and host-approved IST access hours; always confirm two-wheeler or car clearance in your booking note if unsure.',
    relatedLink: { label: 'Search by PIN Code', to: '/chargers' },
  },
  {
    id: 'compatible-ev-charging-connector',
    audience: 'CUSTOMER',
    question: 'Which EV charging connector is compatible with my vehicle?',
    shortAnswer:
      'In India, electric scooters and portable car cables typically use a 15A Socket, modern electric cars use Type 2 AC for AC charging and CCS2 DC for fast DC charging, while select legacy vehicles use CHAdeMO.',
    details:
      'Always verify your vehicle inlet and onboard AC charger rating in your owner’s manual before booking so your session speed and plug geometry match the listed charger.',
    limitations:
      'Adapter compatibility is not guaranteed across AC and DC standards; booking a mismatched plug type cannot charge your vehicle.',
    relatedLink: {
      label: 'Connector Compatibility Guide',
      to: '/guides/ev-charging-connector-compatibility-guide',
    },
  },
  {
    id: 'difference-between-type-2-and-ccs2',
    audience: 'CUSTOMER',
    question: 'What is the difference between Type 2 and CCS2?',
    shortAnswer:
      'Type 2 is a 7-pin AC connector delivering roughly 3.3 kW to 22 kW via the car’s onboard charger, whereas CCS2 adds two high-current DC pins below the Type 2 shape for faster DC charging typically from 25 kW upwards.',
    details:
      'Type 2 AC suits multi-hour residential, apartment, or workplace top-ups. CCS2 DC bypasses the vehicle onboard AC-DC converter to feed controlled DC directly to the battery pack during shorter stops.',
    limitations:
      'Even on a 22 kW Type 2 AC unit, actual charging speed is capped by your car’s onboard AC charger (often 3.3 kW or 7.2 kW on Indian EVs).',
    relatedLink: {
      label: 'Understanding AC & DC Charging',
      to: '/guides/understanding-ac-and-dc-ev-charging',
    },
  },
  {
    id: 'charge-electric-scooter-using-15a-socket',
    audience: 'CUSTOMER',
    question: 'Can I charge an electric scooter using a 15A socket?',
    shortAnswer:
      'Yes. Most electric two-wheelers in India ship with a portable charger designed for a properly earthed 15A three-pin domestic AC socket (up to ~3.3 kW capacity).',
    details:
      'On VoltShare India, select the 15A Socket filter to locate residential and commercial hosts offering 15A points and bring your scooter’s manufacturer-supplied portable charging brick.',
    limitations:
      'Sockets must be properly earthed and weather-protected; riders usually supply their own portable charger and should confirm rain shelter and parking space with the host.',
    relatedLink: {
      label: 'EV Charging for Two-Wheelers',
      to: '/guides/ev-charging-for-electric-two-wheelers',
    },
  },
  {
    id: 'request-ev-charger-booking',
    audience: 'CUSTOMER',
    question: 'How do I request an EV charger booking?',
    shortAnswer:
      'Open an available charger page, click Book Now (sign in if prompted), choose a future IST date and start/end time within the host’s effective schedule, review the price snapshot, and submit the request.',
    details:
      'If the charger uses per-kWh pricing, enter your estimated energy usage in kWh so VoltShare calculates an estimated INR total. Server-side transaction locking prevents overlapping bookings for the same time window.',
    limitations:
      'You cannot book your own charger listing, past dates/times, blocked dates, or unavailable listings, and the host must confirm before exact address details are shown.',
    relatedLink: { label: 'Customer Guide', to: '/customer-guide' },
  },
  {
    id: 'how-payment-works-on-voltshare',
    audience: 'CUSTOMER',
    question: 'How does payment work on VoltShare?',
    shortAnswer:
      'Payment is handled directly between the customer and charger host. VoltShare India does not collect or process payments.',
    details:
      'VoltShare displays transparent INR (₹) rate snapshots on every booking request. For per-hour chargers, totals equal duration in hours multiplied by unit price; for per-kWh chargers, totals are marked as estimates until final consumption is settled directly with the host.',
    limitations:
      'VoltShare does not provide online checkout, escrow, wallets, or automated refunds; confirm direct payment preferences (such as UPI or cash) with the host upon confirmation.',
    relatedLink: { label: 'Read Safety & Payment Rules', to: '/how-it-works' },
  },
  {
    id: 'what-to-check-before-booking-private-charger',
    audience: 'CUSTOMER',
    question: 'What should I check before booking a private charger?',
    shortAnswer:
      'Verify connector type compatibility, power rating (kW), pricing type (per hour vs per kWh), effective IST availability hours, blocked dates, and verified driver reviews.',
    details:
      'Check whether you need to bring your own portable 15A/Type 2 cable, confirm whether your booking covers a 2W or 4W vehicle in customer notes, and plan arrival cleanly within the approved slot.',
    limitations:
      'Exact street address is unlocked only after host confirmation, so verify the city, PIN code, and general locality meet your travel route before requesting.',
    relatedLink: { label: 'Customer Booking Checklist', to: '/customer-guide' },
  },
];

export const HOST_FAQ_ITEMS: FaqItem[] = [
  {
    id: 'how-to-share-private-ev-charger',
    audience: 'HOST',
    question: 'How can I share my private EV charger?',
    shortAnswer:
      'Create a VoltShare India account (or use your existing customer account), complete one-time host onboarding, add your charger details, set weekly IST availability, and confirm incoming booking requests.',
    details:
      'You never need a separate host login—after onboarding, your dashboard unlocks host charger creation, schedule management, exception dates, and booking approvals while preserving your customer booking features.',
    limitations:
      'Hosts must provide accurate connector specs, electrical safety, and parking accessibility, and ensure electrical usage complies with local society or utility guidelines.',
    relatedLink: { label: 'Charger Host Guide', to: '/host-guide' },
  },
  {
    id: 'can-homeowners-list-ev-charger',
    audience: 'HOST',
    question: 'Can homeowners list an EV charger?',
    shortAnswer:
      'Yes. Homeowners, apartment bay owners with permission, and commercial property operators in India can list compatible 15A sockets, Type 2 AC wallboxes, CCS2 DC, or CHAdeMO chargers.',
    details:
      'Exact residential addresses and precise GPS coordinates are hidden from public search pages and unconfirmed visitors to protect homeowner privacy.',
    limitations:
      'Apartment or RWA residents should confirm housing society rules and sanctioned meter load policies before opening private parking bays to external visitors.',
    relatedLink: {
      label: 'Host Responsibilities & Safety',
      to: '/guides/ev-charger-host-responsibilities-and-safety',
    },
  },
  {
    id: 'how-hosts-receive-booking-requests',
    audience: 'HOST',
    question: 'How do charger hosts receive booking requests?',
    shortAnswer:
      'When a driver submits a booking request, VoltShare immediately creates an in-app notification and displays the request under Booking Requests in your Host Dashboard and Host Bookings page.',
    details:
      'You see the customer name, requested IST date and time window, estimated INR amount, and optional customer note, and can Confirm or Reject with an optional host note (such as parking gate instructions).',
    limitations:
      'Notifications are currently in-app inside VoltShare India (no SMS, WhatsApp, or email notifications are active yet), so hosts should check the Notification Bell regularly.',
    relatedLink: { label: 'Host Onboarding', to: '/host/onboarding' },
  },
  {
    id: 'can-host-decide-own-price',
    audience: 'HOST',
    question: 'Can I decide my own charger price?',
    shortAnswer:
      'Yes. Hosts choose either per-hour (₹/hr) or per-kWh (₹/kWh) pricing in Indian Rupees and set any valid positive unit rate.',
    details:
      'Existing bookings preserve the price snapshot agreed at request time, while future bookings reflect any updated rate you configure from Edit Charger.',
    limitations:
      'Utilization depends on local EV traffic, rate competitiveness, and open schedule hours; VoltShare makes no guarantee of bookings or earnings.',
    relatedLink: { label: 'Learn About Host Pricing', to: '/host-guide' },
  },
  {
    id: 'which-charger-types-can-be-listed',
    audience: 'HOST',
    question: 'Which charger types can be listed?',
    shortAnswer:
      'Hosts on VoltShare India can list four Indian connector standards: 15A Socket, Type 2 AC, CCS2 DC, and CHAdeMO.',
    details:
      'Each listing records the connector standard, power output in kW, pricing model, availability toggle, city/state/PIN code, street address (kept private until confirmation), and optional map coordinates.',
    limitations:
      'Only validated positive kW ratings and supported enum connector types can be saved.',
    relatedLink: {
      label: 'Connector Compatibility Guide',
      to: '/guides/ev-charging-connector-compatibility-guide',
    },
  },
  {
    id: 'how-to-manage-charger-availability',
    audience: 'HOST',
    question: 'How can I manage charger availability?',
    shortAnswer:
      'Use Manage Availability on any owned charger to enable or disable individual weekdays, add multiple non-overlapping 24-hour IST time slots per day, block specific dates, or set custom date hours.',
    details:
      'Date-specific exceptions override the weekly rule cleanly, and you can also toggle a charger’s overall Available status on or off at any time without deleting it.',
    limitations:
      'Chargers with active PENDING or CONFIRMED bookings cannot be deleted until those bookings are completed or resolved.',
    relatedLink: { label: 'Charger Host Guide', to: '/host-guide' },
  },
  {
    id: 'how-do-cancellations-work',
    audience: 'HOST',
    question: 'How do cancellations work?',
    shortAnswer:
      'Either the customer or the host can cancel a PENDING or CONFIRMED booking before completion, and VoltShare records who cancelled and sends an in-app notification to the other participant.',
    details:
      'Bookings that are already REJECTED, CANCELLED, or COMPLETED cannot be cancelled or re-confirmed—preventing conflicting status changes.',
    limitations:
      'Because VoltShare does not hold funds or charge platform fees, any direct payment adjustments for cancelled confirmed sessions are handled directly between customer and host.',
    relatedLink: { label: 'How VoltShare Works', to: '/how-it-works' },
  },
  {
    id: 'how-voltshare-handles-payments-host',
    audience: 'HOST',
    question: 'How does VoltShare handle payments?',
    shortAnswer:
      'Payment is handled directly between the customer and charger host. VoltShare India does not collect, hold, or process payments or deduct online payment commissions.',
    details:
      'Hosts verify direct INR settlement with the driver when confirming or completing a session based on the booking’s rate snapshot (and actual meter/session reading for per-kWh listings).',
    limitations:
      'VoltShare does not currently offer automated Razorpay payouts or online payment collection.',
    relatedLink: { label: 'About Payment Model', to: '/about' },
  },
];

export const ALL_FAQ_ITEMS: FaqItem[] = [
  ...CUSTOMER_FAQ_ITEMS,
  ...HOST_FAQ_ITEMS,
];

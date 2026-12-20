export const BRAND_ENTITY = {
  name: 'VoltShare India',
  shortName: 'VoltShare',
  website: 'https://voltshare.algorithyum.in/',
  category: 'EV Charging Marketplace',
  market: 'India',
  timezone: 'Asia/Kolkata (IST)',
  currency: 'INR (₹)',
  businessModel:
    'Two-sided marketplace connecting private EV charger hosts with EV users.',
  customerFunctionality:
    'Discover available chargers across India and request scheduled bookings.',
  hostFunctionality:
    'List and manage compatible private EV chargers with custom schedules and pricing.',
  paymentModel:
    'Payment is handled directly between the customer and charger host. VoltShare India does not collect or process payments.',
  privacyGuarantee:
    'Public pages show city, state, PIN code, and general locality or approximate area only. Exact street addresses and coordinates unlock only to the host and customer of a CONFIRMED booking.',
  connectors: [
    {
      code: 'SOCKET_15A',
      label: '15A Socket',
      typicalPower: 'Up to 3.3 kW (single-phase AC)',
      standard: 'IS 1293 domestic 3-pin 15A/16A socket',
      bestFor: 'Electric two-wheelers, three-wheelers, and portable EVSE cables',
    },
    {
      code: 'TYPE_2_AC',
      label: 'Type 2 AC',
      typicalPower: '3.3 kW – 22 kW (single or three-phase AC)',
      standard: 'IEC 62196-2 Type 2 AC',
      bestFor: 'Home wallboxes, apartments, and workplace electric car charging',
    },
    {
      code: 'CCS2_DC',
      label: 'CCS2 DC',
      typicalPower: '25 kW+ (DC fast charging)',
      standard: 'IEC 62196-3 Combined Charging System Type 2',
      bestFor: 'Fast top-ups for CCS2 passenger EVs and intercity routes',
    },
    {
      code: 'CHADEMO',
      label: 'CHAdeMO',
      typicalPower: 'DC fast charging (varies by unit)',
      standard: 'CHAdeMO DC protocol',
      bestFor: 'Legacy CHAdeMO-equipped electric vehicles',
    },
  ],
  officialRepoIssuesUrl: 'https://github.com/puspendeerrr/EV-CHARGE/issues',
} as const;

export type ConnectorType =
  | 'SOCKET_15A'
  | 'TYPE_2_AC'
  | 'CCS2_DC'
  | 'CHADEMO';

export type PricingType = 'PER_HOUR' | 'PER_KWH';

export type LocationPrecision = 'EXACT' | 'APPROXIMATE' | 'AREA_ONLY';

export interface Charger {
  id: string;
  hostProfileId: string;
  hostUserId?: string;
  hostName?: string;
  title: string;
  description: string;
  address?: string;
  locality?: string | null;
  city: string;
  state: string;
  pinCode: string;
  latitude?: number | null;
  longitude?: number | null;
  approximateLatitude?: number | null;
  approximateLongitude?: number | null;
  locationPrecision?: LocationPrecision;
  connectorType: ConnectorType;
  chargerPowerKw: number;
  pricingType: PricingType;
  price: number;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export function getChargerDisplayCoordinates(charger: Charger): {
  latitude: number;
  longitude: number;
  isApproximate: boolean;
} | null {
  if (
    charger.locationPrecision === 'EXACT' &&
    typeof charger.latitude === 'number' &&
    Number.isFinite(charger.latitude) &&
    typeof charger.longitude === 'number' &&
    Number.isFinite(charger.longitude)
  ) {
    return {
      latitude: charger.latitude,
      longitude: charger.longitude,
      isApproximate: false,
    };
  }

  if (
    typeof charger.approximateLatitude === 'number' &&
    Number.isFinite(charger.approximateLatitude) &&
    typeof charger.approximateLongitude === 'number' &&
    Number.isFinite(charger.approximateLongitude)
  ) {
    return {
      latitude: charger.approximateLatitude,
      longitude: charger.approximateLongitude,
      isApproximate: true,
    };
  }

  if (
    typeof charger.latitude === 'number' &&
    Number.isFinite(charger.latitude) &&
    typeof charger.longitude === 'number' &&
    Number.isFinite(charger.longitude)
  ) {
    return {
      latitude: charger.latitude,
      longitude: charger.longitude,
      isApproximate: charger.locationPrecision !== 'EXACT',
    };
  }

  return null;
}

export function formatChargerAreaLabel(charger: Charger): string {
  if (charger.address) {
    return `${charger.address}, ${charger.city}, ${charger.state} — ${charger.pinCode}`;
  }
  if (charger.locality) {
    return `${charger.locality}, ${charger.city}, ${charger.state} — ${charger.pinCode}`;
  }
  return `${charger.city}, ${charger.state} — ${charger.pinCode}`;
}

export interface CreateChargerPayload {
  title: string;
  description: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  latitude?: number | null;
  longitude?: number | null;
  connectorType: ConnectorType;
  chargerPowerKw: number;
  pricingType: PricingType;
  price: number;
  isAvailable: boolean;
}

export type UpdateChargerPayload = Partial<CreateChargerPayload>;

export type ChargerSortBy = 'newest' | 'price' | 'power';
export type SortOrder = 'asc' | 'desc';

export interface ChargerSearchParams {
  search?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  connectorType?: ConnectorType;
  pricingType?: PricingType;
  minPrice?: number;
  maxPrice?: number;
  minPower?: number;
  maxPower?: number;
  sortBy?: ChargerSortBy;
  sortOrder?: SortOrder;
  page?: number;
  limit?: number;
}

export interface ChargerPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PublicChargersResult {
  chargers: Charger[];
  pagination: ChargerPagination;
}

export const CONNECTOR_OPTIONS: { value: ConnectorType; label: string }[] = [
  { value: 'SOCKET_15A', label: '15A Socket (3.3 kW)' },
  { value: 'TYPE_2_AC', label: 'Type 2 AC' },
  { value: 'CCS2_DC', label: 'CCS2 DC' },
  { value: 'CHADEMO', label: 'CHAdeMO' },
];

export const PRICING_OPTIONS: { value: PricingType; label: string }[] = [
  { value: 'PER_HOUR', label: 'Per Hour (₹/hr)' },
  { value: 'PER_KWH', label: 'Per kWh (₹/kWh)' },
];

export function formatConnectorLabel(type: ConnectorType): string {
  const match = CONNECTOR_OPTIONS.find((item) => item.value === type);
  return match ? match.label : type;
}

export function formatChargerPrice(price: number, pricingType: PricingType): string {
  const unit = pricingType === 'PER_HOUR' ? 'hr' : 'kWh';
  return `₹${price.toFixed(2)}/${unit}`;
}

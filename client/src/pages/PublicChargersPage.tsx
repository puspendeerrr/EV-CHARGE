import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Crosshair,
  List,
  Map as MapIcon,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';
import { SeoHead } from '../components/seo/SeoHead';
import { Alert } from '../components/ui/Alert';
import { Button, buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Input } from '../components/ui/Input';
import { PageHeader } from '../components/ui/PageHeader';
import { Select } from '../components/ui/Select';
import { CardListSkeleton } from '../components/ui/Skeleton';
import { LOCAL_SEO_PAGES } from '../data/localSeoPages';
import { ChargerCard } from '../features/chargers/ChargerCard';
import { ChargerMapView } from '../features/chargers/ChargerMapView';
import { useDebounce } from '../hooks/useDebounce';
import { ApiClientError } from '../services/api';
import { fetchPublicChargers } from '../services/charger.service';
import { trackAnalyticsEvent } from '../utils/analytics';
import { buildBreadcrumbJsonLd, buildCanonicalUrl } from '../utils/seo';
import {
  CONNECTOR_OPTIONS,
  PRICING_OPTIONS,
  type Charger,
  type ChargerPagination,
  type ChargerSearchParams,
  type ChargerSortBy,
  type ConnectorType,
  type PricingType,
  type SortOrder,
} from '../types/charger';
import { INDIAN_PIN_REGEX } from '../utils/authValidation';

interface FilterState {
  search: string;
  city: string;
  state: string;
  pinCode: string;
  connectorType: ConnectorType | '';
  pricingType: PricingType | '';
  minPrice: string;
  maxPrice: string;
  minPower: string;
  maxPower: string;
  sortBy: ChargerSortBy;
  sortOrder: SortOrder;
}

const INITIAL_FILTERS: FilterState = {
  search: '',
  city: '',
  state: '',
  pinCode: '',
  connectorType: '',
  pricingType: '',
  minPrice: '',
  maxPrice: '',
  minPower: '',
  maxPower: '',
  sortBy: 'newest',
  sortOrder: 'desc',
};

const DEFAULT_PAGE_SIZE = 9;

export function PublicChargersPage() {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') ?? '';
  const initialCity = searchParams.get('city') ?? '';

  const [filters, setFilters] = useState<FilterState>(() => ({
    ...INITIAL_FILTERS,
    search: initialSearch,
    city: initialCity,
  }));
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [chargers, setChargers] = useState<Charger[]>([]);
  const [pagination, setPagination] = useState<ChargerPagination>({
    total: 0,
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [userCenter, setUserCenter] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [locationStatus, setLocationStatus] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  const debouncedSearch = useDebounce(filters.search, 300);
  const debouncedCity = useDebounce(filters.city, 300);
  const debouncedState = useDebounce(filters.state, 300);
  const debouncedPinCode = useDebounce(filters.pinCode, 300);
  const debouncedMinPrice = useDebounce(filters.minPrice, 300);
  const debouncedMaxPrice = useDebounce(filters.maxPrice, 300);
  const debouncedMinPower = useDebounce(filters.minPower, 300);
  const debouncedMaxPower = useDebounce(filters.maxPower, 300);

  const filterValidation = useMemo(() => {
    const errors: { pinCode?: string; price?: string; power?: string } = {};

    const trimmedPin = debouncedPinCode.trim();
    if (trimmedPin && !INDIAN_PIN_REGEX.test(trimmedPin)) {
      errors.pinCode = 'Enter a valid 6-digit Indian PIN code';
    }

    const minP = debouncedMinPrice.trim() ? Number(debouncedMinPrice) : undefined;
    const maxP = debouncedMaxPrice.trim() ? Number(debouncedMaxPrice) : undefined;
    if (minP !== undefined && (Number.isNaN(minP) || minP < 0)) {
      errors.price = 'Minimum price must be 0 or more';
    } else if (maxP !== undefined && (Number.isNaN(maxP) || maxP < 0)) {
      errors.price = 'Maximum price must be 0 or more';
    } else if (minP !== undefined && maxP !== undefined && minP > maxP) {
      errors.price = 'Min price cannot exceed max price';
    }

    const minKw = debouncedMinPower.trim()
      ? Number(debouncedMinPower)
      : undefined;
    const maxKw = debouncedMaxPower.trim()
      ? Number(debouncedMaxPower)
      : undefined;
    if (minKw !== undefined && (Number.isNaN(minKw) || minKw < 0)) {
      errors.power = 'Minimum power must be 0 or more';
    } else if (maxKw !== undefined && (Number.isNaN(maxKw) || maxKw < 0)) {
      errors.power = 'Maximum power must be 0 or more';
    } else if (minKw !== undefined && maxKw !== undefined && minKw > maxKw) {
      errors.power = 'Min power cannot exceed max power';
    }

    return errors;
  }, [
    debouncedPinCode,
    debouncedMinPrice,
    debouncedMaxPrice,
    debouncedMinPower,
    debouncedMaxPower,
  ]);

  const queryParams: ChargerSearchParams = useMemo(() => {
    const trimmedPin = debouncedPinCode.trim();
    return {
      search: debouncedSearch.trim() || undefined,
      city: debouncedCity.trim() || undefined,
      state: debouncedState.trim() || undefined,
      pinCode:
        trimmedPin && INDIAN_PIN_REGEX.test(trimmedPin)
          ? trimmedPin
          : undefined,
      connectorType: filters.connectorType || undefined,
      pricingType: filters.pricingType || undefined,
      minPrice:
        !filterValidation.price && debouncedMinPrice.trim()
          ? Number(debouncedMinPrice)
          : undefined,
      maxPrice:
        !filterValidation.price && debouncedMaxPrice.trim()
          ? Number(debouncedMaxPrice)
          : undefined,
      minPower:
        !filterValidation.power && debouncedMinPower.trim()
          ? Number(debouncedMinPower)
          : undefined,
      maxPower:
        !filterValidation.power && debouncedMaxPower.trim()
          ? Number(debouncedMaxPower)
          : undefined,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
      page,
      limit: DEFAULT_PAGE_SIZE,
    };
  }, [
    debouncedSearch,
    debouncedCity,
    debouncedState,
    debouncedPinCode,
    filters.connectorType,
    filters.pricingType,
    debouncedMinPrice,
    debouncedMaxPrice,
    debouncedMinPower,
    debouncedMaxPower,
    filters.sortBy,
    filters.sortOrder,
    filterValidation.price,
    filterValidation.power,
    page,
  ]);

  const loadChargers = useCallback(async (params: ChargerSearchParams) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchPublicChargers(params);
      setChargers(result.chargers);
      setPagination(result.pagination);
      if (
        params.search ||
        params.city ||
        params.state ||
        params.pinCode ||
        params.connectorType
      ) {
        trackAnalyticsEvent('search_chargers', {
          city: params.city ?? '',
          state: params.state ?? '',
          connector_type: params.connectorType ?? 'ALL',
          results_count: result.pagination.total,
        });
      }
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load available chargers.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (
      filterValidation.pinCode ||
      filterValidation.price ||
      filterValidation.power
    ) {
      return;
    }
    void loadChargers(queryParams);
  }, [
    queryParams,
    filterValidation.pinCode,
    filterValidation.price,
    filterValidation.power,
    loadChargers,
  ]);

  function updateFilter<K extends keyof FilterState>(
    key: K,
    value: FilterState[K]
  ) {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  }

  function handleSortByChange(nextSortBy: ChargerSortBy) {
    setFilters((prev) => ({
      ...prev,
      sortBy: nextSortBy,
      sortOrder: nextSortBy === 'newest' ? 'desc' : 'asc',
    }));
    setPage(1);
  }

  function handleClearFilters() {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  }

  function handleUseMyLocation() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationStatus('Browser geolocation is not supported on this device.');
      return;
    }

    setIsLocating(true);
    setLocationStatus(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserCenter({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setViewMode('map');
        setLocationStatus(
          'Map centered on your current session location. Use City, State, or PIN filters to narrow results.'
        );
        setIsLocating(false);
      },
      (geoError) => {
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setLocationStatus(
            'Location permission was denied. You can still search by city, state, or PIN code.'
          );
        } else {
          setLocationStatus(
            'Current location is unavailable. Please search by city, state, or PIN code.'
          );
        }
        setIsLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  }

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.city ||
      filters.state ||
      filters.pinCode ||
      filters.connectorType ||
      filters.pricingType ||
      filters.minPrice ||
      filters.maxPrice ||
      filters.minPower ||
      filters.maxPower ||
      filters.sortBy !== 'newest' ||
      filters.sortOrder !== 'desc'
  );

  const activeLocationLabel = filters.city.trim() || filters.state.trim();
  const seoTitle = activeLocationLabel
    ? `EV Chargers in ${activeLocationLabel} — Book Private EV Charging`
    : 'Find Private EV Chargers Across India';
  const seoDescription = activeLocationLabel
    ? `Search available private EV chargers in ${activeLocationLabel} by connector type, kW output, INR pricing, and verified IST availability slots.`
    : 'Browse available 15A Socket, Type 2 AC, CCS2 DC, and CHAdeMO chargers across India by city, state, PIN code, power rating, and INR price.';

  return (
    <PageContainer className="space-y-6">
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        canonicalPath="/chargers"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: seoTitle,
            description: seoDescription,
            url: buildCanonicalUrl('/chargers'),
            inLanguage: 'en-IN',
          },
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Find EV Chargers', path: '/chargers' },
          ]),
        ]}
      />
      <div className="space-y-4">
        <PageHeader
          title="Find EV Chargers"
          subtitle="Search available private chargers by city, state, PIN code, connector type, power, and INR rate."
          actions={
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleUseMyLocation}
                isLoading={isLocating}
              >
                <Crosshair className="h-4 w-4" aria-hidden="true" />
                Use My Location
              </Button>

              <div
                className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 shadow-2xs"
                role="group"
                aria-label="Results view mode"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    viewMode === 'list'
                      ? 'bg-emerald-700 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <List className="h-3.5 w-3.5" aria-hidden="true" />
                  List View
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('map')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    viewMode === 'map'
                      ? 'bg-emerald-700 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  Map View
                </button>
              </div>
            </>
          }
        />

        <Card padding="sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search chargers"
                placeholder="Search by charger title, address, city, or PIN code..."
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                className="block w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="md"
                className="lg:hidden"
                onClick={() => setShowMobileFilters((prev) => !prev)}
                aria-expanded={showMobileFilters}
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                {showMobileFilters ? 'Hide Filters' : 'Filters'}
              </Button>

              {hasActiveFilters ? (
                <Button
                  variant="ghost"
                  size="md"
                  onClick={handleClearFilters}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  Clear all filters
                </Button>
              ) : null}
            </div>
          </div>
        </Card>

        {locationStatus ? <Alert variant="info">{locationStatus}</Alert> : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside
          className={`${showMobileFilters ? 'block' : 'hidden'} lg:block`}
          aria-label="Charger filters"
        >
          <Card className="space-y-4 p-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-semibold text-slate-900">Filters</h2>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="text-xs font-medium text-emerald-700 hover:underline"
                >
                  Reset
                </button>
              ) : null}
            </div>

            <Input
              label="City"
              name="city"
              type="text"
              placeholder="e.g. Bengaluru"
              value={filters.city}
              onChange={(e) => updateFilter('city', e.target.value)}
            />

            <Input
              label="State"
              name="state"
              type="text"
              placeholder="e.g. Karnataka"
              value={filters.state}
              onChange={(e) => updateFilter('state', e.target.value)}
            />

            <Input
              label="PIN code"
              name="pinCode"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="e.g. 560038"
              value={filters.pinCode}
              onChange={(e) => updateFilter('pinCode', e.target.value)}
              error={filterValidation.pinCode}
            />

            <Select
              id="filter-connectorType"
              label="Connector type"
              value={filters.connectorType}
              onChange={(e) =>
                updateFilter(
                  'connectorType',
                  e.target.value as ConnectorType | ''
                )
              }
            >
              <option value="">All connectors</option>
              {CONNECTOR_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>

            <Select
              id="filter-pricingType"
              label="Pricing unit"
              value={filters.pricingType}
              onChange={(e) =>
                updateFilter('pricingType', e.target.value as PricingType | '')
              }
            >
              <option value="">All pricing types</option>
              {PRICING_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>

            <div className="space-y-1.5">
              <p className="text-sm font-medium text-slate-800">Price (₹)</p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="0"
                  aria-label="Minimum price"
                  placeholder="Min"
                  value={filters.minPrice}
                  onChange={(e) => updateFilter('minPrice', e.target.value)}
                  className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                />
                <input
                  type="number"
                  min="0"
                  aria-label="Maximum price"
                  placeholder="Max"
                  value={filters.maxPrice}
                  onChange={(e) => updateFilter('maxPrice', e.target.value)}
                  className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                />
              </div>
              {filterValidation.price ? (
                <p className="text-xs text-red-600" role="alert">
                  {filterValidation.price}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <p className="text-sm font-medium text-slate-800">Power (kW)</p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  aria-label="Minimum power"
                  placeholder="Min kW"
                  value={filters.minPower}
                  onChange={(e) => updateFilter('minPower', e.target.value)}
                  className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                />
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  aria-label="Maximum power"
                  placeholder="Max kW"
                  value={filters.maxPower}
                  onChange={(e) => updateFilter('maxPower', e.target.value)}
                  className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                />
              </div>
              {filterValidation.power ? (
                <p className="text-xs text-red-600" role="alert">
                  {filterValidation.power}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="space-y-1.5">
                <label
                  htmlFor="filter-sortBy"
                  className="block text-sm font-medium text-slate-800"
                >
                  Sort by
                </label>
                <select
                  id="filter-sortBy"
                  value={filters.sortBy}
                  onChange={(e) =>
                    handleSortByChange(e.target.value as ChargerSortBy)
                  }
                  className="block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                >
                  <option value="newest">Newest</option>
                  <option value="price">Price</option>
                  <option value="power">Power</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="filter-sortOrder"
                  className="block text-sm font-medium text-slate-800"
                >
                  Order
                </label>
                <select
                  id="filter-sortOrder"
                  value={filters.sortOrder}
                  onChange={(e) =>
                    updateFilter('sortOrder', e.target.value as SortOrder)
                  }
                  className="block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>
              </div>
            </div>
          </Card>
        </aside>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
            <p>
              {isLoading
                ? 'Searching chargers...'
                : `${pagination.total} available charger${
                    pagination.total === 1 ? '' : 's'
                  } found`}
            </p>
            {pagination.totalPages > 0 ? (
              <p className="text-xs text-slate-500">
                Page {pagination.page} of {pagination.totalPages}
              </p>
            ) : null}
          </div>

          {isLoading ? (
            <div className="space-y-3">
              <p className="sr-only">Loading chargers...</p>
              <CardListSkeleton count={6} columns={3} />
            </div>
          ) : error ? (
            <Alert variant="error" title="Could not load chargers">
              <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                <span>{error}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void loadChargers(queryParams)}
                >
                  Try again
                </Button>
              </div>
            </Alert>
          ) : chargers.length === 0 ? (
            <EmptyState
              icon={<Search className="h-5 w-5" aria-hidden="true" />}
              title="No matching chargers found"
              description={
                hasActiveFilters
                  ? 'Try adjusting or clearing your search filters.'
                  : 'New private chargers added by hosts will appear here as soon as they are marked available.'
              }
              action={
                hasActiveFilters ? (
                  <Button variant="outline" size="sm" onClick={handleClearFilters}>
                    Clear all filters
                  </Button>
                ) : (
                  <Link
                    to="/host/onboarding"
                    className="text-xs font-medium text-emerald-700 hover:underline"
                  >
                    Become a Host
                  </Link>
                )
              }
            />
          ) : viewMode === 'map' ? (
            <ChargerMapView chargers={chargers} userCenter={userCenter} />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {chargers.map((charger) => (
                  <ChargerCard key={charger.id} charger={charger} />
                ))}
              </div>

              {pagination.totalPages > 1 ? (
                <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <span className="text-sm text-slate-600">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(pagination.totalPages, p + 1))
                    }
                  >
                    Next
                  </Button>
                </div>
              ) : null}
            </>
          )}
        </section>
      </div>

      {/* Regional Discovery Links */}
      <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-5">
        <span className="text-xs font-medium text-slate-500">
          Browse by region:
        </span>
        {LOCAL_SEO_PAGES.map((region) => (
          <Link
            key={region.slug}
            to={`/ev-charging/${region.slug}`}
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            {region.locationName}
          </Link>
        ))}
      </div>
    </PageContainer>
  );
}

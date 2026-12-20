import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CalendarOff,
  Clock,
  MapPin,
  PlugZap,
  User as UserIcon,
} from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { SeoHead } from '../components/seo/SeoHead';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useAuth } from '../context/AuthContext';
import { BookingForm } from '../features/bookings/BookingForm';
import { ChargerMapView } from '../features/chargers/ChargerMapView';
import { ChargerReviewsSection } from '../features/reviews/ChargerReviewsSection';
import { CardListSkeleton } from '../components/ui/Skeleton';
import { StarRating } from '../components/ui/StarRating';
import { ApiClientError } from '../services/api';
import { fetchChargerAvailability } from '../services/availability.service';
import { fetchPublicChargerById } from '../services/charger.service';
import { fetchPublicChargerReviews } from '../services/review.service';
import { trackAnalyticsEvent } from '../utils/analytics';
import { buildBreadcrumbJsonLd } from '../utils/seo';
import {
  DAY_LABELS,
  type ChargerAvailabilityData,
} from '../types/availability';
import type { ChargerReviewsData } from '../types/review';
import {
  formatChargerAreaLabel,
  formatChargerPrice,
  formatConnectorLabel,
  getChargerDisplayCoordinates,
  type Charger,
} from '../types/charger';

export function ChargerDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated, user, authorizedRequest } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [charger, setCharger] = useState<Charger | null>(null);
  const [availability, setAvailability] =
    useState<ChargerAvailabilityData | null>(null);
  const [reviewsData, setReviewsData] = useState<ChargerReviewsData | null>(
    null
  );
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError('Invalid charger link.');
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);
    setError(null);

    const chargerPromise = isAuthenticated
      ? authorizedRequest<{ success: true; data: { charger: Charger } }>(
          `/chargers/${id}`,
          { method: 'GET' }
        ).then((res) => res.data.charger)
      : fetchPublicChargerById(id);

    Promise.all([
      chargerPromise,
      fetchChargerAvailability(id).catch(() => null),
      fetchPublicChargerReviews(id).catch(() => null),
    ])
      .then(([chargerData, availabilityData, fetchedReviews]) => {
        if (active) {
          setCharger(chargerData);
          setAvailability(availabilityData);
          setReviewsData(fetchedReviews);
          trackAnalyticsEvent('view_charger', {
            connector_type: chargerData.connectorType,
            power_kw: chargerData.chargerPowerKw,
            city: chargerData.city,
            state: chargerData.state,
          });
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : 'Unable to load charger details.'
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id, isAuthenticated, authorizedRequest]);

  const hasValidAvailability = Boolean(
    availability &&
      Array.isArray(availability.weeklySchedule) &&
      Array.isArray(availability.exceptions)
  );
  const blockedDates = hasValidAvailability
    ? availability!.exceptions.filter((ex) => !ex.isAvailable)
    : [];
  const customDateSchedules = hasValidAvailability
    ? availability!.exceptions.filter((ex) => ex.isAvailable)
    : [];
  const hasAnyConfiguredWeeklyDay = hasValidAvailability
    ? availability!.weeklySchedule.some((day) => day.isEnabled)
    : false;

  const hasValidReviews = Boolean(
    reviewsData &&
      reviewsData.summary &&
      Array.isArray(reviewsData.reviews)
  );

  const isOwnCharger = Boolean(
    user && charger?.hostUserId && user.id === charger.hostUserId
  );

  const hasMapsKey = Boolean(
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim()
  );
  const displayCoords = charger
    ? getChargerDisplayCoordinates(charger)
    : null;
  const hasCoordinates = Boolean(displayCoords);

  useEffect(() => {
    if (!isLoading && location.hash === '#reviews') {
      const target = document.getElementById('reviews');
      if (target && typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [isLoading, location.hash]);

  function handleBookNowClick() {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }
    setShowBookingForm((prev) => !prev);
  }

  const publicAreaText = charger
    ? `${charger.locality ? `${charger.locality}, ` : ''}${charger.city}, ${charger.state}`
    : '';

  return (
    <PageContainer className="space-y-6">
      {charger ? (
        <SeoHead
          title={`${charger.title} — EV Charger in ${publicAreaText}`}
          description={`Book ${charger.title} (${formatConnectorLabel(charger.connectorType)}, ${charger.chargerPowerKw} kW) in ${publicAreaText} — ${charger.pinCode} at ${formatChargerPrice(charger.price, charger.pricingType)} on VoltShare India.`}
          canonicalPath={`/chargers/${charger.id}`}
          jsonLd={[
            buildBreadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Chargers', path: '/chargers' },
              { name: charger.title, path: `/chargers/${charger.id}` },
            ]),
          ]}
        />
      ) : null}
      <div>
        <Link
          to="/chargers"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Chargers
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <p className="sr-only">Loading charger details...</p>
          <CardListSkeleton count={2} columns={1} />
        </div>
      ) : error || !charger ? (
        <Alert variant="error">{error || 'Charger not found.'}</Alert>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                    {charger.title}
                  </h1>
                  <p className="flex items-center gap-1.5 text-sm text-slate-600">
                    <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <span>{formatChargerAreaLabel(charger)}</span>
                  </p>
                  {!charger.address ? (
                    <p className="text-xs text-slate-500">
                      Exact street address and navigation pin are revealed after a
                      host confirms your booking.
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-col items-start gap-2 sm:items-end">
                  <Badge variant={charger.isAvailable ? 'success' : 'error'}>
                    {charger.isAvailable ? 'Available' : 'Currently Unavailable'}
                  </Badge>
                  {hasValidReviews && reviewsData ? (
                    <div className="flex items-center gap-1.5 text-xs text-slate-600">
                      <StarRating
                        value={reviewsData.summary.averageRating}
                        size="sm"
                      />
                      <span className="font-semibold text-slate-900">
                        {reviewsData.summary.totalReviews > 0
                          ? reviewsData.summary.averageRating.toFixed(1)
                          : '0.0'}
                      </span>
                      <span>
                        ({reviewsData.summary.totalReviews} review
                        {reviewsData.summary.totalReviews === 1 ? '' : 's'})
                      </span>
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-sm font-semibold text-slate-900">
                  Description
                </h2>
                <p className="text-sm leading-relaxed text-slate-700">
                  {charger.description}
                </p>
              </div>

              <dl className="grid gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
                <div className="rounded-lg bg-slate-50 p-3.5">
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Connector Type
                  </dt>
                  <dd className="mt-1 flex items-center gap-1.5 font-semibold text-slate-900">
                    <PlugZap className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    {formatConnectorLabel(charger.connectorType)}
                  </dd>
                </div>
                <div className="rounded-lg bg-slate-50 p-3.5">
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Power Output
                  </dt>
                  <dd className="mt-1 font-semibold text-slate-900">
                    {charger.chargerPowerKw} kW
                  </dd>
                </div>
                {charger.hostName ? (
                  <div className="rounded-lg bg-slate-50 p-3.5">
                    <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Host
                    </dt>
                    <dd className="mt-1 flex items-center gap-1.5 font-medium text-slate-900">
                      <UserIcon className="h-4 w-4 text-slate-400" aria-hidden="true" />
                      {charger.hostName}
                    </dd>
                  </div>
                ) : null}
                {displayCoords ? (
                  <div className="rounded-lg bg-slate-50 p-3.5">
                    <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      {displayCoords.isApproximate
                        ? 'Map Area'
                        : 'Coordinates'}
                    </dt>
                    <dd className="mt-1 font-mono text-xs text-slate-900">
                      {displayCoords.isApproximate
                        ? `Approximate area (~2 km radius): ${displayCoords.latitude.toFixed(2)}, ${displayCoords.longitude.toFixed(2)}`
                        : `${displayCoords.latitude}, ${displayCoords.longitude}`}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </Card>

            {hasMapsKey && hasCoordinates ? (
              <Card className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-slate-900">
                    Location Map
                  </h2>
                  <span className="text-xs text-slate-500">
                    {charger.city}, {charger.state}
                  </span>
                </div>
                <ChargerMapView chargers={[charger]} />
              </Card>
            ) : null}

            {hasValidAvailability && availability ? (
              <Card className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <Clock
                      className="h-4 w-4 text-emerald-700"
                      aria-hidden="true"
                    />
                    <h2 className="text-base font-semibold text-slate-900">
                      Availability Schedule
                    </h2>
                  </div>
                  <Badge variant="neutral">
                    {availability.timezone} (24-hr)
                  </Badge>
                </div>

                {!hasAnyConfiguredWeeklyDay &&
                blockedDates.length === 0 &&
                customDateSchedules.length === 0 ? (
                  <p className="text-sm text-slate-600">
                    The host has not published a detailed weekly schedule yet.
                  </p>
                ) : (
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Weekly Hours
                      </h3>
                      <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                        {availability.weeklySchedule.map((day) => (
                          <div
                            key={day.dayOfWeek}
                            className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm"
                          >
                            <span className="font-medium text-slate-800">
                              {DAY_LABELS[day.dayOfWeek]}
                            </span>
                            {day.isEnabled && day.slots.length > 0 ? (
                              <span className="text-slate-700">
                                {day.slots
                                  .map((s) => `${s.startTime}–${s.endTime}`)
                                  .join(', ')}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-500">
                                Unavailable
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {blockedDates.length > 0 ? (
                      <div className="space-y-2">
                        <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                          <CalendarOff
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          Dates Marked Unavailable
                        </h3>
                        <ul className="space-y-1.5 text-sm">
                          {blockedDates.map((ex) => (
                            <li
                              key={ex.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-red-900"
                            >
                              <span className="font-medium">{ex.date}</span>
                              <span className="text-xs">
                                {ex.reason || 'Unavailable'}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {customDateSchedules.length > 0 ? (
                      <div className="space-y-2">
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Custom Date Schedules
                        </h3>
                        <ul className="space-y-1.5 text-sm">
                          {customDateSchedules.map((ex) => (
                            <li
                              key={ex.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-emerald-950"
                            >
                              <div>
                                <span className="font-medium">{ex.date}</span>
                                {ex.reason ? (
                                  <span className="ml-2 text-xs text-emerald-800">
                                    ({ex.reason})
                                  </span>
                                ) : null}
                              </div>
                              <span className="text-xs font-medium">
                                {ex.slots
                                  .map((s) => `${s.startTime}–${s.endTime}`)
                                  .join(', ')}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                )}
              </Card>
            ) : null}

            {hasValidReviews && reviewsData ? (
              <ChargerReviewsSection reviewsData={reviewsData} />
            ) : null}
          </div>

          <div className="space-y-4">
            <Card className="h-fit space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Charging Rate
                </p>
                <p className="text-2xl font-semibold text-slate-900">
                  {formatChargerPrice(charger.price, charger.pricingType)}
                </p>
              </div>

              {!charger.isAvailable ? (
                <Alert variant="warning">
                  This charger is currently marked unavailable by the host.
                </Alert>
              ) : isOwnCharger ? (
                <Alert variant="info">
                  You own this charger listing. Hosts cannot book their own
                  chargers.
                </Alert>
              ) : (
                <Button
                  type="button"
                  size="lg"
                  className="w-full"
                  onClick={handleBookNowClick}
                >
                  {showBookingForm ? 'Hide Booking Form' : 'Book Now'}
                </Button>
              )}

              <p className="text-xs text-slate-500">
                Payment is handled directly between the customer and charger
                host. VoltShare India does not collect or process payments.
              </p>
            </Card>

            {showBookingForm && charger.isAvailable && !isOwnCharger ? (
              <BookingForm
                charger={charger}
                onCancel={() => setShowBookingForm(false)}
              />
            ) : null}
          </div>
        </div>
      )}
    </PageContainer>
  );
}

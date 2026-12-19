import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  CalendarClock,
  IndianRupee,
  Inbox,
  Pencil,
  PlugZap,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Button, buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';
import { CardListSkeleton } from '../components/ui/Skeleton';
import { StarRating } from '../components/ui/StarRating';
import { StatCard } from '../components/ui/StatCard';
import { showToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { ApiClientError } from '../services/api';
import {
  completeBookingRequest,
  confirmBookingRequest,
  rejectBookingRequest,
} from '../services/booking.service';
import { deleteChargerListing } from '../services/charger.service';
import { fetchHostDashboard } from '../services/dashboard.service';
import type { Booking } from '../types/booking';
import {
  formatChargerPrice,
  formatConnectorLabel,
  type Charger,
} from '../types/charger';
import type { HostDashboardResponse } from '../types/dashboard';
import {
  formatBookingStatusLabel,
  getBookingStatusBadgeVariant,
} from '../utils/bookingValidation';

export function HostDashboardPage() {
  const { user, authorizedRequest } = useAuth();
  const [dashboard, setDashboard] = useState<
    HostDashboardResponse['data'] | null
  >(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Charger | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [bookingAction, setBookingAction] = useState<{
    booking: Booking;
    type: 'confirm' | 'reject' | 'complete';
  } | null>(null);
  const [isUpdatingBooking, setIsUpdatingBooking] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user && !user.isHostOnboarded) {
      setNeedsOnboarding(true);
      setIsLoading(false);
      return;
    }

    let active = true;

    fetchHostDashboard(authorizedRequest)
      .then((data) => {
        if (active) {
          setDashboard(data);
        }
      })
      .catch((err) => {
        if (!active) return;
        if (
          err instanceof ApiClientError &&
          err.code === 'HOST_ONBOARDING_REQUIRED'
        ) {
          setNeedsOnboarding(true);
        } else {
          setError(
            err instanceof ApiClientError
              ? err.message
              : 'Failed to load host dashboard.'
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
  }, [user, authorizedRequest]);

  if (needsOnboarding || (user && !user.isHostOnboarded)) {
    return <Navigate to="/host/onboarding" replace />;
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || !dashboard) return;
    setIsDeleting(true);
    setError(null);
    try {
      await deleteChargerListing(authorizedRequest, deleteTarget.id);
      const remaining = dashboard.chargers.filter(
        (item) => item.id !== deleteTarget.id
      );
      setDashboard({
        ...dashboard,
        chargers: remaining,
        stats: {
          ...dashboard.stats,
          totalChargers: remaining.length,
        },
      });
      setDeleteTarget(null);
      showToast('Charger listing deleted.');
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to delete charger.'
      );
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleConfirmBookingAction() {
    if (!bookingAction || !dashboard) return;
    setIsUpdatingBooking(true);
    setError(null);
    try {
      let updated: Booking;
      if (bookingAction.type === 'confirm') {
        updated = await confirmBookingRequest(
          authorizedRequest,
          bookingAction.booking.id
        );
      } else if (bookingAction.type === 'reject') {
        updated = await rejectBookingRequest(
          authorizedRequest,
          bookingAction.booking.id
        );
      } else {
        updated = await completeBookingRequest(
          authorizedRequest,
          bookingAction.booking.id
        );
      }

      const nextBookings = dashboard.bookingRequests.map((item) =>
        item.id === updated.id ? updated : item
      );
      setDashboard({
        ...dashboard,
        bookingRequests: nextBookings,
        stats: {
          ...dashboard.stats,
          pendingBookingRequests: nextBookings.filter(
            (b) => b.status === 'PENDING'
          ).length,
        },
      });
      setBookingAction(null);
      showToast('Booking status updated.');
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to update booking status.'
      );
    } finally {
      setIsUpdatingBooking(false);
    }
  }

  const bookingRequests = dashboard?.bookingRequests ?? [];
  const pendingBookings = bookingRequests.filter((b) => b.status === 'PENDING');
  const confirmedBookings = bookingRequests.filter(
    (b) => b.status === 'CONFIRMED'
  );
  const historyBookings = bookingRequests.filter(
    (b) => b.status !== 'PENDING' && b.status !== 'CONFIRMED'
  );

  return (
    <PageContainer className="space-y-6">
      <PageHeader
        backTo="/dashboard"
        backLabel="Back to Customer Dashboard"
        title={`Welcome, ${dashboard?.hostProfile.fullName ?? user?.name}`}
        subtitle="Manage your host profile, charger listings, and booking requests."
        actions={
          <>
            <Link
              to="/host/bookings"
              className={buttonVariants({ variant: 'outline', size: 'md' })}
            >
              Manage Bookings
            </Link>
            <Link
              to="/host/chargers/new"
              className={buttonVariants({ variant: 'primary', size: 'md' })}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Charger
            </Link>
          </>
        }
      />

      {error ? <Alert variant="error">{error}</Alert> : null}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Confirm Charger Deletion"
        description={
          deleteTarget ? (
            <>
              Are you sure you want to delete{' '}
              <strong>{deleteTarget.title}</strong>? This action cannot be
              undone.
            </>
          ) : null
        }
        confirmLabel="Confirm Delete"
        cancelLabel="Cancel"
        confirmVariant="danger"
        isLoading={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        isOpen={Boolean(bookingAction)}
        title="Confirm Booking Update"
        description={
          bookingAction ? (
            <>
              Are you sure you want to{' '}
              <strong>{bookingAction.type}</strong> booking{' '}
              <strong>{bookingAction.booking.bookingNumber}</strong>?
            </>
          ) : null
        }
        confirmLabel={bookingAction ? `Confirm ${bookingAction.type}` : 'Confirm'}
        cancelLabel="Cancel"
        confirmVariant={
          bookingAction?.type === 'reject' ? 'danger' : 'primary'
        }
        isLoading={isUpdatingBooking}
        onConfirm={() => void handleConfirmBookingAction()}
        onCancel={() => setBookingAction(null)}
      />

      {isLoading ? (
        <div className="space-y-4">
          <p className="sr-only">Loading host dashboard...</p>
          <CardListSkeleton count={2} columns={2} />
        </div>
      ) : dashboard ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Listed Chargers"
              value={dashboard.stats.totalChargers}
              helper="Active & paused listings"
              icon={<PlugZap className="h-4 w-4" aria-hidden="true" />}
            />
            <StatCard
              label="Pending Requests"
              value={dashboard.stats.pendingBookingRequests}
              helper="Awaiting your confirmation"
              icon={<Inbox className="h-4 w-4" aria-hidden="true" />}
            />
            <StatCard
              label="Host Rating"
              value={
                (dashboard.ratingSummary?.totalReviews ?? 0) > 0
                  ? `${dashboard.ratingSummary!.averageRating.toFixed(1)} / 5`
                  : 'No ratings'
              }
              helper={`${dashboard.ratingSummary?.totalReviews ?? 0} verified review(s)`}
              icon={<Star className="h-4 w-4 text-amber-500" aria-hidden="true" />}
            />
            <StatCard
              label="Recorded Earnings"
              value={`₹${dashboard.stats.totalEarningsInr.toFixed(2)}`}
              helper="Direct host-customer settlement"
              icon={<IndianRupee className="h-4 w-4" aria-hidden="true" />}
            />
          </div>
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Host Profile Information
                </h2>
                <p className="text-xs text-slate-500">
                  Registered charger host location and contact details
                </p>
              </div>
              <Badge variant="success">Host Onboarded</Badge>
            </div>

            <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="font-medium text-slate-500">Full Name</dt>
                <dd className="mt-1 text-slate-900">
                  {dashboard.hostProfile.fullName}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-500">Mobile Number</dt>
                <dd className="mt-1 text-slate-900">
                  {dashboard.hostProfile.phone}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-500">Address</dt>
                <dd className="mt-1 text-slate-900">
                  {dashboard.hostProfile.addressLine}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-500">City & State</dt>
                <dd className="mt-1 text-slate-900">
                  {dashboard.hostProfile.city}, {dashboard.hostProfile.state}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-500">PIN Code</dt>
                <dd className="mt-1 text-slate-900">
                  {dashboard.hostProfile.pinCode}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-500">Host Terms</dt>
                <dd className="mt-1 text-slate-900">
                  Accepted on{' '}
                  {new Date(
                    dashboard.hostProfile.termsAcceptedAt
                  ).toLocaleDateString('en-IN')}
                </dd>
              </div>
            </dl>
          </Card>

          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <PlugZap
                  className="h-4 w-4 text-slate-500"
                  aria-hidden="true"
                />
                <h2 className="text-base font-semibold text-slate-900">
                  My Chargers
                </h2>
              </div>
              <Badge variant="neutral">
                {dashboard.stats.totalChargers} listed
              </Badge>
            </div>

            {dashboard.chargers.length === 0 ? (
              <EmptyState
                icon={<PlugZap className="h-5 w-5" aria-hidden="true" />}
                title="No chargers listed yet"
                description="Add your 15A, Type 2 AC, CCS2 DC, or CHAdeMO charger to make it discoverable to EV drivers."
                action={
                  <Link
                    to="/host/chargers/new"
                    className={buttonVariants({
                      variant: 'primary',
                      size: 'sm',
                    })}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add Your First Charger
                  </Link>
                }
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {dashboard.chargers.map((charger) => (
                  <div
                    key={charger.id}
                    className="flex flex-col justify-between gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/chargers/${charger.id}`}
                          className="text-sm font-semibold text-slate-900 hover:text-emerald-700"
                        >
                          {charger.title}
                        </Link>
                        <Badge
                          variant={charger.isAvailable ? 'success' : 'neutral'}
                        >
                          {charger.isAvailable ? 'Available' : 'Unavailable'}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-600">
                        {charger.city}, {charger.state} ({charger.pinCode}) •{' '}
                        {formatConnectorLabel(charger.connectorType)} •{' '}
                        {charger.chargerPowerKw} kW •{' '}
                        {formatChargerPrice(charger.price, charger.pricingType)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/host/chargers/${charger.id}/availability`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 hover:bg-slate-50"
                      >
                        <CalendarClock
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        Availability
                      </Link>
                      <Link
                        to={`/host/chargers/${charger.id}/edit`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 hover:bg-slate-50"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-red-200 text-red-700 hover:bg-red-50"
                        onClick={() => setDeleteTarget(charger)}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Inbox
                    className="h-4 w-4 text-slate-500"
                    aria-hidden="true"
                  />
                  <h2 className="text-base font-semibold text-slate-900">
                    Booking Requests
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      dashboard.stats.pendingBookingRequests > 0
                        ? 'warning'
                        : 'neutral'
                    }
                  >
                    {dashboard.stats.pendingBookingRequests} pending
                  </Badge>
                  <Link
                    to="/host/bookings"
                    className="text-xs font-medium text-emerald-700 hover:underline"
                  >
                    View all
                  </Link>
                </div>
              </div>

              {bookingRequests.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-5 text-center">
                  <p className="text-sm font-medium text-slate-800">
                    No booking requests yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Incoming driver charging requests will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingBookings.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Pending Requests ({pendingBookings.length})
                      </p>
                      <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                        {pendingBookings.slice(0, 3).map((booking) => (
                          <div key={booking.id} className="space-y-2 p-3 text-sm">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <Link
                                to={`/bookings/${booking.id}`}
                                className="font-semibold text-slate-900 hover:text-emerald-700"
                              >
                                {booking.bookingNumber} — {booking.chargerTitle}
                              </Link>
                              <Badge variant="warning">Pending</Badge>
                            </div>
                            <p className="text-xs text-slate-600">
                              {booking.bookingDate} • {booking.startTime}–
                              {booking.endTime} • ₹
                              {booking.totalAmount.toFixed(2)}
                              {booking.customer
                                ? ` • ${booking.customer.name}`
                                : ''}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              <Button
                                size="sm"
                                onClick={() =>
                                  setBookingAction({ booking, type: 'confirm' })
                                }
                              >
                                Confirm
                              </Button>
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() =>
                                  setBookingAction({ booking, type: 'reject' })
                                }
                              >
                                Reject
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {confirmedBookings.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Upcoming Confirmed ({confirmedBookings.length})
                      </p>
                      <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                        {confirmedBookings.slice(0, 3).map((booking) => (
                          <div key={booking.id} className="space-y-2 p-3 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <Link
                                to={`/bookings/${booking.id}`}
                                className="font-semibold text-slate-900 hover:text-emerald-700"
                              >
                                {booking.bookingNumber} — {booking.chargerTitle}
                              </Link>
                              <Badge variant="success">Confirmed</Badge>
                            </div>
                            <p className="text-slate-600">
                              {booking.bookingDate} • {booking.startTime}–
                              {booking.endTime} • ₹
                              {booking.totalAmount.toFixed(2)}
                            </p>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                setBookingAction({ booking, type: 'complete' })
                              }
                            >
                              Mark Completed
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {historyBookings.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Booking History ({historyBookings.length})
                      </p>
                      <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                        {historyBookings.slice(0, 2).map((booking) => (
                          <div
                            key={booking.id}
                            className="flex flex-wrap items-center justify-between gap-2 p-3 text-xs"
                          >
                            <Link
                              to={`/bookings/${booking.id}`}
                              className="font-medium text-slate-900 hover:text-emerald-700"
                            >
                              {booking.bookingNumber} ({booking.bookingDate})
                            </Link>
                            <Badge
                              variant={getBookingStatusBadgeVariant(
                                booking.status
                              )}
                            >
                              {formatBookingStatusLabel(booking.status)}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </Card>

            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <IndianRupee
                    className="h-4 w-4 text-slate-500"
                    aria-hidden="true"
                  />
                  <h2 className="text-base font-semibold text-slate-900">
                    Earnings
                  </h2>
                </div>
                <Badge variant="neutral">
                  ₹{dashboard.stats.totalEarningsInr.toFixed(2)}
                </Badge>
              </div>
              <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-5 text-center">
                <p className="text-sm font-medium text-slate-800">
                  No earnings recorded yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Payment is handled directly between the customer and charger
                  host. VoltShare India does not collect or process payments.
                </p>
              </div>
            </Card>
          </div>

          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Star
                  className="h-4 w-4 text-amber-500"
                  aria-hidden="true"
                />
                <h2 className="text-base font-semibold text-slate-900">
                  Host Ratings & Recent Reviews
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <StarRating
                  value={dashboard.ratingSummary?.averageRating ?? 0}
                  size="sm"
                />
                <span className="text-sm font-semibold text-slate-900">
                  {(dashboard.ratingSummary?.totalReviews ?? 0) > 0
                    ? dashboard.ratingSummary!.averageRating.toFixed(1)
                    : '0.0'}
                </span>
                <span className="text-xs text-slate-500">
                  ({dashboard.ratingSummary?.totalReviews ?? 0} review
                  {(dashboard.ratingSummary?.totalReviews ?? 0) === 1
                    ? ''
                    : 's'}
                  )
                </span>
              </div>
            </div>

            {!dashboard.recentReviews || dashboard.recentReviews.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-5 text-center">
                <p className="text-sm font-medium text-slate-800">
                  No reviews yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Ratings and feedback from customers who complete charging
                  sessions will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {dashboard.recentReviews.map((review) => (
                  <div
                    key={review.id}
                    className="space-y-1.5 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900">
                          {review.reviewerName}
                        </span>
                        <StarRating value={review.rating} size="sm" />
                        <span className="text-xs text-slate-500">
                          • {review.chargerTitle}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500">
                        {new Date(review.createdAt).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                    {review.comment ? (
                      <p className="text-sm text-slate-700">{review.comment}</p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      ) : null}
    </PageContainer>
  );
}

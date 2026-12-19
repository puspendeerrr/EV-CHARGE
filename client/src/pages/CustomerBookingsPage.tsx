import { useCallback, useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Button, buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';
import { CardListSkeleton } from '../components/ui/Skeleton';
import { showToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { ApiClientError } from '../services/api';
import {
  cancelBookingRequest,
  fetchMyBookings,
} from '../services/booking.service';
import type { Booking } from '../types/booking';
import { formatChargerPrice, formatConnectorLabel } from '../types/charger';
import {
  formatBookingStatusLabel,
  formatDuration,
  getBookingStatusBadgeVariant,
} from '../utils/bookingValidation';

export function CustomerBookingsPage() {
  const { authorizedRequest } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const items = await fetchMyBookings(authorizedRequest);
      setBookings(items);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load your bookings.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [authorizedRequest]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  async function handleConfirmCancel() {
    if (!cancelTarget) return;
    setIsCancelling(true);
    setError(null);
    try {
      const updated = await cancelBookingRequest(
        authorizedRequest,
        cancelTarget.id
      );
      setBookings((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setCancelTarget(null);
      showToast('Booking cancelled.');
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to cancel booking.'
      );
    } finally {
      setIsCancelling(false);
    }
  }

  const upcomingBookings = bookings.filter(
    (b) => b.status === 'PENDING' || b.status === 'CONFIRMED'
  );
  const pastBookings = bookings.filter(
    (b) => b.status !== 'PENDING' && b.status !== 'CONFIRMED'
  );

  function renderBookingCard(booking: Booking) {
    const canCancel =
      booking.status === 'PENDING' || booking.status === 'CONFIRMED';

    return (
      <Card key={booking.id} className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-slate-600">
                {booking.bookingNumber}
              </span>
              <Badge variant={getBookingStatusBadgeVariant(booking.status)}>
                {formatBookingStatusLabel(booking.status)}
              </Badge>
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              {booking.chargerId ? (
                <Link
                  to={`/chargers/${booking.chargerId}`}
                  className="hover:text-emerald-700"
                >
                  {booking.chargerTitle}
                </Link>
              ) : (
                <span>{booking.chargerTitle} (Listing removed)</span>
              )}
            </h3>
            <p className="text-xs text-slate-600">
              {booking.chargerCity}, {booking.chargerState} (
              {booking.chargerPinCode}) •{' '}
              {formatConnectorLabel(booking.connectorType)} •{' '}
              {booking.chargerPowerKw} kW
            </p>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs text-slate-500">
              {booking.isEstimatedPricing ? 'Estimated Total' : 'Total Amount'}
            </p>
            <p className="text-lg font-semibold text-slate-900">
              ₹{booking.totalAmount.toFixed(2)}
            </p>
            <p className="text-xs text-slate-500">
              {formatChargerPrice(booking.unitPrice, booking.pricingType)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="space-y-0.5 text-slate-700">
            <p>
              <strong>{booking.bookingDate}</strong> • {booking.startTime}–
              {booking.endTime} ({formatDuration(booking.durationMinutes)})
            </p>
            {booking.estimatedEnergyKwh !== null ? (
              <p className="text-xs text-slate-500">
                Estimated energy: {booking.estimatedEnergyKwh} kWh
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/bookings/${booking.id}`}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              View Details
            </Link>
            {booking.status === 'COMPLETED' && !booking.hasReview ? (
              <Link
                to={`/reviews?bookingId=${booking.id}`}
                className={buttonVariants({ variant: 'primary', size: 'sm' })}
              >
                Write Review
              </Link>
            ) : booking.status === 'COMPLETED' && booking.hasReview ? (
              <Link
                to="/reviews"
                className={buttonVariants({ variant: 'ghost', size: 'sm' })}
              >
                Reviewed
              </Link>
            ) : null}
            {canCancel ? (
              <Button
                variant="outline"
                size="sm"
                className="border-red-200 text-red-700 hover:bg-red-50"
                onClick={() => setCancelTarget(booking)}
              >
                Cancel Booking
              </Button>
            ) : null}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <PageContainer className="space-y-6">
      <PageHeader
        title="My Bookings"
        subtitle="Track your upcoming charging requests and past booking history."
        actions={
          <Link
            to="/chargers"
            className={buttonVariants({ variant: 'primary', size: 'md' })}
          >
            Find Chargers
          </Link>
        }
      />

      {error ? <Alert variant="error">{error}</Alert> : null}

      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        title="Confirm Booking Cancellation"
        description={
          cancelTarget ? (
            <>
              Are you sure you want to cancel booking{' '}
              <strong>{cancelTarget.bookingNumber}</strong> for{' '}
              {cancelTarget.bookingDate} ({cancelTarget.startTime}–
              {cancelTarget.endTime})?
            </>
          ) : null
        }
        confirmLabel="Confirm Cancel"
        cancelLabel="Keep Booking"
        confirmVariant="danger"
        isLoading={isCancelling}
        onConfirm={() => void handleConfirmCancel()}
        onCancel={() => setCancelTarget(null)}
      />

      {isLoading ? (
        <div className="space-y-3">
          <p className="sr-only">Loading bookings...</p>
          <CardListSkeleton count={3} />
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<Calendar className="h-5 w-5" aria-hidden="true" />}
          title="No bookings yet"
          description="Browse available EV chargers across India to submit your first booking request."
          action={
            <Link
              to="/chargers"
              className={buttonVariants({ variant: 'primary', size: 'sm' })}
            >
              Browse Chargers
            </Link>
          }
        />
      ) : (
        <div className="space-y-8">
          <section className="space-y-3">
            <h2 className="text-base font-semibold text-slate-900">
              Upcoming & Pending ({upcomingBookings.length})
            </h2>
            {upcomingBookings.length === 0 ? (
              <Card className="text-sm text-slate-600">
                No upcoming or pending bookings.
              </Card>
            ) : (
              <div className="space-y-4">
                {upcomingBookings.map(renderBookingCard)}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-slate-900">
              Booking History ({pastBookings.length})
            </h2>
            {pastBookings.length === 0 ? (
              <Card className="text-sm text-slate-600">
                No past bookings yet.
              </Card>
            ) : (
              <div className="space-y-4">
                {pastBookings.map(renderBookingCard)}
              </div>
            )}
          </section>
        </div>
      )}
    </PageContainer>
  );
}

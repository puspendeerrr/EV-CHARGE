import { useCallback, useEffect, useState } from 'react';
import { Inbox } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Button, buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { EmptyState } from '../components/ui/EmptyState';
import { Input } from '../components/ui/Input';
import { PageHeader } from '../components/ui/PageHeader';
import { CardListSkeleton } from '../components/ui/Skeleton';
import { showToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { ApiClientError } from '../services/api';
import {
  cancelBookingRequest,
  completeBookingRequest,
  confirmBookingRequest,
  fetchHostBookings,
  rejectBookingRequest,
} from '../services/booking.service';
import type { Booking } from '../types/booking';
import {
  formatBookingStatusLabel,
  formatDuration,
  getBookingStatusBadgeVariant,
} from '../utils/bookingValidation';

type HostActionType = 'confirm' | 'reject' | 'cancel' | 'complete';

export function HostBookingsPage() {
  const { user, authorizedRequest } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [hostNotes, setHostNotes] = useState<Record<string, string>>({});
  const [pendingAction, setPendingAction] = useState<{
    booking: Booking;
    type: HostActionType;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadBookings = useCallback(async () => {
    if (user && !user.isHostOnboarded) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const items = await fetchHostBookings(authorizedRequest);
      setBookings(items);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load host bookings.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [user, authorizedRequest]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  if (user && !user.isHostOnboarded) {
    return <Navigate to="/host/onboarding" replace />;
  }

  async function executeHostAction() {
    if (!pendingAction) return;
    setIsSubmitting(true);
    setError(null);

    const note = hostNotes[pendingAction.booking.id]?.trim() || undefined;
    try {
      let updated: Booking;
      switch (pendingAction.type) {
        case 'confirm':
          updated = await confirmBookingRequest(
            authorizedRequest,
            pendingAction.booking.id,
            note
          );
          break;
        case 'reject':
          updated = await rejectBookingRequest(
            authorizedRequest,
            pendingAction.booking.id,
            note
          );
          break;
        case 'cancel':
          updated = await cancelBookingRequest(
            authorizedRequest,
            pendingAction.booking.id,
            note
          );
          break;
        case 'complete':
          updated = await completeBookingRequest(
            authorizedRequest,
            pendingAction.booking.id,
            note
          );
          break;
      }

      setBookings((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setPendingAction(null);
      showToast('Booking request updated.');
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to update booking.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const pendingRequests = bookings.filter((b) => b.status === 'PENDING');
  const upcomingConfirmed = bookings.filter((b) => b.status === 'CONFIRMED');
  const historyBookings = bookings.filter(
    (b) => b.status !== 'PENDING' && b.status !== 'CONFIRMED'
  );

  function renderHostBookingCard(booking: Booking) {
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
              {booking.chargerTitle}
            </h3>
            <p className="text-xs text-slate-600">
              <strong>{booking.bookingDate}</strong> • {booking.startTime}–
              {booking.endTime} ({formatDuration(booking.durationMinutes)})
            </p>
            {booking.customer ? (
              <p className="text-xs text-slate-600">
                Customer: <strong>{booking.customer.name}</strong> (
                {booking.customer.email}
                {booking.customer.phone ? ` • ${booking.customer.phone}` : ''})
              </p>
            ) : null}
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs text-slate-500">
              {booking.isEstimatedPricing ? 'Estimated Amount' : 'Total Amount'}
            </p>
            <p className="text-lg font-semibold text-slate-900">
              ₹{booking.totalAmount.toFixed(2)}
            </p>
          </div>
        </div>

        {booking.customerNote ? (
          <p className="text-xs text-slate-700">
            <strong>Customer note:</strong> {booking.customerNote}
          </p>
        ) : null}

        {booking.status === 'PENDING' || booking.status === 'CONFIRMED' ? (
          <Input
            label="Host note (optional)"
            name={`host-note-${booking.id}`}
            type="text"
            placeholder="Optional arrival instructions or reason"
            value={hostNotes[booking.id] ?? ''}
            onChange={(e) =>
              setHostNotes((prev) => ({
                ...prev,
                [booking.id]: e.target.value,
              }))
            }
          />
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            to={`/bookings/${booking.id}`}
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            View Details
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {booking.status === 'PENDING' ? (
              <>
                <Button
                  size="sm"
                  onClick={() =>
                    setPendingAction({ booking, type: 'confirm' })
                  }
                >
                  Confirm
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setPendingAction({ booking, type: 'reject' })}
                >
                  Reject
                </Button>
              </>
            ) : null}

            {booking.status === 'CONFIRMED' ? (
              <>
                <Button
                  size="sm"
                  onClick={() =>
                    setPendingAction({ booking, type: 'complete' })
                  }
                >
                  Mark Completed
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-red-200 text-red-700 hover:bg-red-50"
                  onClick={() => setPendingAction({ booking, type: 'cancel' })}
                >
                  Cancel
                </Button>
              </>
            ) : null}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <PageContainer className="space-y-6">
      <PageHeader
        backTo="/host/dashboard"
        backLabel="Back to Host Dashboard"
        title="Host Booking Management"
        subtitle="Review incoming requests, manage confirmed sessions, and track booking history."
      />

      {error ? <Alert variant="error">{error}</Alert> : null}

      <ConfirmModal
        isOpen={Boolean(pendingAction)}
        title="Confirm Host Action"
        description={
          pendingAction ? (
            <>
              Are you sure you want to <strong>{pendingAction.type}</strong>{' '}
              booking <strong>{pendingAction.booking.bookingNumber}</strong>?
            </>
          ) : null
        }
        confirmLabel={pendingAction ? `Confirm ${pendingAction.type}` : 'Confirm'}
        cancelLabel="Cancel"
        confirmVariant={
          pendingAction?.type === 'reject' || pendingAction?.type === 'cancel'
            ? 'danger'
            : 'primary'
        }
        isLoading={isSubmitting}
        onConfirm={() => void executeHostAction()}
        onCancel={() => setPendingAction(null)}
      />

      {isLoading ? (
        <div className="space-y-3">
          <p className="sr-only">Loading host bookings...</p>
          <CardListSkeleton count={3} />
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<Inbox className="h-5 w-5" aria-hidden="true" />}
          title="No booking requests yet"
          description="Incoming EV driver requests for your chargers will appear here."
        />
      ) : (
        <div className="space-y-8">
          <section className="space-y-3">
            <h2 className="text-base font-semibold text-slate-900">
              Pending Requests ({pendingRequests.length})
            </h2>
            {pendingRequests.length === 0 ? (
              <Card className="text-sm text-slate-600">
                No pending booking requests.
              </Card>
            ) : (
              <div className="space-y-4">
                {pendingRequests.map(renderHostBookingCard)}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-slate-900">
              Upcoming Confirmed Bookings ({upcomingConfirmed.length})
            </h2>
            {upcomingConfirmed.length === 0 ? (
              <Card className="text-sm text-slate-600">
                No upcoming confirmed bookings.
              </Card>
            ) : (
              <div className="space-y-4">
                {upcomingConfirmed.map(renderHostBookingCard)}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-slate-900">
              Booking History ({historyBookings.length})
            </h2>
            {historyBookings.length === 0 ? (
              <Card className="text-sm text-slate-600">
                No completed, cancelled, or rejected bookings yet.
              </Card>
            ) : (
              <div className="space-y-4">
                {historyBookings.map(renderHostBookingCard)}
              </div>
            )}
          </section>
        </div>
      )}
    </PageContainer>
  );
}

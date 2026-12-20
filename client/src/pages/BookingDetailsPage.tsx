import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Button, buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { Input } from '../components/ui/Input';
import { CardListSkeleton } from '../components/ui/Skeleton';
import { showToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { ApiClientError } from '../services/api';
import {
  cancelBookingRequest,
  completeBookingRequest,
  confirmBookingRequest,
  fetchBookingById,
  rejectBookingRequest,
} from '../services/booking.service';
import type { Booking } from '../types/booking';
import { formatChargerPrice, formatConnectorLabel } from '../types/charger';
import {
  formatBookingStatusLabel,
  formatDuration,
  getBookingStatusBadgeVariant,
} from '../utils/bookingValidation';

type PendingAction = 'confirm' | 'reject' | 'cancel' | 'complete';

export function BookingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { user, authorizedRequest } = useAuth();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [hostNoteInput, setHostNoteInput] = useState('');
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(
    null
  );
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);

  useEffect(() => {
    if (!id) {
      setError('Invalid booking ID.');
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);
    setError(null);

    fetchBookingById(authorizedRequest, id)
      .then((data) => {
        if (active) {
          setBooking(data);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : 'Unable to load booking details.'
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
  }, [id, authorizedRequest]);

  async function executeAction() {
    if (!booking || !pendingAction) return;
    setIsSubmittingAction(true);
    setActionError(null);
    const trimmedNote = hostNoteInput.trim() || undefined;

    try {
      let updated: Booking;
      switch (pendingAction) {
        case 'confirm':
          updated = await confirmBookingRequest(
            authorizedRequest,
            booking.id,
            trimmedNote
          );
          break;
        case 'reject':
          updated = await rejectBookingRequest(
            authorizedRequest,
            booking.id,
            trimmedNote
          );
          break;
        case 'cancel':
          updated = await cancelBookingRequest(
            authorizedRequest,
            booking.id,
            trimmedNote
          );
          break;
        case 'complete':
          updated = await completeBookingRequest(
            authorizedRequest,
            booking.id,
            trimmedNote
          );
          break;
      }
      setBooking(updated);
      setPendingAction(null);
      setHostNoteInput('');
      showToast('Booking status updated.');
    } catch (err) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to update booking status.'
      );
    } finally {
      setIsSubmittingAction(false);
    }
  }

  const isHost = Boolean(user && booking && user.id === booking.hostId);
  const isCustomer = Boolean(user && booking && user.id === booking.customerId);

  return (
    <PageContainer className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={isHost ? '/host/bookings' : '/bookings'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {isHost ? 'Back to Host Bookings' : 'Back to My Bookings'}
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <p className="sr-only">Loading booking details...</p>
          <CardListSkeleton count={2} />
        </div>
      ) : error || !booking ? (
        <Alert variant="error">{error || 'Booking not found.'}</Alert>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {actionError ? <Alert variant="error">{actionError}</Alert> : null}

            <ConfirmModal
              isOpen={Boolean(pendingAction)}
              title="Confirm Action"
              description={
                pendingAction ? (
                  <>
                    Are you sure you want to{' '}
                    <strong>{pendingAction}</strong> booking{' '}
                    <strong>{booking.bookingNumber}</strong>?
                  </>
                ) : null
              }
              confirmLabel={pendingAction ? `Confirm ${pendingAction}` : 'Confirm'}
              cancelLabel="Go Back"
              confirmVariant={
                pendingAction === 'reject' || pendingAction === 'cancel'
                  ? 'danger'
                  : 'primary'
              }
              isLoading={isSubmittingAction}
              onConfirm={() => void executeAction()}
              onCancel={() => setPendingAction(null)}
            />

            <Card className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <p className="font-mono text-xs font-semibold text-slate-500">
                    {booking.bookingNumber}
                  </p>
                  <h1 className="text-xl font-semibold text-slate-900">
                    {booking.chargerTitle}
                  </h1>
                  <p className="text-sm text-slate-600">
                    {booking.chargerAddress
                      ? `${booking.chargerAddress}, ${booking.chargerCity}, ${booking.chargerState} — ${booking.chargerPinCode}`
                      : `${booking.chargerCity}, ${booking.chargerState} — ${booking.chargerPinCode}`}
                  </p>
                  {!booking.chargerAddress ? (
                    <p className="text-xs text-slate-500">
                      Exact street address is visible only to the host and to
                      customers with a confirmed booking.
                    </p>
                  ) : null}
                </div>
                <Badge variant={getBookingStatusBadgeVariant(booking.status)}>
                  {formatBookingStatusLabel(booking.status)}
                </Badge>
              </div>

              <dl className="grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="font-medium text-slate-500">Booking Date</dt>
                  <dd className="mt-1 font-medium text-slate-900">
                    {booking.bookingDate} (Asia/Kolkata)
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-500">Time Slot</dt>
                  <dd className="mt-1 font-medium text-slate-900">
                    {booking.startTime}–{booking.endTime} (
                    {formatDuration(booking.durationMinutes)})
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-500">Connector & Power</dt>
                  <dd className="mt-1 text-slate-900">
                    {formatConnectorLabel(booking.connectorType)} •{' '}
                    {booking.chargerPowerKw} kW
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-500">Charger Listing</dt>
                  <dd className="mt-1">
                    {booking.chargerId ? (
                      <Link
                        to={`/chargers/${booking.chargerId}`}
                        className="font-medium text-emerald-700 hover:underline"
                      >
                        View Charger Page
                      </Link>
                    ) : (
                      <span className="text-slate-500">
                        Original listing was removed (snapshot preserved)
                      </span>
                    )}
                  </dd>
                </div>
                {booking.customer ? (
                  <div>
                    <dt className="font-medium text-slate-500">Customer</dt>
                    <dd className="mt-1 text-slate-900">
                      {booking.customer.name} ({booking.customer.email})
                      {booking.customer.phone ? ` • ${booking.customer.phone}` : ''}
                    </dd>
                  </div>
                ) : null}
                {booking.host ? (
                  <div>
                    <dt className="font-medium text-slate-500">Host</dt>
                    <dd className="mt-1 text-slate-900">
                      {booking.host.name} ({booking.host.email})
                      {booking.host.phone ? ` • ${booking.host.phone}` : ''}
                    </dd>
                  </div>
                ) : null}
                {booking.customerNote ? (
                  <div className="sm:col-span-2">
                    <dt className="font-medium text-slate-500">Customer Note</dt>
                    <dd className="mt-1 text-slate-800">{booking.customerNote}</dd>
                  </div>
                ) : null}
                {booking.hostNote ? (
                  <div className="sm:col-span-2">
                    <dt className="font-medium text-slate-500">Host Note</dt>
                    <dd className="mt-1 text-slate-800">{booking.hostNote}</dd>
                  </div>
                ) : null}
              </dl>
            </Card>
          </div>

          <div className="space-y-4">
            <Card className="space-y-4">
              <h2 className="text-base font-semibold text-slate-900">
                Pricing Snapshot
              </h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Unit Rate</span>
                  <span>
                    {formatChargerPrice(booking.unitPrice, booking.pricingType)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Duration</span>
                  <span>{formatDuration(booking.durationMinutes)}</span>
                </div>
                {booking.estimatedEnergyKwh !== null ? (
                  <div className="flex justify-between text-slate-600">
                    <span>Estimated Energy</span>
                    <span>{booking.estimatedEnergyKwh} kWh</span>
                  </div>
                ) : null}
                <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-semibold text-slate-900">
                  <span>
                    {booking.isEstimatedPricing
                      ? 'Estimated Total'
                      : 'Total Amount'}
                  </span>
                  <span>₹{booking.totalAmount.toFixed(2)}</span>
                </div>
              </div>

              {booking.isEstimatedPricing ? (
                <p className="text-xs text-slate-500">
                  This per-kWh amount is an estimate until actual energy
                  consumption is measured.
                </p>
              ) : null}

              <Alert variant="info">
                Payment is handled directly between the customer and charger
                host. VoltShare India does not collect or process payments.
              </Alert>
            </Card>

            {(isHost &&
              (booking.status === 'PENDING' ||
                booking.status === 'CONFIRMED')) ||
            (isCustomer &&
              (booking.status === 'PENDING' ||
                booking.status === 'CONFIRMED')) ? (
              <Card className="space-y-3">
                <h2 className="text-sm font-semibold text-slate-900">
                  Booking Actions
                </h2>

                {isHost ? (
                  <Input
                    label="Host note (optional)"
                    name="hostNote"
                    type="text"
                    placeholder="Gate code or status note"
                    value={hostNoteInput}
                    onChange={(e) => setHostNoteInput(e.target.value)}
                  />
                ) : null}

                <div className="flex flex-col gap-2">
                  {isHost && booking.status === 'PENDING' ? (
                    <>
                      <Button
                        variant="primary"
                        onClick={() => setPendingAction('confirm')}
                      >
                        Confirm Booking
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => setPendingAction('reject')}
                      >
                        Reject Booking
                      </Button>
                    </>
                  ) : null}

                  {isHost && booking.status === 'CONFIRMED' ? (
                    <>
                      <Button
                        variant="primary"
                        onClick={() => setPendingAction('complete')}
                      >
                        Mark Completed
                      </Button>
                      <Button
                        variant="outline"
                        className="border-red-200 text-red-700 hover:bg-red-50"
                        onClick={() => setPendingAction('cancel')}
                      >
                        Cancel Booking
                      </Button>
                    </>
                  ) : null}

                  {isCustomer &&
                  (booking.status === 'PENDING' ||
                    booking.status === 'CONFIRMED') ? (
                    <Button
                      variant="outline"
                      className="border-red-200 text-red-700 hover:bg-red-50"
                      onClick={() => setPendingAction('cancel')}
                    >
                      Cancel Booking
                    </Button>
                  ) : null}
                </div>
              </Card>
            ) : null}

            {isCustomer && booking.status === 'COMPLETED' ? (
              <Card className="space-y-3">
                <h2 className="text-sm font-semibold text-slate-900">
                  Session Review
                </h2>
                {booking.hasReview ? (
                  <Link
                    to="/reviews"
                    className={buttonVariants({
                      variant: 'outline',
                      size: 'sm',
                      className: 'w-full',
                    })}
                  >
                    View My Review
                  </Link>
                ) : (
                  <Link
                    to={`/reviews?bookingId=${booking.id}`}
                    className={buttonVariants({
                      variant: 'primary',
                      size: 'sm',
                      className: 'w-full',
                    })}
                  >
                    Write a Review
                  </Link>
                )}
              </Card>
            ) : null}
          </div>
        </div>
      )}
    </PageContainer>
  );
}

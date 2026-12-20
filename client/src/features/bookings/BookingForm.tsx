import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Calendar, CheckCircle2, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert } from '../../components/ui/Alert';
import { Button, buttonVariants } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { showToast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { ApiClientError } from '../../services/api';
import { fetchChargerAvailability } from '../../services/availability.service';
import { createBookingRequest } from '../../services/booking.service';
import type { EffectiveDateSchedule } from '../../types/availability';
import type { Booking } from '../../types/booking';
import { formatChargerPrice, type Charger } from '../../types/charger';
import type { ValidationErrors } from '../../utils/authValidation';
import { trackAnalyticsEvent } from '../../utils/analytics';
import {
  calculateBookingEstimate,
  formatDuration,
  getTodayIstDateString,
  validateBookingForm,
  type BookingFormValues,
} from '../../utils/bookingValidation';

interface BookingFormProps {
  charger: Charger;
  onCancel: () => void;
}

function getDefaultBookingDate(): string {
  const todayIst = getTodayIstDateString();
  const [y, m, d] = todayIst.split('-').map(Number);
  const tomorrowUtc = new Date(Date.UTC(y, m - 1, d + 1));
  return tomorrowUtc.toISOString().slice(0, 10);
}

export function BookingForm({ charger, onCancel }: BookingFormProps) {
  const { authorizedRequest } = useAuth();
  const minDate = useMemo(() => getTodayIstDateString(), []);

  const [values, setValues] = useState<BookingFormValues>({
    bookingDate: getDefaultBookingDate(),
    startTime: '10:00',
    endTime: '11:00',
    estimatedEnergyKwh: charger.pricingType === 'PER_KWH' ? '10' : '',
    customerNote: '',
  });
  const [fieldErrors, setFieldErrors] = useState<
    ValidationErrors<keyof BookingFormValues>
  >({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [effectiveSchedule, setEffectiveSchedule] =
    useState<EffectiveDateSchedule | null>(null);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<string | null>(
    null
  );

  const [createdBooking, setCreatedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (!values.bookingDate) return;

    let active = true;
    setIsCheckingAvailability(true);
    setAvailabilityError(null);

    fetchChargerAvailability(charger.id, values.bookingDate)
      .then((data) => {
        if (!active) return;
        setEffectiveSchedule(data.effectiveSchedule);
        if (
          data.effectiveSchedule.isAvailable &&
          data.effectiveSchedule.slots.length > 0
        ) {
          const firstSlot = data.effectiveSchedule.slots[0];
          setValues((prev) => ({
            ...prev,
            startTime: firstSlot.startTime,
            endTime:
              firstSlot.endTime > firstSlot.startTime
                ? firstSlot.endTime
                : prev.endTime,
          }));
        }
      })
      .catch(() => {
        if (active) {
          setAvailabilityError('Could not load schedule for the chosen date.');
        }
      })
      .finally(() => {
        if (active) {
          setIsCheckingAvailability(false);
        }
      });

    return () => {
      active = false;
    };
  }, [charger.id, values.bookingDate]);

  const estimate = useMemo(
    () =>
      calculateBookingEstimate({
        pricingType: charger.pricingType,
        unitPrice: charger.price,
        startTime: values.startTime,
        endTime: values.endTime,
        estimatedEnergyKwh: values.estimatedEnergyKwh,
      }),
    [
      charger.pricingType,
      charger.price,
      values.startTime,
      values.endTime,
      values.estimatedEnergyKwh,
    ]
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const errors = validateBookingForm(values, charger.pricingType);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const booking = await createBookingRequest(authorizedRequest, {
        chargerId: charger.id,
        bookingDate: values.bookingDate,
        startTime: values.startTime,
        endTime: values.endTime,
        ...(charger.pricingType === 'PER_KWH'
          ? { estimatedEnergyKwh: Number(values.estimatedEnergyKwh) }
          : {}),
        ...(values.customerNote.trim()
          ? { customerNote: values.customerNote.trim() }
          : {}),
      });
      trackAnalyticsEvent('submit_booking_request', {
        pricing_type: charger.pricingType,
        connector_type: charger.connectorType,
        city: charger.city,
      });
      setCreatedBooking(booking);
      showToast(`Booking ${booking.bookingNumber} submitted.`);
    } catch (err) {
      setServerError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to submit booking request. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (createdBooking) {
    return (
      <Card className="space-y-4 border-emerald-200 bg-emerald-50/40">
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-slate-900">
              Booking Request Submitted
            </h2>
            <p className="text-sm text-slate-700">
              Booking Number:{' '}
              <strong className="font-mono text-slate-900">
                {createdBooking.bookingNumber}
              </strong>
            </p>
            <p className="text-xs text-slate-600">
              {createdBooking.bookingDate} • {createdBooking.startTime}–
              {createdBooking.endTime} (Asia/Kolkata) • Estimated Total: ₹
              {createdBooking.totalAmount.toFixed(2)}
            </p>
            <p className="pt-1 text-xs text-slate-700">
              Payment is handled directly between the customer and charger host.
              VoltShare India does not collect or process payments.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            to={`/bookings/${createdBooking.id}`}
            className={buttonVariants({ variant: 'primary', size: 'sm' })}
          >
            View Booking Details
          </Link>
          <Link
            to="/bookings"
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            Go to My Bookings
          </Link>
        </div>
      </Card>
    );
  }

  const dateUnavailable =
    effectiveSchedule !== null && !effectiveSchedule.isAvailable;

  return (
    <Card className="space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Request Charging Slot
          </h2>
          <p className="text-xs text-slate-500">
            All times are in Asia/Kolkata (IST) 24-hour format.
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          Close
        </Button>
      </div>

      {serverError ? <Alert variant="error">{serverError}</Alert> : null}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Booking date"
          name="bookingDate"
          type="date"
          min={minDate}
          value={values.bookingDate}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, bookingDate: e.target.value }))
          }
          error={fieldErrors.bookingDate}
          required
        />

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-slate-800">
            <Calendar className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
            <span>Effective Availability for {values.bookingDate}</span>
          </div>

          {isCheckingAvailability ? (
            <p className="mt-1 text-slate-500">Checking host schedule...</p>
          ) : availabilityError ? (
            <p className="mt-1 text-red-600">{availabilityError}</p>
          ) : effectiveSchedule ? (
            effectiveSchedule.isAvailable &&
            effectiveSchedule.slots.length > 0 ? (
              <div className="mt-2 space-y-2">
                <p className="text-slate-700">
                  Open windows ({effectiveSchedule.source === 'EXCEPTION' ? 'Custom date schedule' : 'Weekly schedule'}):{' '}
                  <strong>
                    {effectiveSchedule.slots
                      .map((s) => `${s.startTime}–${s.endTime}`)
                      .join(', ')}
                  </strong>
                </p>
                <div className="flex flex-wrap gap-2">
                  {effectiveSchedule.slots.map((slot, idx) => (
                    <button
                      key={`${slot.startTime}-${slot.endTime}-${idx}`}
                      type="button"
                      onClick={() =>
                        setValues((prev) => ({
                          ...prev,
                          startTime: slot.startTime,
                          endTime: slot.endTime,
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-100"
                    >
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      Use {slot.startTime}–{slot.endTime}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="mt-1 text-red-700">
                {effectiveSchedule.reason
                  ? `Unavailable on this date (${effectiveSchedule.reason}).`
                  : 'Charger has no available slots on this date.'}
              </p>
            )
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Start time (24-hr)"
            name="startTime"
            type="time"
            value={values.startTime}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, startTime: e.target.value }))
            }
            error={fieldErrors.startTime}
            required
          />

          <Input
            label="End time (24-hr)"
            name="endTime"
            type="time"
            value={values.endTime}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, endTime: e.target.value }))
            }
            error={fieldErrors.endTime}
            required
          />
        </div>

        {charger.pricingType === 'PER_KWH' ? (
          <Input
            label="Estimated energy needed (kWh)"
            name="estimatedEnergyKwh"
            type="number"
            step="0.5"
            min="0.5"
            max="500"
            placeholder="10"
            hint="PER_KWH total is an estimate until actual energy consumption is measured."
            value={values.estimatedEnergyKwh}
            onChange={(e) =>
              setValues((prev) => ({
                ...prev,
                estimatedEnergyKwh: e.target.value,
              }))
            }
            error={fieldErrors.estimatedEnergyKwh}
            required
          />
        ) : null}

        <Textarea
          id="booking-customer-note"
          label="Note to host (optional)"
          name="customerNote"
          rows={2}
          placeholder="Vehicle model or arrival instructions (optional)"
          value={values.customerNote}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, customerNote: e.target.value }))
          }
          error={fieldErrors.customerNote}
        />

        <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
          <p className="font-semibold text-slate-900">Pricing Breakdown</p>
          <div className="flex justify-between text-slate-600">
            <span>Unit rate</span>
            <span>{formatChargerPrice(charger.price, charger.pricingType)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Duration</span>
            <span>
              {estimate.durationMinutes > 0
                ? formatDuration(estimate.durationMinutes)
                : '—'}
            </span>
          </div>
          {charger.pricingType === 'PER_KWH' ? (
            <div className="flex justify-between text-slate-600">
              <span>Estimated energy</span>
              <span>
                {values.estimatedEnergyKwh.trim()
                  ? `${values.estimatedEnergyKwh} kWh`
                  : '—'}
              </span>
            </div>
          ) : null}
          <div className="flex justify-between border-t border-slate-200 pt-2 font-semibold text-slate-900">
            <span>
              {charger.pricingType === 'PER_KWH'
                ? 'Estimated Total'
                : 'Total Amount'}
            </span>
            <span>
              {estimate.totalAmount !== null
                ? `₹${estimate.totalAmount.toFixed(2)}`
                : '—'}
            </span>
          </div>
          {charger.pricingType === 'PER_KWH' ? (
            <p className="text-xs text-slate-500">
              Per-kWh total is an estimate until actual energy consumption is
              measured.
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5 rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-600">
          <p>
            <strong>Booking Terms:</strong> Submitting creates a{' '}
            <code>PENDING</code> booking request for the host to review. You may
            cancel pending or confirmed bookings from your bookings page before
            completion.
          </p>
          <p className="text-slate-700">
            Payment is handled directly between the customer and charger host.
            VoltShare India does not collect or process payments.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={isSubmitting}
            disabled={dateUnavailable}
          >
            Submit Booking Request
          </Button>
        </div>
      </form>
    </Card>
  );
}

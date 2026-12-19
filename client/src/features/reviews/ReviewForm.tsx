import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Select } from '../../components/ui/Select';
import { StarRating } from '../../components/ui/StarRating';
import { Textarea } from '../../components/ui/Textarea';
import { showToast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { ApiClientError } from '../../services/api';
import { createReviewRequest } from '../../services/review.service';
import type { Booking } from '../../types/booking';
import type { MyReview } from '../../types/review';
import type { ValidationErrors } from '../../utils/authValidation';
import {
  validateReviewForm,
  type ReviewFormValues,
} from '../../utils/reviewValidation';

interface ReviewFormProps {
  bookings: Booking[];
  initialBookingId?: string;
  onSubmitted: (review: MyReview) => void;
}

export function ReviewForm({
  bookings,
  initialBookingId = '',
  onSubmitted,
}: ReviewFormProps) {
  const { authorizedRequest } = useAuth();

  const eligibleBookings = useMemo(
    () => bookings.filter((b) => b.status === 'COMPLETED' && !b.hasReview),
    [bookings]
  );

  const [values, setValues] = useState<ReviewFormValues>({
    bookingId:
      initialBookingId &&
      eligibleBookings.some((b) => b.id === initialBookingId)
        ? initialBookingId
        : (eligibleBookings[0]?.id ?? ''),
    rating: 0,
    comment: '',
  });
  const [fieldErrors, setFieldErrors] = useState<
    ValidationErrors<keyof ReviewFormValues>
  >({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (
      initialBookingId &&
      eligibleBookings.some((b) => b.id === initialBookingId)
    ) {
      setValues((prev) => ({ ...prev, bookingId: initialBookingId }));
    } else if (
      !values.bookingId ||
      !eligibleBookings.some((b) => b.id === values.bookingId)
    ) {
      setValues((prev) => ({
        ...prev,
        bookingId: eligibleBookings[0]?.id ?? '',
      }));
    }
  }, [initialBookingId, eligibleBookings, values.bookingId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);
    setSuccessMsg(null);

    const errors = validateReviewForm(values, true);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createReviewRequest(authorizedRequest, {
        bookingId: values.bookingId,
        rating: values.rating,
        ...(values.comment.trim() ? { comment: values.comment.trim() } : {}),
      });
      setSuccessMsg('Thank you! Your review has been published.');
      showToast('Review submitted.');
      setValues({
        bookingId: '',
        rating: 0,
        comment: '',
      });
      onSubmitted(created);
    } catch (err) {
      setServerError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to submit review. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-base font-semibold text-slate-900">
          Write a Review
        </h2>
        <p className="text-xs text-slate-600">
          Share feedback for completed charging sessions.
        </p>
      </div>

      {serverError ? <Alert variant="error">{serverError}</Alert> : null}
      {successMsg ? <Alert variant="success">{successMsg}</Alert> : null}

      {eligibleBookings.length === 0 ? (
        <Alert variant="info">
          You have no completed bookings awaiting a review. Only completed
          bookings can be reviewed.
        </Alert>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Select
            id="review-bookingId"
            label="Completed booking"
            name="bookingId"
            value={values.bookingId}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, bookingId: e.target.value }))
            }
            error={fieldErrors.bookingId}
          >
            {eligibleBookings.map((booking) => (
              <option key={booking.id} value={booking.id}>
                {booking.bookingNumber} — {booking.chargerTitle} (
                {booking.bookingDate})
              </option>
            ))}
          </Select>

          <div className="space-y-1.5">
            <p className="text-sm font-medium text-slate-800">Rating</p>
            <StarRating
              value={values.rating}
              onChange={(rating) =>
                setValues((prev) => ({ ...prev, rating }))
              }
              label="Select star rating"
            />
            {fieldErrors.rating ? (
              <p className="text-xs text-red-600" role="alert">
                {fieldErrors.rating}
              </p>
            ) : null}
          </div>

          <Textarea
            id="review-comment"
            label="Comment (optional)"
            name="comment"
            rows={3}
            placeholder="How was charger accessibility, speed, and host communication?"
            value={values.comment}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, comment: e.target.value }))
            }
            error={fieldErrors.comment}
          />

          <div className="flex justify-end">
            <Button type="submit" isLoading={isSubmitting}>
              Submit Review
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}

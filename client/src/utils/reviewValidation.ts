import type { ValidationErrors } from './authValidation';

export interface ReviewFormValues {
  bookingId: string;
  rating: number;
  comment: string;
}

export function validateReviewForm(
  values: ReviewFormValues,
  requireBookingId = true
): ValidationErrors<keyof ReviewFormValues> {
  const errors: ValidationErrors<keyof ReviewFormValues> = {};

  if (requireBookingId && !values.bookingId.trim()) {
    errors.bookingId = 'Please select a completed booking to review';
  }

  if (
    !Number.isInteger(values.rating) ||
    values.rating < 1 ||
    values.rating > 5
  ) {
    errors.rating = 'Please select a rating between 1 and 5 stars';
  }

  if (values.comment.trim().length > 1000) {
    errors.comment = 'Comment must be at most 1000 characters';
  }

  return errors;
}

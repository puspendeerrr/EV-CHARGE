import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Pencil, Star, Trash2 } from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';
import { Alert } from '../components/ui/Alert';
import { Button, buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';
import { CardListSkeleton } from '../components/ui/Skeleton';
import { StarRating } from '../components/ui/StarRating';
import { showToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { ReviewForm } from '../features/reviews/ReviewForm';
import { ApiClientError } from '../services/api';
import { fetchMyBookings } from '../services/booking.service';
import {
  deleteReviewRequest,
  fetchMyReviews,
  updateReviewRequest,
} from '../services/review.service';
import type { Booking } from '../types/booking';
import type { MyReview } from '../types/review';
import { validateReviewForm } from '../utils/reviewValidation';

export function CustomerReviewsPage() {
  const { authorizedRequest } = useAuth();
  const [searchParams] = useSearchParams();
  const preselectedBookingId = searchParams.get('bookingId') ?? '';

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<MyReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState<number>(5);
  const [editComment, setEditComment] = useState<string>('');
  const [editError, setEditError] = useState<string | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<MyReview | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [myBookings, myReviews] = await Promise.all([
        fetchMyBookings(authorizedRequest),
        fetchMyReviews(authorizedRequest),
      ]);
      setBookings(myBookings);
      setReviews(myReviews);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load your reviews.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [authorizedRequest]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function handleReviewSubmitted(created: MyReview) {
    setReviews((prev) => [created, ...prev]);
    setBookings((prev) =>
      prev.map((b) =>
        b.id === created.bookingId
          ? { ...b, hasReview: true, reviewId: created.id }
          : b
      )
    );
  }

  function startEditing(review: MyReview) {
    setEditingId(review.id);
    setEditRating(review.rating);
    setEditComment(review.comment ?? '');
    setEditError(null);
  }

  async function handleSaveEdit(reviewId: string) {
    const validation = validateReviewForm(
      { bookingId: '', rating: editRating, comment: editComment },
      false
    );
    if (validation.rating || validation.comment) {
      setEditError(validation.rating || validation.comment || 'Invalid input');
      return;
    }

    setIsSavingEdit(true);
    setEditError(null);
    try {
      const updated = await updateReviewRequest(authorizedRequest, reviewId, {
        rating: editRating,
        comment: editComment.trim() ? editComment.trim() : null,
      });
      setReviews((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setEditingId(null);
      showToast('Review updated.');
    } catch (err) {
      setEditError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to update review.'
      );
    } finally {
      setIsSavingEdit(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setError(null);
    try {
      await deleteReviewRequest(authorizedRequest, deleteTarget.id);
      setReviews((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setBookings((prev) =>
        prev.map((b) =>
          b.id === deleteTarget.bookingId
            ? { ...b, hasReview: false, reviewId: null }
            : b
        )
      );
      setDeleteTarget(null);
      showToast('Review deleted.');
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to delete review.'
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <PageContainer className="space-y-6">
      <PageHeader
        title="My Reviews & Ratings"
        subtitle="Review completed charging sessions and manage your submitted feedback."
        actions={
          <Link
            to="/bookings"
            className={buttonVariants({ variant: 'outline', size: 'md' })}
          >
            Back to My Bookings
          </Link>
        }
      />

      {error ? <Alert variant="error">{error}</Alert> : null}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Confirm Review Deletion"
        description={
          deleteTarget ? (
            <>
              Delete your review for{' '}
              <strong>{deleteTarget.chargerTitle}</strong> (
              {deleteTarget.bookingNumber})?
            </>
          ) : null
        }
        confirmLabel="Confirm Delete"
        cancelLabel="Keep Review"
        confirmVariant="danger"
        isLoading={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />

      {isLoading ? (
        <div className="space-y-4">
          <p className="sr-only">Loading reviews...</p>
          <CardListSkeleton count={2} columns={2} />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <ReviewForm
              bookings={bookings}
              initialBookingId={preselectedBookingId}
              onSubmitted={handleReviewSubmitted}
            />
          </div>

          <Card className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-semibold text-slate-900">
                My Reviews ({reviews.length})
              </h2>
            </div>

            {reviews.length === 0 ? (
              <EmptyState
                icon={<Star className="h-5 w-5" aria-hidden="true" />}
                title="No reviews submitted yet"
                description="Your reviews for completed charging sessions will appear here."
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {reviews.map((review) => {
                  const isEditing = editingId === review.id;
                  return (
                    <div
                      key={review.id}
                      className="space-y-3 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {review.chargerId ? (
                              <Link
                                to={`/chargers/${review.chargerId}`}
                                className="hover:text-emerald-700"
                              >
                                {review.chargerTitle}
                              </Link>
                            ) : (
                              <span>
                                {review.chargerTitle} (Listing removed)
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-slate-500">
                            Booking {review.bookingNumber} •{' '}
                            {review.bookingDate}
                          </p>
                        </div>

                        {!isEditing ? (
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => startEditing(review)}
                            >
                              <Pencil
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Edit
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-red-200 text-red-700 hover:bg-red-50"
                              onClick={() => setDeleteTarget(review)}
                            >
                              <Trash2
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Delete
                            </Button>
                          </div>
                        ) : null}
                      </div>

                      {isEditing ? (
                        <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                          {editError ? (
                            <Alert variant="error">{editError}</Alert>
                          ) : null}
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-slate-700">
                              Update Rating
                            </p>
                            <StarRating
                              value={editRating}
                              onChange={setEditRating}
                              label="Edit star rating"
                            />
                          </div>
                          <textarea
                            rows={2}
                            aria-label="Edit review comment"
                            value={editComment}
                            onChange={(e) => setEditComment(e.target.value)}
                            className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                          />
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setEditingId(null)}
                              disabled={isSavingEdit}
                            >
                              Cancel
                            </Button>
                            <Button
                              size="sm"
                              isLoading={isSavingEdit}
                              onClick={() => void handleSaveEdit(review.id)}
                            >
                              Save Review
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <StarRating value={review.rating} size="sm" />
                          {review.comment ? (
                            <p className="text-sm text-slate-700">
                              {review.comment}
                            </p>
                          ) : null}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      )}
    </PageContainer>
  );
}

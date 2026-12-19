import { useCallback, useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { ModerationModal } from '../../components/admin/ModerationModal';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Input } from '../../components/ui/Input';
import { PageHeader } from '../../components/ui/PageHeader';
import { Select } from '../../components/ui/Select';
import { CardListSkeleton } from '../../components/ui/Skeleton';
import { StarRating } from '../../components/ui/StarRating';
import { showToast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import {
  fetchAdminReviews,
  moderateAdminReview,
} from '../../services/admin.service';
import { ApiClientError } from '../../services/api';
import type { AdminPagination, AdminReviewItem } from '../../types/admin';

export function AdminReviewsPage() {
  const { authorizedRequest } = useAuth();
  const [search, setSearch] = useState('');
  const [rating, setRating] = useState<number | ''>('');
  const [moderation, setModeration] = useState('all');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const [reviews, setReviews] = useState<AdminReviewItem[]>([]);
  const [pagination, setPagination] = useState<AdminPagination>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasNextPage: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalAction, setModalAction] = useState<{
    review: AdminReviewItem;
    action: 'HIDE' | 'RESTORE';
  } | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  const loadReviews = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchAdminReviews(authorizedRequest, {
        search: debouncedSearch.trim() || undefined,
        rating,
        moderation,
        page,
        limit: 10,
      });
      setReviews(res.reviews);
      setPagination(res.pagination);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load reviews.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [authorizedRequest, debouncedSearch, rating, moderation, page]);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  async function handleConfirmModeration(reason: string) {
    if (!modalAction) return;
    setIsMutating(true);
    setError(null);
    try {
      const updated = await moderateAdminReview(
        authorizedRequest,
        modalAction.review.id,
        { action: modalAction.action, reason }
      );
      setReviews((prev) =>
        prev.map((r) =>
          r.id === updated.id
            ? {
                ...r,
                isHidden: updated.isHidden,
                moderationReason: updated.moderationReason,
              }
            : r
        )
      );
      showToast(
        modalAction.action === 'HIDE'
          ? 'Review hidden from public ratings.'
          : 'Review restored.'
      );
      setModalAction(null);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to moderate review.'
      );
    } finally {
      setIsMutating(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reviews & Moderation"
        subtitle="Inspect verified customer reviews, spot low-rated or inappropriate feedback, and hide or restore reviews without deleting records."
      />

      <Card padding="sm">
        <div className="grid gap-3 sm:grid-cols-3">
          <Input
            label="Search reviews"
            name="search"
            type="search"
            placeholder="Charger, host, reviewer, or comment..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <Select
            label="Rating filter"
            name="rating"
            value={rating === '' ? '' : String(rating)}
            onChange={(e) => {
              setRating(e.target.value ? Number(e.target.value) : '');
              setPage(1);
            }}
          >
            <option value="">All ratings</option>
            <option value="5">5 stars</option>
            <option value="4">4 stars</option>
            <option value="3">3 stars</option>
            <option value="2">2 stars</option>
            <option value="1">1 star (Flag for review)</option>
          </Select>
          <Select
            label="Moderation status"
            name="moderation"
            value={moderation}
            onChange={(e) => {
              setModeration(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All reviews</option>
            <option value="visible">Publicly visible</option>
            <option value="hidden">Hidden by moderation</option>
          </Select>
        </div>
      </Card>

      {error ? <Alert variant="error">{error}</Alert> : null}

      {isLoading ? (
        <CardListSkeleton count={3} />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={<Star className="h-5 w-5" aria-hidden="true" />}
          title="No reviews found"
          description="Try clearing search or rating filters."
        />
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <Card
              key={review.id}
              className={
                review.isHidden
                  ? 'border-red-200 bg-red-50/30'
                  : 'border-slate-200'
              }
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StarRating value={review.rating} size="sm" />
                    <span className="text-sm font-semibold text-slate-900">
                      {review.chargerTitle}
                    </span>
                    <Badge variant={review.isHidden ? 'error' : 'success'}>
                      {review.isHidden ? 'Hidden' : 'Visible'}
                    </Badge>
                    {review.rating <= 2 && !review.isHidden ? (
                      <Badge variant="warning">Low Rating</Badge>
                    ) : null}
                  </div>

                  <p className="text-xs text-slate-600">
                    Booking {review.bookingNumber} ({review.bookingDate}) •{' '}
                    <strong>Customer:</strong> {review.customer.name} •{' '}
                    <strong>Host:</strong> {review.host.name}
                  </p>

                  {review.comment ? (
                    <p className="text-sm text-slate-800">{review.comment}</p>
                  ) : (
                    <p className="text-xs italic text-slate-500">
                      No written comment provided.
                    </p>
                  )}

                  {review.isHidden && review.moderationReason ? (
                    <p className="text-xs text-red-700">
                      <strong>Moderation reason:</strong>{' '}
                      {review.moderationReason}
                    </p>
                  ) : null}
                </div>

                <div className="shrink-0">
                  {review.isHidden ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() =>
                        setModalAction({ review, action: 'RESTORE' })
                      }
                    >
                      Restore Review
                    </Button>
                  ) : (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setModalAction({ review, action: 'HIDE' })}
                    >
                      Hide Review
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && pagination.totalPages > 1 ? (
        <div className="flex items-center justify-between border-t border-slate-200 pt-4">
          <p className="text-xs text-slate-500">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total}{' '}
            reviews)
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!pagination.hasNextPage}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}

      <ModerationModal
        isOpen={Boolean(modalAction)}
        title={
          modalAction?.action === 'HIDE'
            ? 'Hide Review'
            : 'Restore Review'
        }
        description={
          modalAction
            ? modalAction.action === 'HIDE'
              ? `Hiding this review removes it from public charger/host ratings while keeping the original database record intact.`
              : `Restore this review to public charger and host rating summaries.`
            : ''
        }
        confirmLabel={
          modalAction?.action === 'HIDE'
            ? 'Confirm Hide'
            : 'Confirm Restore'
        }
        confirmVariant={modalAction?.action === 'HIDE' ? 'danger' : 'primary'}
        requireReason
        isLoading={isMutating}
        onConfirm={(reason) => void handleConfirmModeration(reason)}
        onCancel={() => setModalAction(null)}
      />
    </div>
  );
}

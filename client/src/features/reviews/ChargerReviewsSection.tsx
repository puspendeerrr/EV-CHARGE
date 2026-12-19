import { Star } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { StarRating } from '../../components/ui/StarRating';
import type { ChargerReviewsData } from '../../types/review';

interface ChargerReviewsSectionProps {
  reviewsData: ChargerReviewsData;
}

export function ChargerReviewsSection({
  reviewsData,
}: ChargerReviewsSectionProps) {
  const { summary, reviews } = reviewsData;

  return (
    <section id="reviews">
      <Card className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="space-y-0.5">
          <h2 className="text-base font-semibold text-slate-900">
            Reviews & Ratings
          </h2>
          <p className="text-xs text-slate-500">
            Verified reviews from customers with completed bookings.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <StarRating value={summary.averageRating} size="sm" />
          <span className="text-sm font-semibold text-slate-900">
            {summary.totalReviews > 0 ? summary.averageRating.toFixed(1) : '0.0'}
          </span>
          <span className="text-xs text-slate-500">
            ({summary.totalReviews} review
            {summary.totalReviews === 1 ? '' : 's'})
          </span>
        </div>
      </div>

      {summary.totalReviews === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
          <p className="text-sm font-medium text-slate-800">No reviews yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Customers who complete a charging session here can leave a rating
            and review.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Rating Distribution
            </p>
            <div className="space-y-1.5">
              {([5, 4, 3, 2, 1] as const).map((star) => {
                const count = summary.distribution[star];
                const pct =
                  summary.totalReviews > 0
                    ? Math.round((count / summary.totalReviews) * 100)
                    : 0;
                return (
                  <div key={star} className="flex items-center gap-3 text-xs">
                    <span className="flex w-10 items-center gap-1 font-medium text-slate-700">
                      {star}
                      <Star
                        className="h-3 w-3 fill-amber-400 text-amber-500"
                        aria-hidden="true"
                      />
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full bg-amber-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-slate-600">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {reviews.map((review) => (
              <div key={review.id} className="space-y-1.5 py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {review.reviewerName}
                    </span>
                    <StarRating value={review.rating} size="sm" />
                  </div>
                  <span className="text-xs text-slate-500">
                    {new Date(review.createdAt).toLocaleDateString('en-IN')}
                  </span>
                </div>
                {review.comment ? (
                  <p className="text-sm leading-relaxed text-slate-700">
                    {review.comment}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      )}
      </Card>
    </section>
  );
}

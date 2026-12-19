import { Star } from 'lucide-react';

interface StarRatingProps {
  value: number;
  onChange?: (rating: number) => void;
  size?: 'sm' | 'md';
  label?: string;
}

export function StarRating({
  value,
  onChange,
  size = 'md',
  label = 'Rating',
}: StarRatingProps) {
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const isInteractive = typeof onChange === 'function';

  if (isInteractive) {
    return (
      <div
        className="inline-flex items-center gap-1"
        role="group"
        aria-label={label}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= value;
          return (
            <button
              key={star}
              type="button"
              aria-label={`${star} star${star === 1 ? '' : 's'}`}
              aria-pressed={value === star}
              onClick={() => onChange(star)}
              className="rounded p-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              <Star
                className={`${iconSize} ${
                  active
                    ? 'fill-amber-400 text-amber-500'
                    : 'text-slate-300 hover:text-amber-400'
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        return (
          <Star
            key={star}
            className={`${iconSize} ${
              filled ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
            }`}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}

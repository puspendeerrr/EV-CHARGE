import { Card } from './Card';

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-md bg-slate-200/80 ${className}`}
    />
  );
}

export function CardListSkeleton({
  count = 3,
  columns = 1,
}: {
  count?: number;
  columns?: 1 | 2 | 3;
}) {
  const gridClass =
    columns === 3
      ? 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3'
      : columns === 2
        ? 'grid gap-4 sm:grid-cols-2'
        : 'space-y-3';

  return (
    <div className={gridClass} role="status" aria-label="Loading content">
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index} className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-5 w-16" />
          </div>
          <Skeleton className="h-4 w-1/2" />
          <div className="flex gap-2 pt-1">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-5 w-14" />
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 pt-3">
            <Skeleton className="h-6 w-20" />
            <Skeleton className="h-9 w-24" />
          </div>
        </Card>
      ))}
    </div>
  );
}

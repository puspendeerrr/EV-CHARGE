import type { ReactNode } from 'react';
import { Card } from './Card';

interface StatCardProps {
  label: string;
  value: string | number;
  helper?: string;
  icon?: ReactNode;
}

export function StatCard({ label, value, helper, icon }: StatCardProps) {
  return (
    <Card padding="sm" className="flex flex-col justify-between gap-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
          {label}
        </p>
        {icon ? (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            {icon}
          </span>
        ) : null}
      </div>
      <div>
        <p className="text-2xl font-semibold tracking-tight text-slate-900">
          {value}
        </p>
        {helper ? (
          <p className="mt-0.5 text-xs text-slate-500">{helper}</p>
        ) : null}
      </div>
    </Card>
  );
}

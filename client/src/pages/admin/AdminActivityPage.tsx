import { useCallback, useEffect, useState } from 'react';
import { Activity } from 'lucide-react';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageHeader } from '../../components/ui/PageHeader';
import { Select } from '../../components/ui/Select';
import { CardListSkeleton } from '../../components/ui/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { fetchAdminActivityLogs } from '../../services/admin.service';
import { ApiClientError } from '../../services/api';
import type {
  AdminActionType,
  AdminActivityLogItem,
  AdminPagination,
  AdminTargetType,
} from '../../types/admin';

function getActionBadgeVariant(
  action: AdminActionType
): 'neutral' | 'success' | 'warning' | 'error' {
  if (action.endsWith('REACTIVATED') || action.endsWith('RESTORED')) {
    return 'success';
  }
  return 'error';
}

export function AdminActivityPage() {
  const { authorizedRequest } = useAuth();
  const [actionType, setActionType] = useState<AdminActionType | ''>('');
  const [targetType, setTargetType] = useState<AdminTargetType | ''>('');
  const [page, setPage] = useState(1);

  const [logs, setLogs] = useState<AdminActivityLogItem[]>([]);
  const [pagination, setPagination] = useState<AdminPagination>({
    total: 0,
    page: 1,
    limit: 15,
    totalPages: 1,
    hasNextPage: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLogs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchAdminActivityLogs(authorizedRequest, {
        actionType,
        targetType,
        page,
        limit: 15,
      });
      setLogs(res.logs);
      setPagination(res.pagination);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load admin activity logs.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [authorizedRequest, actionType, targetType, page]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Activity Logs"
        subtitle="Immutable audit trail of all account suspensions, charger moderation, and review moderation actions."
      />

      <Card padding="sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label="Target entity"
            name="targetType"
            value={targetType}
            onChange={(e) => {
              setTargetType(e.target.value as AdminTargetType | '');
              setPage(1);
            }}
          >
            <option value="">All entities</option>
            <option value="USER">USER</option>
            <option value="HOST">HOST</option>
            <option value="CHARGER">CHARGER</option>
            <option value="REVIEW">REVIEW</option>
          </Select>

          <Select
            label="Action type"
            name="actionType"
            value={actionType}
            onChange={(e) => {
              setActionType(e.target.value as AdminActionType | '');
              setPage(1);
            }}
          >
            <option value="">All actions</option>
            <option value="USER_SUSPENDED">USER_SUSPENDED</option>
            <option value="USER_REACTIVATED">USER_REACTIVATED</option>
            <option value="HOST_SUSPENDED">HOST_SUSPENDED</option>
            <option value="HOST_REACTIVATED">HOST_REACTIVATED</option>
            <option value="CHARGER_HIDDEN">CHARGER_HIDDEN</option>
            <option value="CHARGER_REACTIVATED">CHARGER_REACTIVATED</option>
            <option value="REVIEW_HIDDEN">REVIEW_HIDDEN</option>
            <option value="REVIEW_RESTORED">REVIEW_RESTORED</option>
          </Select>
        </div>
      </Card>

      {error ? <Alert variant="error">{error}</Alert> : null}

      {isLoading ? (
        <CardListSkeleton count={3} />
      ) : logs.length === 0 ? (
        <EmptyState
          icon={<Activity className="h-5 w-5" aria-hidden="true" />}
          title="No admin activity logged yet"
          description="Moderation and suspension events will be permanently recorded here."
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Timestamp (IST)</th>
                  <th className="px-4 py-3">Admin</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                      {new Date(log.createdAt).toLocaleString('en-IN', {
                        timeZone: 'Asia/Kolkata',
                      })}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-medium text-slate-900">
                        {log.admin.name}
                      </p>
                      <p className="text-slate-500">{log.admin.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={getActionBadgeVariant(log.actionType)}>
                        {log.actionType}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <span className="font-semibold">{log.targetType}</span>
                      <p className="font-mono text-[11px] text-slate-500">
                        {log.targetId}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      {log.reason}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {!isLoading && pagination.totalPages > 1 ? (
        <div className="flex items-center justify-between border-t border-slate-200 pt-4">
          <p className="text-xs text-slate-500">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total}{' '}
            entries)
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
    </div>
  );
}

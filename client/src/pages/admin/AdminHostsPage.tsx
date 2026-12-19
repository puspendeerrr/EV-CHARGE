import { useCallback, useEffect, useState } from 'react';
import { UserCheck } from 'lucide-react';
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
  fetchAdminHostDetails,
  fetchAdminHosts,
  reactivateAdminHost,
  suspendAdminHost,
} from '../../services/admin.service';
import { ApiClientError } from '../../services/api';
import type {
  AdminHostDetailsData,
  AdminHostSummary,
  AdminPagination,
} from '../../types/admin';
import { formatChargerPrice } from '../../types/charger';

export function AdminHostsPage() {
  const { authorizedRequest } = useAuth();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const [hosts, setHosts] = useState<AdminHostSummary[]>([]);
  const [pagination, setPagination] = useState<AdminPagination>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasNextPage: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [details, setDetails] = useState<AdminHostDetailsData | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [modalAction, setModalAction] = useState<{
    host: AdminHostSummary;
    mode: 'suspend' | 'activate';
  } | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  const loadHosts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchAdminHosts(authorizedRequest, {
        search: debouncedSearch.trim() || undefined,
        status,
        page,
        limit: 10,
      });
      setHosts(res.hosts);
      setPagination(res.pagination);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : 'Unable to load hosts.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [authorizedRequest, debouncedSearch, status, page]);

  useEffect(() => {
    void loadHosts();
  }, [loadHosts]);

  async function handleViewHost(userId: string) {
    setDetailsLoading(true);
    setError(null);
    try {
      const res = await fetchAdminHostDetails(authorizedRequest, userId);
      setDetails(res);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load host details.'
      );
    } finally {
      setDetailsLoading(false);
    }
  }

  async function handleConfirmModeration(reason: string) {
    if (!modalAction) return;
    setIsMutating(true);
    setError(null);
    try {
      const updated =
        modalAction.mode === 'suspend'
          ? await suspendAdminHost(
              authorizedRequest,
              modalAction.host.userId,
              reason
            )
          : await reactivateAdminHost(
              authorizedRequest,
              modalAction.host.userId,
              reason || undefined
            );

      setHosts((prev) =>
        prev.map((h) =>
          h.userId === updated.id
            ? {
                ...h,
                isActive: updated.isActive,
                isSuspended: updated.isSuspended,
                suspendedReason: updated.suspendedReason,
              }
            : h
        )
      );
      if (details?.user.id === updated.id) {
        setDetails((prev) =>
          prev
            ? {
                ...prev,
                user: {
                  ...prev.user,
                  isActive: updated.isActive,
                  isSuspended: updated.isSuspended,
                  suspendedReason: updated.suspendedReason,
                },
              }
            : null
        );
      }
      showToast(
        modalAction.mode === 'suspend'
          ? 'Host account suspended.'
          : 'Host account reactivated.'
      );
      setModalAction(null);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to update host account.'
      );
    } finally {
      setIsMutating(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Host Management"
        subtitle="Inspect onboarded hosts, chargers, bookings, and ratings, or suspend/reactivate host accounts."
      />

      <Card padding="sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label="Search hosts"
            name="search"
            type="search"
            placeholder="Host name, email, city, or state..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <Select
            label="Account status"
            name="status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All hosts</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </Select>
        </div>
      </Card>

      {error ? <Alert variant="error">{error}</Alert> : null}

      {detailsLoading ? (
        <Card className="text-sm text-slate-600">Loading host details...</Card>
      ) : details ? (
        <Card className="space-y-4 border-emerald-200">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {details.hostProfile.fullName}
              </h2>
              <p className="text-xs text-slate-600">
                {details.user.email} • {details.hostProfile.phone} •{' '}
                {details.hostProfile.addressLine}, {details.hostProfile.city},{' '}
                {details.hostProfile.state} ({details.hostProfile.pinCode})
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDetails(null)}
            >
              Close Details
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-slate-50 p-3 text-xs">
              <p className="font-semibold text-slate-900">Chargers</p>
              <p className="mt-1 text-slate-700">
                {details.chargers.length} listed
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 text-xs">
              <p className="font-semibold text-slate-900">Host Bookings</p>
              <p className="mt-1 text-slate-700">
                {details.bookings.length} recent booking(s)
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 text-xs">
              <p className="font-semibold text-slate-900">Host Rating</p>
              <div className="mt-1 flex items-center gap-1.5">
                <StarRating
                  value={details.ratingSummary.averageRating}
                  size="sm"
                />
                <span className="font-medium text-slate-800">
                  {details.ratingSummary.totalReviews > 0
                    ? `${details.ratingSummary.averageRating.toFixed(1)} (${details.ratingSummary.totalReviews})`
                    : 'No reviews'}
                </span>
              </div>
            </div>
          </div>

          {details.chargers.length > 0 ? (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Host Chargers
              </h3>
              <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                {details.chargers.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                  >
                    <span className="font-medium text-slate-900">
                      {c.title} ({c.city}) —{' '}
                      {formatChargerPrice(c.price, c.pricingType)}
                    </span>
                    <Badge
                      variant={
                        c.isModeratedHidden
                          ? 'error'
                          : c.isAvailable
                            ? 'success'
                            : 'neutral'
                      }
                    >
                      {c.isModeratedHidden
                        ? 'Admin Hidden'
                        : c.isAvailable
                          ? 'Available'
                          : 'Unavailable'}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </Card>
      ) : null}

      {isLoading ? (
        <CardListSkeleton count={3} />
      ) : hosts.length === 0 ? (
        <EmptyState
          icon={<UserCheck className="h-5 w-5" aria-hidden="true" />}
          title="No hosts found"
          description="Onboarded EV charger hosts will appear here."
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Host</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Stats</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {hosts.map((h) => {
                  const suspended = h.isSuspended || !h.isActive;
                  return (
                    <tr key={h.hostProfileId} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">
                          {h.fullName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {h.email} • {h.phone}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {h.city}, {h.state} ({h.pinCode})
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {h.chargersCount} chargers • {h.bookingsCount} bookings
                        • {h.reviewsCount} reviews
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <Badge
                            variant={h.isHostOnboarded ? 'success' : 'neutral'}
                          >
                            {h.isHostOnboarded ? 'Onboarded' : 'Pending'}
                          </Badge>
                          <Badge variant={suspended ? 'error' : 'success'}>
                            {suspended ? 'Suspended' : 'Active'}
                          </Badge>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => void handleViewHost(h.userId)}
                          >
                            Inspect
                          </Button>
                          {suspended ? (
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() =>
                                setModalAction({ host: h, mode: 'activate' })
                              }
                            >
                              Reactivate
                            </Button>
                          ) : (
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() =>
                                setModalAction({ host: h, mode: 'suspend' })
                              }
                            >
                              Suspend
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {!isLoading && pagination.totalPages > 1 ? (
        <div className="flex items-center justify-between border-t border-slate-200 pt-4">
          <p className="text-xs text-slate-500">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total}{' '}
            hosts)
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
          modalAction?.mode === 'suspend'
            ? 'Suspend Host Account'
            : 'Reactivate Host Account'
        }
        description={
          modalAction
            ? modalAction.mode === 'suspend'
              ? `Suspending ${modalAction.host.fullName} also suspends their underlying user account and hides their chargers from public search.`
              : `Restore host and user access for ${modalAction.host.fullName}.`
            : ''
        }
        confirmLabel={
          modalAction?.mode === 'suspend'
            ? 'Confirm Suspend'
            : 'Confirm Reactivate'
        }
        confirmVariant={
          modalAction?.mode === 'suspend' ? 'danger' : 'primary'
        }
        requireReason={modalAction?.mode === 'suspend'}
        isLoading={isMutating}
        onConfirm={(reason) => void handleConfirmModeration(reason)}
        onCancel={() => setModalAction(null)}
      />
    </div>
  );
}

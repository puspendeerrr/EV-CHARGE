import { useCallback, useEffect, useState } from 'react';
import { PlugZap } from 'lucide-react';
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
import { showToast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import {
  fetchAdminChargerDetails,
  fetchAdminChargers,
  moderateAdminCharger,
} from '../../services/admin.service';
import { ApiClientError } from '../../services/api';
import type {
  AdminChargerDetailsData,
  AdminChargerSummary,
  AdminPagination,
} from '../../types/admin';
import {
  CONNECTOR_OPTIONS,
  formatChargerPrice,
  formatConnectorLabel,
  type ConnectorType,
} from '../../types/charger';

export function AdminChargersPage() {
  const { authorizedRequest } = useAuth();
  const [search, setSearch] = useState('');
  const [connectorType, setConnectorType] = useState<ConnectorType | ''>('');
  const [availability, setAvailability] = useState('all');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const [chargers, setChargers] = useState<AdminChargerSummary[]>([]);
  const [pagination, setPagination] = useState<AdminPagination>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasNextPage: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [details, setDetails] = useState<AdminChargerDetailsData | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [modalAction, setModalAction] = useState<{
    charger: AdminChargerSummary;
    action: 'HIDE' | 'RESTORE';
  } | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  const loadChargers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchAdminChargers(authorizedRequest, {
        search: debouncedSearch.trim() || undefined,
        connectorType,
        availability,
        page,
        limit: 10,
      });
      setChargers(res.chargers);
      setPagination(res.pagination);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load chargers.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [authorizedRequest, debouncedSearch, connectorType, availability, page]);

  useEffect(() => {
    void loadChargers();
  }, [loadChargers]);

  async function handleInspect(chargerId: string) {
    setDetailsLoading(true);
    setError(null);
    try {
      const res = await fetchAdminChargerDetails(authorizedRequest, chargerId);
      setDetails(res);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load charger details.'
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
      const updated = await moderateAdminCharger(
        authorizedRequest,
        modalAction.charger.id,
        { action: modalAction.action, reason }
      );
      setChargers((prev) =>
        prev.map((c) =>
          c.id === updated.id
            ? {
                ...c,
                isModeratedHidden: updated.isModeratedHidden,
                moderationReason: updated.moderationReason,
              }
            : c
        )
      );
      if (details?.charger.id === updated.id) {
        setDetails((prev) =>
          prev
            ? {
                ...prev,
                charger: {
                  ...prev.charger,
                  isModeratedHidden: updated.isModeratedHidden,
                  moderationReason: updated.moderationReason,
                },
              }
            : null
        );
      }
      showToast(
        modalAction.action === 'HIDE'
          ? 'Charger listing hidden from public discovery.'
          : 'Charger listing reactivated.'
      );
      setModalAction(null);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to moderate charger listing.'
      );
    } finally {
      setIsMutating(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Charger Moderation"
        subtitle="Inspect all charger listings, coordinates, and associated bookings, or hide suspicious listings without deleting records."
      />

      <Card padding="sm">
        <div className="grid gap-3 sm:grid-cols-3">
          <Input
            label="Search chargers"
            name="search"
            type="search"
            placeholder="Title, host, city, or PIN code..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <Select
            label="Connector type"
            name="connectorType"
            value={connectorType}
            onChange={(e) => {
              setConnectorType(e.target.value as ConnectorType | '');
              setPage(1);
            }}
          >
            <option value="">All connectors</option>
            {CONNECTOR_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
          <Select
            label="Visibility & Availability"
            name="availability"
            value={availability}
            onChange={(e) => {
              setAvailability(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All chargers</option>
            <option value="available">Available &amp; Visible</option>
            <option value="unavailable">Host Unavailable</option>
            <option value="hidden">Admin Hidden</option>
          </Select>
        </div>
      </Card>

      {error ? <Alert variant="error">{error}</Alert> : null}

      {detailsLoading ? (
        <Card className="text-sm text-slate-600">
          Loading charger details...
        </Card>
      ) : details ? (
        <Card className="space-y-4 border-emerald-200">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {details.charger.title}
              </h2>
              <p className="text-xs text-slate-600">
                {details.charger.address}, {details.charger.city},{' '}
                {details.charger.state} ({details.charger.pinCode})
                {details.charger.latitude !== null &&
                details.charger.longitude !== null
                  ? ` • Coords: ${details.charger.latitude}, ${details.charger.longitude}`
                  : ' • No coordinates stored'}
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

          <p className="text-sm text-slate-700">
            {details.charger.description}
          </p>

          {details.charger.isModeratedHidden &&
          details.charger.moderationReason ? (
            <Alert variant="warning" title="Hidden by Admin Moderation">
              {details.charger.moderationReason}
            </Alert>
          ) : null}

          <div className="grid gap-3 text-xs sm:grid-cols-3">
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="font-semibold text-slate-900">Host</p>
              <p className="mt-1 text-slate-700">
                {details.host.fullName} ({details.host.email})
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="font-semibold text-slate-900">Bookings</p>
              <p className="mt-1 text-slate-700">
                {details.bookings.length} recorded booking(s)
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="font-semibold text-slate-900">Reviews</p>
              <p className="mt-1 text-slate-700">
                {details.reviews.length} review(s)
              </p>
            </div>
          </div>
        </Card>
      ) : null}

      {isLoading ? (
        <CardListSkeleton count={3} />
      ) : chargers.length === 0 ? (
        <EmptyState
          icon={<PlugZap className="h-5 w-5" aria-hidden="true" />}
          title="No chargers found"
          description="Try clearing search or filter criteria."
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Charger</th>
                  <th className="px-4 py-3">Host</th>
                  <th className="px-4 py-3">Specs &amp; Rate</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {chargers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{c.title}</p>
                      <p className="text-xs text-slate-500">
                        {c.city}, {c.state} ({c.pinCode})
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <p className="font-medium">{c.hostName}</p>
                      <p className="text-slate-500">{c.hostEmail}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      {formatConnectorLabel(c.connectorType)} •{' '}
                      {c.chargerPowerKw} kW •{' '}
                      {formatChargerPrice(c.price, c.pricingType)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant={c.isAvailable ? 'success' : 'neutral'}>
                          {c.isAvailable ? 'Available' : 'Unavailable'}
                        </Badge>
                        {c.isModeratedHidden ? (
                          <Badge variant="error">Admin Hidden</Badge>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void handleInspect(c.id)}
                        >
                          Inspect
                        </Button>
                        {c.isModeratedHidden ? (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() =>
                              setModalAction({ charger: c, action: 'RESTORE' })
                            }
                          >
                            Reactivate
                          </Button>
                        ) : (
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() =>
                              setModalAction({ charger: c, action: 'HIDE' })
                            }
                          >
                            Hide
                          </Button>
                        )}
                      </div>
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
            chargers)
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
            ? 'Hide Charger Listing'
            : 'Reactivate Charger Listing'
        }
        description={
          modalAction
            ? modalAction.action === 'HIDE'
              ? `Hiding "${modalAction.charger.title}" removes it from public search and blocks new bookings while preserving all existing booking snapshots.`
              : `Restore "${modalAction.charger.title}" so it can appear in public search when host availability is enabled.`
            : ''
        }
        confirmLabel={
          modalAction?.action === 'HIDE'
            ? 'Confirm Hide'
            : 'Confirm Reactivate'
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

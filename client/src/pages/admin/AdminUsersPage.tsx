import { useCallback, useEffect, useState } from 'react';
import { Users } from 'lucide-react';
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
  fetchAdminUserDetails,
  fetchAdminUsers,
  reactivateAdminUser,
  suspendAdminUser,
} from '../../services/admin.service';
import { ApiClientError } from '../../services/api';
import type {
  AdminPagination,
  AdminSafeUser,
  AdminUserDetailsData,
} from '../../types/admin';

export function AdminUsersPage() {
  const { user: currentAdmin, authorizedRequest } = useAuth();

  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('all');
  const [registeredFrom, setRegisteredFrom] = useState('');
  const [registeredTo, setRegisteredTo] = useState('');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const [users, setUsers] = useState<AdminSafeUser[]>([]);
  const [pagination, setPagination] = useState<AdminPagination>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasNextPage: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedDetails, setSelectedDetails] =
    useState<AdminUserDetailsData | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [modalAction, setModalAction] = useState<{
    target: AdminSafeUser;
    mode: 'suspend' | 'activate';
  } | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchAdminUsers(authorizedRequest, {
        search: debouncedSearch.trim() || undefined,
        role: role || undefined,
        status,
        registeredFrom: registeredFrom || undefined,
        registeredTo: registeredTo || undefined,
        page,
        limit: 10,
      });
      setUsers(res.users);
      setPagination(res.pagination);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load users.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    authorizedRequest,
    debouncedSearch,
    role,
    status,
    registeredFrom,
    registeredTo,
    page,
  ]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  async function handleViewDetails(userId: string) {
    setDetailsLoading(true);
    setError(null);
    try {
      const details = await fetchAdminUserDetails(authorizedRequest, userId);
      setSelectedDetails(details);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load user details.'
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
          ? await suspendAdminUser(
              authorizedRequest,
              modalAction.target.id,
              reason
            )
          : await reactivateAdminUser(
              authorizedRequest,
              modalAction.target.id,
              reason || undefined
            );

      setUsers((prev) =>
        prev.map((u) => (u.id === updated.id ? { ...u, ...updated } : u))
      );
      if (selectedDetails?.user.id === updated.id) {
        setSelectedDetails((prev) =>
          prev ? { ...prev, user: updated } : null
        );
      }
      showToast(
        modalAction.mode === 'suspend'
          ? 'User account suspended.'
          : 'User account reactivated.'
      );
      setModalAction(null);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to update user status.'
      );
    } finally {
      setIsMutating(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        subtitle="Inspect registered accounts, filter by role or status, and suspend or reactivate accounts safely."
      />

      <Card padding="sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Input
            label="Search users"
            name="search"
            type="search"
            placeholder="Name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <Select
            label="Role"
            name="role"
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All roles</option>
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
          </Select>
          <Select
            label="Status"
            name="status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </Select>
          <Input
            label="Registered from"
            name="registeredFrom"
            type="date"
            value={registeredFrom}
            onChange={(e) => {
              setRegisteredFrom(e.target.value);
              setPage(1);
            }}
          />
          <Input
            label="Registered to"
            name="registeredTo"
            type="date"
            value={registeredTo}
            onChange={(e) => {
              setRegisteredTo(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </Card>

      {error ? <Alert variant="error">{error}</Alert> : null}

      {detailsLoading ? (
        <Card className="text-sm text-slate-600">Loading user profile...</Card>
      ) : selectedDetails ? (
        <Card className="space-y-4 border-emerald-200">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                User Details: {selectedDetails.user.name}
              </h2>
              <p className="text-xs text-slate-600">
                {selectedDetails.user.email}
                {selectedDetails.user.phone
                  ? ` • ${selectedDetails.user.phone}`
                  : ''}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedDetails(null)}
            >
              Close Details
            </Button>
          </div>

          {selectedDetails.user.isSuspended &&
          selectedDetails.user.suspendedReason ? (
            <Alert variant="warning" title="Suspension Reason">
              {selectedDetails.user.suspendedReason}
            </Alert>
          ) : null}

          <div className="grid gap-4 text-xs sm:grid-cols-2">
            <div className="rounded-lg bg-slate-50 p-3.5">
              <p className="font-semibold text-slate-900">Host Profile</p>
              {selectedDetails.hostProfile ? (
                <p className="mt-1 text-slate-700">
                  {selectedDetails.hostProfile.fullName} •{' '}
                  {selectedDetails.hostProfile.city},{' '}
                  {selectedDetails.hostProfile.state} (
                  {selectedDetails.hostProfile.pinCode})
                </p>
              ) : (
                <p className="mt-1 text-slate-500">Not onboarded as host</p>
              )}
            </div>

            <div className="rounded-lg bg-slate-50 p-3.5">
              <p className="font-semibold text-slate-900">Account Activity</p>
              <p className="mt-1 text-slate-700">
                {selectedDetails.bookings.length} recent customer booking(s) •{' '}
                {selectedDetails.chargers.length} host charger(s)
              </p>
            </div>
          </div>
        </Card>
      ) : null}

      {isLoading ? (
        <CardListSkeleton count={3} />
      ) : users.length === 0 ? (
        <EmptyState
          icon={<Users className="h-5 w-5" aria-hidden="true" />}
          title="No matching users found"
          description="Adjust search or filter criteria to inspect accounts."
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role &amp; Host</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {users.map((u) => {
                  const isSelf = currentAdmin?.id === u.id;
                  const suspended = u.isSuspended || !u.isActive;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <Badge
                            variant={u.role === 'ADMIN' ? 'success' : 'neutral'}
                          >
                            {u.role}
                          </Badge>
                          {u.isHostOnboarded ? (
                            <Badge variant="neutral">Host</Badge>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={suspended ? 'error' : 'success'}>
                          {suspended ? 'Suspended' : 'Active'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {new Date(u.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => void handleViewDetails(u.id)}
                          >
                            View
                          </Button>
                          {suspended ? (
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() =>
                                setModalAction({ target: u, mode: 'activate' })
                              }
                            >
                              Reactivate
                            </Button>
                          ) : (
                            <Button
                              variant="danger"
                              size="sm"
                              disabled={isSelf}
                              title={
                                isSelf
                                  ? 'Cannot suspend your own active admin account'
                                  : undefined
                              }
                              onClick={() =>
                                setModalAction({ target: u, mode: 'suspend' })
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
            users)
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
            ? 'Suspend User Account'
            : 'Reactivate User Account'
        }
        description={
          modalAction
            ? modalAction.mode === 'suspend'
              ? `Suspending ${modalAction.target.name} (${modalAction.target.email}) will block login and revoke active refresh sessions.`
              : `Restore active access for ${modalAction.target.name} (${modalAction.target.email}).`
            : ''
        }
        reasonLabel={
          modalAction?.mode === 'suspend'
            ? 'Suspension reason'
            : 'Reactivation note (optional)'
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

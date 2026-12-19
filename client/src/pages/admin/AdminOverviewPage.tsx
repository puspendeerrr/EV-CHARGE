import { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  PlugZap,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { CardListSkeleton } from '../../components/ui/Skeleton';
import { StarRating } from '../../components/ui/StarRating';
import { StatCard } from '../../components/ui/StatCard';
import { useAuth } from '../../context/AuthContext';
import { fetchAdminDashboard } from '../../services/admin.service';
import { ApiClientError } from '../../services/api';
import type { AdminDashboardData } from '../../types/admin';
import { formatChargerPrice, formatConnectorLabel } from '../../types/charger';
import {
  formatBookingStatusLabel,
  getBookingStatusBadgeVariant,
} from '../../utils/bookingValidation';

export function AdminOverviewPage() {
  const { authorizedRequest } = useAuth();
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchAdminDashboard(authorizedRequest);
      setData(res);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load admin dashboard statistics.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [authorizedRequest]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Admin Overview"
          subtitle="Live platform metrics, booking overview, and recent marketplace activity."
        />
        <p className="sr-only">Loading admin dashboard...</p>
        <CardListSkeleton count={4} columns={2} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Admin Overview" />
        <Alert variant="error" title="Failed to load dashboard">
          <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
            <span>{error || 'Unable to load admin overview.'}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadDashboard()}
            >
              Retry
            </Button>
          </div>
        </Alert>
      </div>
    );
  }

  const { stats } = data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Overview"
        subtitle="Real-time statistics computed directly from Neon PostgreSQL records."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadDashboard()}
          >
            Refresh Metrics
          </Button>
        }
      />

      {/* Primary KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Users"
          value={stats.totalUsers}
          helper={`${stats.totalCustomers} customers • ${stats.suspendedUsers} suspended`}
          icon={<Users className="h-4 w-4" aria-hidden="true" />}
        />
        <StatCard
          label="Onboarded Hosts"
          value={stats.totalHosts}
          helper="Users with host capabilities"
          icon={<UserCheck className="h-4 w-4" aria-hidden="true" />}
        />
        <StatCard
          label="Total Chargers"
          value={stats.totalChargers}
          helper={`${stats.availableChargers} available • ${stats.unavailableChargers} unavailable (${stats.moderatedHiddenChargers} hidden)`}
          icon={<PlugZap className="h-4 w-4" aria-hidden="true" />}
        />
        <StatCard
          label="Total Reviews"
          value={stats.totalReviews}
          helper={`${stats.hiddenReviews} hidden by moderation`}
          icon={<Star className="h-4 w-4 text-amber-500" aria-hidden="true" />}
        />
      </div>

      {/* Booking Status Overview */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-slate-600" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-900">
              Booking Status Overview
            </h2>
          </div>
          <Link
            to="/admin/bookings"
            className="text-xs font-medium text-emerald-700 hover:underline"
          >
            View all bookings ({stats.totalBookings})
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Total Bookings</p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {stats.totalBookings}
            </p>
          </div>
          <div className="rounded-lg bg-amber-50/70 p-3">
            <p className="text-xs text-amber-800">Pending</p>
            <p className="mt-1 text-xl font-semibold text-amber-950">
              {stats.pendingBookings}
            </p>
          </div>
          <div className="rounded-lg bg-emerald-50/70 p-3">
            <p className="text-xs text-emerald-800">Confirmed</p>
            <p className="mt-1 text-xl font-semibold text-emerald-950">
              {stats.confirmedBookings}
            </p>
          </div>
          <div className="rounded-lg bg-emerald-50 p-3">
            <p className="text-xs text-emerald-900">Completed</p>
            <p className="mt-1 text-xl font-semibold text-emerald-950">
              {stats.completedBookings}
            </p>
          </div>
          <div className="rounded-lg bg-slate-100 p-3">
            <p className="text-xs text-slate-600">Cancelled</p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {stats.cancelledBookings}
            </p>
          </div>
          <div className="rounded-lg bg-red-50/70 p-3">
            <p className="text-xs text-red-800">Rejected</p>
            <p className="mt-1 text-xl font-semibold text-red-950">
              {stats.rejectedBookings}
            </p>
          </div>
        </div>
      </Card>

      {/* Recent Activity Grids */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Registrations
            </h2>
            <Link
              to="/admin/users"
              className="text-xs font-medium text-emerald-700 hover:underline"
            >
              Manage users
            </Link>
          </div>
          {data.recentRegistrations.length === 0 ? (
            <p className="text-sm text-slate-500">No users registered yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recentRegistrations.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">
                      {u.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">{u.email}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Badge variant={u.role === 'ADMIN' ? 'success' : 'neutral'}>
                      {u.role}
                    </Badge>
                    {u.isSuspended ? (
                      <Badge variant="error">Suspended</Badge>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Bookings
            </h2>
            <Link
              to="/admin/bookings"
              className="text-xs font-medium text-emerald-700 hover:underline"
            >
              View all
            </Link>
          </div>
          {data.recentBookings.length === 0 ? (
            <p className="text-sm text-slate-500">No bookings recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recentBookings.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">
                      {b.bookingNumber} — {b.chargerTitle}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {b.bookingDate} • ₹{b.totalAmount.toFixed(2)}
                    </p>
                  </div>
                  <Badge variant={getBookingStatusBadgeVariant(b.status)}>
                    {formatBookingStatusLabel(b.status)}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Charger Listings
            </h2>
            <Link
              to="/admin/chargers"
              className="text-xs font-medium text-emerald-700 hover:underline"
            >
              Moderate chargers
            </Link>
          </div>
          {data.recentChargers.length === 0 ? (
            <p className="text-sm text-slate-500">No chargers listed yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recentChargers.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">
                      {c.title}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {c.city}, {c.state} • {formatConnectorLabel(c.connectorType)}{' '}
                      • {formatChargerPrice(c.price, c.pricingType)}
                    </p>
                  </div>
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
                      ? 'Hidden'
                      : c.isAvailable
                        ? 'Available'
                        : 'Unavailable'}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Reviews
            </h2>
            <Link
              to="/admin/reviews"
              className="text-xs font-medium text-emerald-700 hover:underline"
            >
              Moderate reviews
            </Link>
          </div>
          {data.recentReviews.length === 0 ? (
            <p className="text-sm text-slate-500">No reviews submitted yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recentReviews.map((r) => (
                <div
                  key={r.id}
                  className="space-y-1 py-2.5 text-sm first:pt-0 last:pb-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-medium text-slate-900">
                      {r.chargerTitle}
                    </p>
                    <div className="flex items-center gap-2">
                      <StarRating value={r.rating} size="sm" />
                      {r.isHidden ? <Badge variant="error">Hidden</Badge> : null}
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">
                    By {r.reviewerName} for host {r.hostName}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

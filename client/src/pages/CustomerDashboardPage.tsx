import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Calendar, Settings, ShieldCheck, Zap } from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';
import { CardListSkeleton } from '../components/ui/Skeleton';
import { StatCard } from '../components/ui/StatCard';
import { showToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { ApiClientError } from '../services/api';
import { cancelBookingRequest } from '../services/booking.service';
import { fetchCustomerDashboard } from '../services/dashboard.service';
import type { Booking } from '../types/booking';
import type { CustomerDashboardResponse } from '../types/dashboard';
import {
  formatBookingStatusLabel,
  getBookingStatusBadgeVariant,
} from '../utils/bookingValidation';

export function CustomerDashboardPage() {
  const { user, authorizedRequest } = useAuth();
  const [dashboard, setDashboard] = useState<
    CustomerDashboardResponse['data'] | null
  >(null);
  const [error, setError] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    fetchCustomerDashboard(authorizedRequest)
      .then((data) => {
        if (active) {
          setDashboard(data);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : 'Failed to load your dashboard.'
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [authorizedRequest]);

  async function handleConfirmCancel() {
    if (!cancelTarget || !dashboard) return;
    setIsCancelling(true);
    setError(null);
    try {
      const updated = await cancelBookingRequest(
        authorizedRequest,
        cancelTarget.id
      );
      const nextBookings = dashboard.bookings.map((item) =>
        item.id === updated.id ? updated : item
      );
      const upcomingCount = nextBookings.filter(
        (b) => b.status === 'PENDING' || b.status === 'CONFIRMED'
      ).length;
      setDashboard({
        ...dashboard,
        bookings: nextBookings,
        summary: {
          ...dashboard.summary,
          upcomingBookingsCount: upcomingCount,
        },
      });
      setCancelTarget(null);
      showToast('Booking cancelled.');
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to cancel booking.'
      );
    } finally {
      setIsCancelling(false);
    }
  }

  const activeUser = dashboard?.user ?? user;
  if (!activeUser) {
    return null;
  }

  const allBookings = dashboard?.bookings ?? [];
  const upcomingBookings = allBookings.filter(
    (b) => b.status === 'PENDING' || b.status === 'CONFIRMED'
  );
  const pastBookings = allBookings.filter(
    (b) => b.status !== 'PENDING' && b.status !== 'CONFIRMED'
  );

  return (
    <PageContainer className="space-y-6">
      <PageHeader
        title={`Welcome, ${activeUser.name}`}
        subtitle="Manage your EV charging activity, bookings, and account preferences."
        actions={
          <>
            <Link
              to="/chargers"
              className={buttonVariants({ variant: 'outline', size: 'md' })}
            >
              Find Chargers
            </Link>
            <Link
              to="/reviews"
              className={buttonVariants({ variant: 'outline', size: 'md' })}
            >
              My Reviews
            </Link>
            <Link
              to="/account"
              className={buttonVariants({ variant: 'outline', size: 'md' })}
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
              Account Settings
            </Link>
            {activeUser.isHostOnboarded ? (
              <Link
                to="/host/dashboard"
                className={buttonVariants({ variant: 'primary', size: 'md' })}
              >
                <Zap className="h-4 w-4" aria-hidden="true" />
                Host Dashboard
              </Link>
            ) : (
              <Link
                to="/host/onboarding"
                className={buttonVariants({ variant: 'primary', size: 'md' })}
              >
                <Zap className="h-4 w-4" aria-hidden="true" />
                Become a Host
              </Link>
            )}
          </>
        }
      />

      {error ? <Alert variant="error">{error}</Alert> : null}

      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        title="Confirm Booking Cancellation"
        description={
          cancelTarget ? (
            <>
              Cancel booking <strong>{cancelTarget.bookingNumber}</strong> on{' '}
              {cancelTarget.bookingDate}?
            </>
          ) : null
        }
        confirmLabel="Confirm Cancel"
        cancelLabel="Keep Booking"
        confirmVariant="danger"
        isLoading={isCancelling}
        onConfirm={() => void handleConfirmCancel()}
        onCancel={() => setCancelTarget(null)}
      />

      {isLoading ? (
        <div className="space-y-4">
          <p className="sr-only">Loading dashboard...</p>
          <CardListSkeleton count={2} columns={2} />
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Upcoming Bookings"
              value={dashboard?.summary.upcomingBookingsCount ?? 0}
              helper="Pending or confirmed slots"
              icon={<Calendar className="h-4 w-4" aria-hidden="true" />}
            />
            <StatCard
              label="Total Bookings"
              value={allBookings.length}
              helper="All-time charging requests"
              icon={<Zap className="h-4 w-4" aria-hidden="true" />}
            />
            <StatCard
              label="Saved Chargers"
              value={dashboard?.summary.savedChargersCount ?? 0}
              helper="Bookmarked stations"
              icon={<Bookmark className="h-4 w-4" aria-hidden="true" />}
            />
            <StatCard
              label="Account Mode"
              value={activeUser.isHostOnboarded ? 'Driver + Host' : 'Driver'}
              helper={
                activeUser.isHostOnboarded
                  ? 'Host listing tools active'
                  : 'Host onboarding available'
              }
              icon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}
            />
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="space-y-4 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Account Profile Summary
                  </h2>
                  <p className="text-xs text-slate-500">
                    Unified VoltShare India member account
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="neutral">Role: {activeUser.role}</Badge>
                  <Badge
                    variant={
                      activeUser.isHostOnboarded ? 'success' : 'neutral'
                    }
                  >
                    {activeUser.isHostOnboarded
                      ? 'Host Enabled'
                      : 'Customer Account'}
                  </Badge>
                </div>
              </div>

              <dl className="grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="font-medium text-slate-500">Full Name</dt>
                  <dd className="mt-1 text-slate-900">{activeUser.name}</dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-500">Email Address</dt>
                  <dd className="mt-1 text-slate-900">{activeUser.email}</dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-500">Mobile Number</dt>
                  <dd className="mt-1 text-slate-900">
                    {activeUser.phone || 'Not added'}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-500">
                    Email Verification
                  </dt>
                  <dd className="mt-1 text-slate-900">
                    {activeUser.isEmailVerified
                      ? 'Verified'
                      : 'Pending verification'}
                  </dd>
                </div>
              </dl>
            </Card>

            <Card className="flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-emerald-700">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  <h2 className="text-base font-semibold text-slate-900">
                    {activeUser.isHostOnboarded
                      ? 'Host Mode Active'
                      : 'Share Your Private Charger'}
                  </h2>
                </div>
                <p className="text-sm text-slate-600">
                  {activeUser.isHostOnboarded
                    ? 'Your host profile is verified. Switch to the Host Dashboard anytime while keeping full customer access.'
                    : 'Have a home or workplace EV charger in India? Complete host onboarding using your existing account.'}
                </p>
              </div>

              {activeUser.isHostOnboarded ? (
                <Link
                  to="/host/dashboard"
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50"
                >
                  Open Host Dashboard
                </Link>
              ) : (
                <Link
                  to="/host/onboarding"
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-emerald-700 px-4 text-sm font-medium text-white hover:bg-emerald-800"
                >
                  Start Host Onboarding
                </Link>
              )}
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Calendar
                    className="h-4 w-4 text-slate-500"
                    aria-hidden="true"
                  />
                  <h2 className="text-base font-semibold text-slate-900">
                    My Bookings
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="neutral">
                    {dashboard?.summary.upcomingBookingsCount ?? 0} upcoming
                  </Badge>
                  <Link
                    to="/bookings"
                    className="text-xs font-medium text-emerald-700 hover:underline"
                  >
                    View all
                  </Link>
                </div>
              </div>

              {allBookings.length === 0 ? (
                <EmptyState
                  icon={<Calendar className="h-5 w-5" aria-hidden="true" />}
                  title="No bookings yet"
                  description="Browse available chargers to submit your first charging request."
                  action={
                    <Link
                      to="/chargers"
                      className={buttonVariants({
                        variant: 'primary',
                        size: 'sm',
                      })}
                    >
                      Find Chargers
                    </Link>
                  }
                />
              ) : (
                <div className="space-y-4">
                  {upcomingBookings.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Upcoming
                      </p>
                      <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                        {upcomingBookings.slice(0, 3).map((booking) => (
                          <div
                            key={booking.id}
                            className="space-y-2 p-3 text-sm"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <Link
                                to={`/bookings/${booking.id}`}
                                className="font-semibold text-slate-900 hover:text-emerald-700"
                              >
                                {booking.chargerTitle}
                              </Link>
                              <Badge
                                variant={getBookingStatusBadgeVariant(
                                  booking.status
                                )}
                              >
                                {formatBookingStatusLabel(booking.status)}
                              </Badge>
                            </div>
                            <p className="text-xs text-slate-600">
                              {booking.bookingDate} • {booking.startTime}–
                              {booking.endTime} • ₹
                              {booking.totalAmount.toFixed(2)}
                            </p>
                            <div className="flex flex-wrap items-center gap-3 text-xs">
                              {booking.chargerId ? (
                                <Link
                                  to={`/chargers/${booking.chargerId}`}
                                  className="font-medium text-emerald-700 hover:underline"
                                >
                                  Charger Details
                                </Link>
                              ) : null}
                              <button
                                type="button"
                                onClick={() => setCancelTarget(booking)}
                                className="font-medium text-red-700 hover:underline"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {pastBookings.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Past
                      </p>
                      <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                        {pastBookings.slice(0, 3).map((booking) => (
                          <div
                            key={booking.id}
                            className="flex flex-wrap items-center justify-between gap-2 p-3 text-xs"
                          >
                            <div>
                              <Link
                                to={`/bookings/${booking.id}`}
                                className="font-medium text-slate-900 hover:text-emerald-700"
                              >
                                {booking.chargerTitle}
                              </Link>
                              <p className="text-slate-500">
                                {booking.bookingDate} • ₹
                                {booking.totalAmount.toFixed(2)}
                              </p>
                            </div>
                            <Badge
                              variant={getBookingStatusBadgeVariant(
                                booking.status
                              )}
                            >
                              {formatBookingStatusLabel(booking.status)}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </Card>

            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bookmark
                    className="h-4 w-4 text-slate-500"
                    aria-hidden="true"
                  />
                  <h2 className="text-base font-semibold text-slate-900">
                    Saved Chargers
                  </h2>
                </div>
                <Badge variant="neutral">
                  {dashboard?.summary.savedChargersCount ?? 0} saved
                </Badge>
              </div>
              <EmptyState
                icon={<Bookmark className="h-5 w-5" aria-hidden="true" />}
                title="No saved chargers yet"
                description="Bookmarked charging spots near your home or commute will appear here."
              />
            </Card>
          </div>
        </>
      )}
    </PageContainer>
  );
}

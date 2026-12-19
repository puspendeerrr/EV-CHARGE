import { useCallback, useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Input } from '../../components/ui/Input';
import { PageHeader } from '../../components/ui/PageHeader';
import { Select } from '../../components/ui/Select';
import { CardListSkeleton } from '../../components/ui/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import {
  fetchAdminBookingDetails,
  fetchAdminBookings,
} from '../../services/admin.service';
import { ApiClientError } from '../../services/api';
import type { AdminPagination } from '../../types/admin';
import type { Booking, BookingStatus } from '../../types/booking';
import { formatChargerPrice, formatConnectorLabel } from '../../types/charger';
import {
  formatBookingStatusLabel,
  formatDuration,
  getBookingStatusBadgeVariant,
} from '../../utils/bookingValidation';

export function AdminBookingsPage() {
  const { authorizedRequest } = useAuth();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<BookingStatus | ''>('');
  const [bookingDate, setBookingDate] = useState('');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [pagination, setPagination] = useState<AdminPagination>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasNextPage: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const loadBookings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchAdminBookings(authorizedRequest, {
        search: debouncedSearch.trim() || undefined,
        status,
        bookingDate: bookingDate || undefined,
        page,
        limit: 10,
      });
      setBookings(res.bookings);
      setPagination(res.pagination);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load bookings.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [authorizedRequest, debouncedSearch, status, bookingDate, page]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  async function handleViewDetails(bookingId: string) {
    setDetailsLoading(true);
    setError(null);
    try {
      const res = await fetchAdminBookingDetails(authorizedRequest, bookingId);
      setSelectedBooking(res);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load booking details.'
      );
    } finally {
      setDetailsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Booking Monitoring"
        subtitle="Monitor marketplace bookings, snapshots, and participant records (read-only)."
      />

      <Card padding="sm">
        <div className="grid gap-3 sm:grid-cols-3">
          <Input
            label="Search bookings"
            name="search"
            type="search"
            placeholder="Booking #, customer, host, or charger..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <Select
            label="Booking status"
            name="status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as BookingStatus | '');
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="REJECTED">Rejected</option>
          </Select>
          <Input
            label="Booking date"
            name="bookingDate"
            type="date"
            value={bookingDate}
            onChange={(e) => {
              setBookingDate(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </Card>

      {error ? <Alert variant="error">{error}</Alert> : null}

      {detailsLoading ? (
        <Card className="text-sm text-slate-600">
          Loading booking details...
        </Card>
      ) : selectedBooking ? (
        <Card className="space-y-4 border-emerald-200">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <p className="font-mono text-xs text-slate-500">
                {selectedBooking.bookingNumber}
              </p>
              <h2 className="text-base font-semibold text-slate-900">
                {selectedBooking.chargerTitle}
              </h2>
              <p className="text-xs text-slate-600">
                {selectedBooking.chargerAddress}, {selectedBooking.chargerCity},{' '}
                {selectedBooking.chargerState} ({selectedBooking.chargerPinCode})
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                variant={getBookingStatusBadgeVariant(selectedBooking.status)}
              >
                {formatBookingStatusLabel(selectedBooking.status)}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedBooking(null)}
              >
                Close
              </Button>
            </div>
          </div>

          <dl className="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg bg-slate-50 p-3">
              <dt className="font-medium text-slate-500">Schedule (IST)</dt>
              <dd className="mt-1 font-semibold text-slate-900">
                {selectedBooking.bookingDate} • {selectedBooking.startTime}–
                {selectedBooking.endTime} (
                {formatDuration(selectedBooking.durationMinutes)})
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <dt className="font-medium text-slate-500">Pricing Snapshot</dt>
              <dd className="mt-1 font-semibold text-slate-900">
                ₹{selectedBooking.totalAmount.toFixed(2)} (
                {formatChargerPrice(
                  selectedBooking.unitPrice,
                  selectedBooking.pricingType
                )}
                )
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <dt className="font-medium text-slate-500">Customer</dt>
              <dd className="mt-1 text-slate-800">
                {selectedBooking.customer?.name} (
                {selectedBooking.customer?.email})
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <dt className="font-medium text-slate-500">Host</dt>
              <dd className="mt-1 text-slate-800">
                {selectedBooking.host?.name} ({selectedBooking.host?.email})
              </dd>
            </div>
          </dl>

          <p className="text-xs text-slate-500">
            Payment is handled directly between the customer and charger host.
            VoltShare India does not collect or process payments.
          </p>
        </Card>
      ) : null}

      {isLoading ? (
        <CardListSkeleton count={3} />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<Calendar className="h-5 w-5" aria-hidden="true" />}
          title="No bookings found"
          description="Try clearing search or filter criteria."
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Booking &amp; Charger</th>
                  <th className="px-4 py-3">Customer / Host</th>
                  <th className="px-4 py-3">Schedule</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs font-semibold text-slate-700">
                        {b.bookingNumber}
                      </p>
                      <p className="font-medium text-slate-900">
                        {b.chargerTitle}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatConnectorLabel(b.connectorType)} •{' '}
                        {b.chargerCity}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <p>
                        <strong>Cust:</strong> {b.customer?.name}
                      </p>
                      <p>
                        <strong>Host:</strong> {b.host?.name}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <p className="font-medium">{b.bookingDate}</p>
                      <p>
                        {b.startTime}–{b.endTime}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      ₹{b.totalAmount.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={getBookingStatusBadgeVariant(b.status)}>
                        {formatBookingStatusLabel(b.status)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => void handleViewDetails(b.id)}
                      >
                        View
                      </Button>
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
            bookings)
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

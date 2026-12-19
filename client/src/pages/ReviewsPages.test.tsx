import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from '../components/layout/ProtectedRoute';
import { AuthProvider } from '../context/AuthContext';
import { BookingDetailsPage } from './BookingDetailsPage';
import { ChargerDetailsPage } from './ChargerDetailsPage';
import { CustomerReviewsPage } from './CustomerReviewsPage';
import { HostDashboardPage } from './HostDashboardPage';

const customerUser = {
  id: 'cust-1',
  name: 'Aarav Sharma',
  email: 'aarav@example.com',
  phone: '+919876543210',
  role: 'USER' as const,
  isHostOnboarded: false,
  isEmailVerified: false,
  createdAt: new Date().toISOString(),
};

const hostUser = {
  id: 'host-1',
  name: 'Priya Nair',
  email: 'priya@example.com',
  phone: '+919876543211',
  role: 'USER' as const,
  isHostOnboarded: true,
  isEmailVerified: false,
  createdAt: new Date().toISOString(),
};

const hostProfile = {
  id: 'hp-1',
  userId: 'host-1',
  fullName: 'Priya Nair',
  phone: '+919876543211',
  addressLine: '12 Indiranagar 100 Feet Road',
  city: 'Bengaluru',
  state: 'Karnataka',
  pinCode: '560038',
  acceptedTerms: true,
  termsAcceptedAt: new Date().toISOString(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const sampleCharger = {
  id: '11111111-1111-4111-8111-111111111111',
  hostProfileId: 'hp-1',
  hostUserId: 'host-1',
  hostName: 'Priya Nair',
  title: 'Indiranagar 7.4kW Type 2 Charger',
  description: 'Covered residential parking.',
  address: '12 Indiranagar 100 Feet Road',
  city: 'Bengaluru',
  state: 'Karnataka',
  pinCode: '560038',
  latitude: 12.9784,
  longitude: 77.6408,
  connectorType: 'TYPE_2_AC' as const,
  chargerPowerKw: 7.4,
  pricingType: 'PER_HOUR' as const,
  price: 120,
  isAvailable: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const completedBooking = {
  id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  bookingNumber: 'VS-20261220-123456',
  customerId: 'cust-1',
  hostId: 'host-1',
  chargerId: sampleCharger.id,
  chargerTitle: sampleCharger.title,
  chargerAddress: sampleCharger.address,
  chargerCity: sampleCharger.city,
  chargerState: sampleCharger.state,
  chargerPinCode: sampleCharger.pinCode,
  connectorType: sampleCharger.connectorType,
  chargerPowerKw: sampleCharger.chargerPowerKw,
  bookingDate: '2026-12-20',
  startTime: '10:00',
  endTime: '11:00',
  durationMinutes: 60,
  pricingType: 'PER_HOUR' as const,
  unitPrice: 120,
  estimatedEnergyKwh: null,
  totalAmount: 120,
  isEstimatedPricing: false,
  status: 'COMPLETED' as const,
  customerNote: null,
  hostNote: null,
  cancelledBy: null,
  hasReview: false,
  reviewId: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const createdReview = {
  id: 'rrrrrrrr-rrrr-4rrr-8rrr-rrrrrrrrrrrr',
  bookingId: completedBooking.id,
  bookingNumber: completedBooking.bookingNumber,
  bookingDate: completedBooking.bookingDate,
  chargerId: sampleCharger.id,
  chargerTitle: sampleCharger.title,
  hostId: 'host-1',
  rating: 5,
  comment: 'Fast and reliable!',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function renderWithAuth(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthProvider>
        <Routes>
          <Route path="/chargers/:id" element={<ChargerDetailsPage />} />
          <Route
            path="/bookings/:id"
            element={
              <ProtectedRoute>
                <BookingDetailsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reviews"
            element={
              <ProtectedRoute>
                <CustomerReviewsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/host/dashboard"
            element={
              <ProtectedRoute>
                <HostDashboardPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Phase 07 — Reviews, Ratings & Payment Disclaimer UI', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('validates star selection, submits review, edits, and deletes with confirmation', async () => {
    const editedReview = {
      ...createdReview,
      rating: 4,
      comment: 'Updated comment',
    };

    const fetchMock = vi.fn().mockImplementation(
      (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const method = init?.method ?? 'GET';

        if (url.endsWith('/auth/refresh')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { accessToken: 'mem-token', user: customerUser },
            }),
          });
        }
        if (url.endsWith('/bookings/my')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: {
                bookings: [
                  completedBooking,
                  {
                    ...completedBooking,
                    id: 'pending-id',
                    bookingNumber: 'VS-PENDING',
                    status: 'PENDING',
                  },
                ],
              },
            }),
          });
        }
        if (url.endsWith('/reviews/my')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({ success: true, data: { reviews: [] } }),
          });
        }
        if (url.endsWith('/reviews') && method === 'POST') {
          return Promise.resolve({
            ok: true,
            status: 201,
            json: async () => ({
              success: true,
              data: { review: createdReview },
            }),
          });
        }
        if (url.endsWith(`/reviews/${createdReview.id}`) && method === 'PATCH') {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { review: editedReview },
            }),
          });
        }
        if (
          url.endsWith(`/reviews/${createdReview.id}`) &&
          method === 'DELETE'
        ) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({ success: true, message: 'Deleted' }),
          });
        }
        return Promise.resolve({ ok: true, status: 200, json: async () => ({}) });
      }
    );
    vi.stubGlobal('fetch', fetchMock);

    renderWithAuth('/reviews');

    expect(await screen.findByText('Write a Review')).toBeInTheDocument();
    // Only completed booking should appear in selector (not pending)
    expect(screen.queryByText(/VS-PENDING/)).not.toBeInTheDocument();

    // Validation rejects missing rating
    fireEvent.click(screen.getByRole('button', { name: /submit review/i }));
    expect(
      await screen.findByText(/please select a rating between 1 and 5 stars/i)
    ).toBeInTheDocument();

    // Select 5 stars and submit
    fireEvent.click(screen.getByRole('button', { name: '5 stars' }));
    fireEvent.change(screen.getByLabelText(/comment \(optional\)/i), {
      target: { value: 'Fast and reliable!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /submit review/i }));

    expect(await screen.findByText('My Reviews (1)')).toBeInTheDocument();
    expect(screen.getByText('Fast and reliable!')).toBeInTheDocument();

    // Edit review
    fireEvent.click(screen.getByRole('button', { name: /^edit$/i }));
    fireEvent.change(screen.getByLabelText(/edit review comment/i), {
      target: { value: 'Updated comment' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save review/i }));
    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: /save review/i })
      ).not.toBeInTheDocument();
    });
    expect(screen.getByText('Updated comment')).toBeInTheDocument();

    // Delete with confirmation
    fireEvent.click(screen.getByRole('button', { name: /^delete$/i }));
    expect(
      await screen.findByText('Confirm Review Deletion')
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /confirm delete/i }));

    await waitFor(() => {
      expect(screen.getByText('No reviews submitted yet')).toBeInTheDocument();
    });
  });

  it('displays charger reviews, rating distribution, and empty state on ChargerDetailsPage', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith('/auth/refresh')) {
          return Promise.resolve({
            ok: false,
            status: 401,
            json: async () => ({
              success: false,
              error: { code: 'REFRESH_TOKEN_MISSING', message: 'Missing' },
            }),
          });
        }
        if (url.includes('/reviews/charger/')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: {
                chargerId: sampleCharger.id,
                summary: {
                  averageRating: 4.5,
                  totalReviews: 2,
                  distribution: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 1 },
                },
                reviews: [
                  {
                    id: 'r1',
                    bookingId: 'b1',
                    chargerId: sampleCharger.id,
                    chargerTitle: sampleCharger.title,
                    hostId: 'host-1',
                    rating: 5,
                    comment: 'Very convenient location.',
                    reviewerName: 'Aarav Sharma',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                  },
                ],
              },
            }),
          });
        }
        if (url.includes('/availability')) {
          return Promise.resolve({
            ok: false,
            status: 404,
            json: async () => ({ success: false }),
          });
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ success: true, data: { charger: sampleCharger } }),
        });
      })
    );

    renderWithAuth(`/chargers/${sampleCharger.id}`);

    expect(await screen.findByText('Reviews & Ratings')).toBeInTheDocument();
    expect(screen.getAllByText('4.5').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Rating Distribution')).toBeInTheDocument();
    expect(screen.getByText('Very convenient location.')).toBeInTheDocument();
    expect(
      screen.getByText(/payment is handled directly between the customer/i)
    ).toBeInTheDocument();
  });

  it('displays host average rating, total reviews, recent reviews on HostDashboardPage and payment disclaimer on BookingDetailsPage', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith('/auth/refresh')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { accessToken: 'mem-token', user: hostUser },
            }),
          });
        }
        if (url.endsWith('/host/dashboard')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: {
                user: hostUser,
                hostProfile,
                stats: {
                  totalChargers: 1,
                  pendingBookingRequests: 0,
                  totalEarningsInr: 0,
                },
                chargers: [sampleCharger],
                bookingRequests: [],
                earningsHistory: [],
                ratingSummary: {
                  averageRating: 4.8,
                  totalReviews: 4,
                  distribution: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 3 },
                },
                recentReviews: [
                  {
                    id: 'r2',
                    bookingId: 'b2',
                    chargerId: sampleCharger.id,
                    chargerTitle: sampleCharger.title,
                    hostId: 'host-1',
                    rating: 5,
                    comment: 'Great host support!',
                    reviewerName: 'Rohan Mehta',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                  },
                ],
              },
            }),
          });
        }
        if (url.includes('/bookings/')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              data: { booking: completedBooking },
            }),
          });
        }
        return Promise.resolve({ ok: true, status: 200, json: async () => ({}) });
      })
    );

    renderWithAuth('/host/dashboard');
    expect(
      await screen.findByText('Host Ratings & Recent Reviews')
    ).toBeInTheDocument();
    expect(screen.getByText('4.8')).toBeInTheDocument();
    expect(screen.getByText('(4 reviews)')).toBeInTheDocument();
    expect(screen.getByText('Great host support!')).toBeInTheDocument();

    renderWithAuth(`/bookings/${completedBooking.id}`);
    expect(
      await screen.findByText(
        /payment is handled directly between the customer and charger host\. voltshare india does not collect or process payments\./i
      )
    ).toBeInTheDocument();
  });
});

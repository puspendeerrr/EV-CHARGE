import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AdminLayout } from './components/admin/AdminLayout';
import { MainLayout } from './components/layout/MainLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { PwaProvider } from './context/PwaContext';
import { AccountPage } from './pages/AccountPage';
import { AddChargerPage } from './pages/AddChargerPage';
import { BookingDetailsPage } from './pages/BookingDetailsPage';
import { ChargerAvailabilityPage } from './pages/ChargerAvailabilityPage';
import { ChargerDetailsPage } from './pages/ChargerDetailsPage';
import { CustomerBookingsPage } from './pages/CustomerBookingsPage';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage';
import { CustomerReviewsPage } from './pages/CustomerReviewsPage';
import { EditChargerPage } from './pages/EditChargerPage';
import { HomePage } from './pages/HomePage';
import { HostBookingsPage } from './pages/HostBookingsPage';
import { HostDashboardPage } from './pages/HostDashboardPage';
import { HostOnboardingPage } from './pages/HostOnboardingPage';
import { LoginPage } from './pages/LoginPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { OfflinePage } from './pages/OfflinePage';
import { PublicChargersPage } from './pages/PublicChargersPage';
import { RegisterPage } from './pages/RegisterPage';
import { AdminActivityPage } from './pages/admin/AdminActivityPage';
import { AdminBookingsPage } from './pages/admin/AdminBookingsPage';
import { AdminChargersPage } from './pages/admin/AdminChargersPage';
import { AdminHostsPage } from './pages/admin/AdminHostsPage';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminReviewsPage } from './pages/admin/AdminReviewsPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';

function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <AdminLayout>{children}</AdminLayout>
    </ProtectedRoute>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PwaProvider>
          <Routes>
          <Route
            path="/admin"
            element={
              <AdminShell>
                <AdminOverviewPage />
              </AdminShell>
            }
          />
          <Route
            path="/admin/users"
            element={
              <AdminShell>
                <AdminUsersPage />
              </AdminShell>
            }
          />
          <Route
            path="/admin/hosts"
            element={
              <AdminShell>
                <AdminHostsPage />
              </AdminShell>
            }
          />
          <Route
            path="/admin/chargers"
            element={
              <AdminShell>
                <AdminChargersPage />
              </AdminShell>
            }
          />
          <Route
            path="/admin/bookings"
            element={
              <AdminShell>
                <AdminBookingsPage />
              </AdminShell>
            }
          />
          <Route
            path="/admin/reviews"
            element={
              <AdminShell>
                <AdminReviewsPage />
              </AdminShell>
            }
          />
          <Route
            path="/admin/activity"
            element={
              <AdminShell>
                <AdminActivityPage />
              </AdminShell>
            }
          />

          <Route
            path="*"
            element={
              <MainLayout>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/chargers" element={<PublicChargersPage />} />
                  <Route path="/chargers/:id" element={<ChargerDetailsPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <CustomerDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/bookings"
                    element={
                      <ProtectedRoute>
                        <CustomerBookingsPage />
                      </ProtectedRoute>
                    }
                  />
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
                    path="/notifications"
                    element={
                      <ProtectedRoute>
                        <NotificationsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/host/bookings"
                    element={
                      <ProtectedRoute>
                        <HostBookingsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/host/onboarding"
                    element={
                      <ProtectedRoute>
                        <HostOnboardingPage />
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
                  <Route
                    path="/host/chargers/new"
                    element={
                      <ProtectedRoute>
                        <AddChargerPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/host/chargers/:id/edit"
                    element={
                      <ProtectedRoute>
                        <EditChargerPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/host/chargers/:id/availability"
                    element={
                      <ProtectedRoute>
                        <ChargerAvailabilityPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/account"
                    element={
                      <ProtectedRoute>
                        <AccountPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/offline" element={<OfflinePage />} />
                  <Route path="*" element={<HomePage />} />
                </Routes>
              </MainLayout>
            }
          />
          </Routes>
        </PwaProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

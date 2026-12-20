import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { AdminLayout } from './components/admin/AdminLayout';
import { MainLayout } from './components/layout/MainLayout';
import { PageContainer } from './components/layout/PageContainer';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { CardListSkeleton } from './components/ui/Skeleton';
import { AuthProvider } from './context/AuthContext';
import { PwaProvider } from './context/PwaContext';
import { LEGACY_GUIDE_SLUG_REDIRECTS } from './data/guidesData';
import { HomePage } from './pages/HomePage';
import { OfflinePage } from './pages/OfflinePage';
import { AdminActivityPage } from './pages/admin/AdminActivityPage';
import { AdminBookingsPage } from './pages/admin/AdminBookingsPage';
import { AdminChargersPage } from './pages/admin/AdminChargersPage';
import { AdminHostsPage } from './pages/admin/AdminHostsPage';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminReviewsPage } from './pages/admin/AdminReviewsPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { trackPageView } from './utils/analytics';

const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({ default: m.AccountPage }))
);
const AddChargerPage = lazy(() =>
  import('./pages/AddChargerPage').then((m) => ({ default: m.AddChargerPage }))
);
const BookingDetailsPage = lazy(() =>
  import('./pages/BookingDetailsPage').then((m) => ({
    default: m.BookingDetailsPage,
  }))
);
const ChargerAvailabilityPage = lazy(() =>
  import('./pages/ChargerAvailabilityPage').then((m) => ({
    default: m.ChargerAvailabilityPage,
  }))
);
const ChargerDetailsPage = lazy(() =>
  import('./pages/ChargerDetailsPage').then((m) => ({
    default: m.ChargerDetailsPage,
  }))
);
const CustomerBookingsPage = lazy(() =>
  import('./pages/CustomerBookingsPage').then((m) => ({
    default: m.CustomerBookingsPage,
  }))
);
const CustomerGuidePage = lazy(() =>
  import('./pages/CustomerGuidePage').then((m) => ({
    default: m.CustomerGuidePage,
  }))
);
const CustomerDashboardPage = lazy(() =>
  import('./pages/CustomerDashboardPage').then((m) => ({
    default: m.CustomerDashboardPage,
  }))
);
const CustomerReviewsPage = lazy(() =>
  import('./pages/CustomerReviewsPage').then((m) => ({
    default: m.CustomerReviewsPage,
  }))
);
const EditChargerPage = lazy(() =>
  import('./pages/EditChargerPage').then((m) => ({
    default: m.EditChargerPage,
  }))
);
const FaqPage = lazy(() =>
  import('./pages/FaqPage').then((m) => ({ default: m.FaqPage }))
);
const GuideDetailPage = lazy(() =>
  import('./pages/GuideDetailPage').then((m) => ({
    default: m.GuideDetailPage,
  }))
);
const GuidesPage = lazy(() =>
  import('./pages/GuidesPage').then((m) => ({ default: m.GuidesPage }))
);
const HostBookingsPage = lazy(() =>
  import('./pages/HostBookingsPage').then((m) => ({
    default: m.HostBookingsPage,
  }))
);
const HostDashboardPage = lazy(() =>
  import('./pages/HostDashboardPage').then((m) => ({
    default: m.HostDashboardPage,
  }))
);
const HostGuidePage = lazy(() =>
  import('./pages/HostGuidePage').then((m) => ({
    default: m.HostGuidePage,
  }))
);
const HostOnboardingPage = lazy(() =>
  import('./pages/HostOnboardingPage').then((m) => ({
    default: m.HostOnboardingPage,
  }))
);
const HowItWorksPage = lazy(() =>
  import('./pages/HowItWorksPage').then((m) => ({
    default: m.HowItWorksPage,
  }))
);
const LocalChargingPage = lazy(() =>
  import('./pages/LocalChargingPage').then((m) => ({
    default: m.LocalChargingPage,
  }))
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const NotificationsPage = lazy(() =>
  import('./pages/NotificationsPage').then((m) => ({
    default: m.NotificationsPage,
  }))
);
const PublicChargersPage = lazy(() =>
  import('./pages/PublicChargersPage').then((m) => ({
    default: m.PublicChargersPage,
  }))
);
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const SupportPage = lazy(() =>
  import('./pages/SupportPage').then((m) => ({ default: m.SupportPage }))
);

function RouteLoadingFallback() {
  return (
    <PageContainer className="py-8">
      <CardListSkeleton count={2} columns={1} />
    </PageContainer>
  );
}

function AnalyticsTracker() {
  const location = useLocation();
  useEffect(() => {
    trackPageView(location.pathname, document.title);
  }, [location.pathname]);
  return null;
}

function AdminShell({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <AdminLayout>{children}</AdminLayout>
    </ProtectedRoute>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AnalyticsTracker />
      <AuthProvider>
        <PwaProvider>
          <Suspense fallback={<RouteLoadingFallback />}>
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
                      <Route
                        path="/chargers/:id"
                        element={<ChargerDetailsPage />}
                      />
                      <Route path="/about" element={<AboutPage />} />
                      <Route path="/how-it-works" element={<HowItWorksPage />} />
                      <Route
                        path="/customer-guide"
                        element={<CustomerGuidePage />}
                      />
                      <Route path="/host-guide" element={<HostGuidePage />} />
                      <Route path="/support" element={<SupportPage />} />
                      <Route path="/faq" element={<FaqPage />} />
                      <Route path="/guides" element={<GuidesPage />} />
                      {Object.entries(LEGACY_GUIDE_SLUG_REDIRECTS).map(
                        ([oldSlug, newSlug]) => (
                          <Route
                            key={oldSlug}
                            path={`/guides/${oldSlug}`}
                            element={
                              <Navigate to={`/guides/${newSlug}`} replace />
                            }
                          />
                        )
                      )}
                      <Route path="/guides/:slug" element={<GuideDetailPage />} />
                      <Route
                        path="/ev-charging/:locationSlug"
                        element={<LocalChargingPage />}
                      />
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
                      <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                  </MainLayout>
                }
              />
            </Routes>
          </Suspense>
        </PwaProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

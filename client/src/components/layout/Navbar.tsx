import { useEffect, useState } from 'react';
import { Menu, X, Zap } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { NotificationBell } from '../notifications/NotificationBell';
import { PwaInstallButton } from '../pwa/PwaInstallButton';
import { Button, buttonVariants } from '../ui/Button';
import { LAYOUT_CONTAINER_CLASS } from './PageContainer';

function navLinkClass({ isActive }: { isActive: boolean }): string {
  return `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-emerald-50 text-emerald-800'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`;
}

export function Navbar() {
  const { isAuthenticated, user, logout, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  async function handleLogout() {
    setMobileMenuOpen(false);
    await logout();
    navigate('/login');
  }

  return (
    <header
      className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
    >
      <div
        className={`${LAYOUT_CONTAINER_CLASS} flex h-16 items-center justify-between gap-4`}
      >
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 text-base font-semibold tracking-tight text-slate-900"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-white shadow-2xs">
            <Zap className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>VoltShare India</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/chargers" className={navLinkClass}>
            Chargers
          </NavLink>
          <NavLink to="/guides" className={navLinkClass}>
            Guides
          </NavLink>
          <NavLink to="/faq" className={navLinkClass}>
            FAQ
          </NavLink>

          {isLoading ? null : isAuthenticated && user ? (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/bookings" className={navLinkClass}>
                Bookings
              </NavLink>
              <NavLink to="/reviews" className={navLinkClass}>
                Reviews
              </NavLink>
              <NavLink
                to={
                  user.isHostOnboarded ? '/host/dashboard' : '/host/onboarding'
                }
                className={navLinkClass}
              >
                {user.isHostOnboarded ? 'Host' : 'Become a Host'}
              </NavLink>
              <NavLink to="/account" className={navLinkClass}>
                Account
              </NavLink>
              {user.role === 'ADMIN' ? (
                <NavLink to="/admin" className={navLinkClass}>
                  Admin
                </NavLink>
              ) : null}
            </>
          ) : null}
        </nav>

        <div className="flex items-center gap-2">
          <PwaInstallButton className="hidden md:inline-flex" />
          {isLoading ? null : isAuthenticated && user ? (
            <>
              <NotificationBell />
              <span className="hidden max-w-[140px] truncate rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 lg:inline-block">
                {user.name}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="hidden md:inline-flex"
              >
                Sign out
              </Button>
            </>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                to="/login"
                className={buttonVariants({ variant: 'ghost', size: 'sm' })}
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className={buttonVariants({ variant: 'primary', size: 'sm' })}
              >
                Create account
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen ? (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col space-y-1"
          >
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/chargers" className={navLinkClass}>
              Chargers
            </NavLink>
            <NavLink to="/guides" className={navLinkClass}>
              Guides
            </NavLink>
            <NavLink to="/faq" className={navLinkClass}>
              FAQ
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <PwaInstallButton
              fullWidth
              className="mt-1"
              onAction={() => setMobileMenuOpen(false)}
            />

            {isLoading ? null : isAuthenticated && user ? (
              <>
                <NavLink to="/dashboard" className={navLinkClass}>
                  Dashboard
                </NavLink>
                <NavLink to="/bookings" className={navLinkClass}>
                  Bookings
                </NavLink>
                <NavLink to="/reviews" className={navLinkClass}>
                  Reviews
                </NavLink>
                <NavLink
                  to={
                    user.isHostOnboarded
                      ? '/host/dashboard'
                      : '/host/onboarding'
                  }
                  className={navLinkClass}
                >
                  {user.isHostOnboarded ? 'Host Dashboard' : 'Become a Host'}
                </NavLink>
                <NavLink to="/notifications" className={navLinkClass}>
                  Notifications
                </NavLink>
                <NavLink to="/account" className={navLinkClass}>
                  Account
                </NavLink>
                {user.role === 'ADMIN' ? (
                  <NavLink to="/admin" className={navLinkClass}>
                    Admin
                  </NavLink>
                ) : null}
                <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="truncate text-xs font-medium text-slate-600">
                    Signed in as {user.name}
                  </span>
                  <Button variant="outline" size="sm" onClick={handleLogout}>
                    Sign out
                  </Button>
                </div>
              </>
            ) : (
              <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
                <Link
                  to="/login"
                  className={buttonVariants({ variant: 'outline', size: 'md' })}
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className={buttonVariants({ variant: 'primary', size: 'md' })}
                >
                  Create account
                </Link>
              </div>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}

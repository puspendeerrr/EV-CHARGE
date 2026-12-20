import { Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LAYOUT_CONTAINER_CLASS } from './PageContainer';

export function Footer() {
  const { isAuthenticated, user } = useAuth();

  return (
    <footer
      className="mt-12 border-t border-slate-200 bg-white"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className={`${LAYOUT_CONTAINER_CLASS} py-10`}>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-700 text-white">
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span>VoltShare India — EV Marketplace</span>
            </Link>
            <p className="max-w-xs text-xs leading-relaxed text-slate-600">
              Peer-to-peer EV charging sharing marketplace connecting Indian EV
              drivers with verified private charger hosts.
            </p>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Payment is handled directly between the customer and charger host.
              VoltShare India does not collect or process payments.
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-900">
              Drivers &amp; Regions
            </h3>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>
                <Link to="/chargers" className="hover:text-emerald-700">
                  Find EV Chargers
                </Link>
              </li>
              <li>
                <Link to="/ev-charging/haryana" className="hover:text-emerald-700">
                  EV Charging in Haryana
                </Link>
              </li>
              <li>
                <Link to="/ev-charging/gurgaon" className="hover:text-emerald-700">
                  EV Charging in Gurgaon
                </Link>
              </li>
              <li>
                <Link to="/ev-charging/delhi" className="hover:text-emerald-700">
                  EV Charging in Delhi NCR
                </Link>
              </li>
              <li>
                <Link to="/ev-charging/panipat" className="hover:text-emerald-700">
                  EV Charging in Panipat
                </Link>
              </li>
              <li>
                <Link to="/ev-charging/chandigarh" className="hover:text-emerald-700">
                  EV Charging in Chandigarh
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-900">
              Resources &amp; Guides
            </h3>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>
                <Link to="/how-it-works" className="hover:text-emerald-700">
                  How VoltShare Works
                </Link>
              </li>
              <li>
                <Link to="/guides" className="hover:text-emerald-700">
                  EV Charging Guides
                </Link>
              </li>
              <li>
                <Link to="/customer-guide" className="hover:text-emerald-700">
                  Customer Guide
                </Link>
              </li>
              <li>
                <Link to="/host-guide" className="hover:text-emerald-700">
                  Charger Host Guide
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-emerald-700">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-emerald-700">
                  About VoltShare India
                </Link>
              </li>
              <li>
                <Link to="/support" className="hover:text-emerald-700">
                  Contact &amp; Support
                </Link>
              </li>
              <li>
                <Link to="/bookings" className="hover:text-emerald-700">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link to="/reviews" className="hover:text-emerald-700">
                  My Reviews
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-900">
              Hosts &amp; Account
            </h3>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>
                <Link
                  to={
                    isAuthenticated && user?.isHostOnboarded
                      ? '/host/dashboard'
                      : '/host/onboarding'
                  }
                  className="hover:text-emerald-700"
                >
                  {isAuthenticated && user?.isHostOnboarded
                    ? 'Host Dashboard'
                    : 'Become a Host'}
                </Link>
              </li>
              {isAuthenticated ? (
                <>
                  <li>
                    <Link to="/dashboard" className="hover:text-emerald-700">
                      Customer Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link to="/notifications" className="hover:text-emerald-700">
                      Notifications
                    </Link>
                  </li>
                  <li>
                    <Link to="/account" className="hover:text-emerald-700">
                      Account Settings
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/login" className="hover:text-emerald-700">
                      Sign in
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className="hover:text-emerald-700">
                      Create account
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>VoltShare India — EV Charging Sharing Marketplace</p>
          <p>15A Socket • Type 2 AC • CCS2 DC • CHAdeMO • INR (₹)</p>
        </div>
      </div>
    </footer>
  );
}

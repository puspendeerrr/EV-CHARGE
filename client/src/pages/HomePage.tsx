import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  MapPin,
  PlugZap,
  Search,
  ShieldCheck,
  Star,
  Wallet,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { SeoHead } from '../components/seo/SeoHead';
import { Badge } from '../components/ui/Badge';
import { Button, buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { CardListSkeleton } from '../components/ui/Skeleton';
import { useAuth } from '../context/AuthContext';
import { LOCAL_SEO_PAGES } from '../data/localSeoPages';
import { ChargerCard } from '../features/chargers/ChargerCard';
import { fetchHealthStatus } from '../services/api';
import { fetchPublicChargers } from '../services/charger.service';
import type { HealthResponse } from '../types/api';
import type { Charger } from '../types/charger';
import { buildOrganizationJsonLd, buildWebsiteJsonLd } from '../utils/seo';

export function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [locationQuery, setLocationQuery] = useState('');
  const [featuredChargers, setFeaturedChargers] = useState<Charger[]>([]);
  const [isLoadingChargers, setIsLoadingChargers] = useState(true);

  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    fetchHealthStatus()
      .then((data) => {
        if (mounted) {
          setHealth(data);
        }
      })
      .catch(() => {
        if (mounted) {
          setHealthError('Platform status unavailable');
        }
      });

    fetchPublicChargers({
      limit: 3,
      sortBy: 'newest',
      sortOrder: 'desc',
    })
      .then((result) => {
        if (mounted && Array.isArray(result?.chargers)) {
          setFeaturedChargers(result.chargers);
        }
      })
      .catch(() => {
        if (mounted) {
          setFeaturedChargers([]);
        }
      })
      .finally(() => {
        if (mounted) {
          setIsLoadingChargers(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  function handleHeroSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = locationQuery.trim();
    if (trimmed) {
      navigate(`/chargers?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/chargers');
    }
  }

  return (
    <PageContainer className="space-y-12 py-8 sm:py-10">
      <SeoHead
        title="VoltShare India — Find & Share Private EV Chargers in India"
        description="Discover and book private 15A, Type 2 AC, CCS2 DC, and CHAdeMO EV chargers across India or list your unused charger. Direct customer-host INR settlement."
        canonicalPath="/"
        jsonLd={[buildOrganizationJsonLd(), buildWebsiteJsonLd()]}
      />
      {/* Hero Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10 lg:p-12">
        <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-5">
            <Badge variant="success">India EV Charging Sharing Network</Badge>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem] lg:leading-[1.15]">
              Find trusted private EV chargers or share yours with drivers
              nearby.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-600">
              One unified account lets you discover and book 15A Sockets, Type 2
              AC, CCS2 DC, or CHAdeMO chargers across India — and switch on host
              tools whenever you are ready to list your own charger.
            </p>

            {/* Hero Location Search */}
            <form
              onSubmit={handleHeroSearch}
              className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-2 sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search by city, locality, or PIN code"
                  placeholder="Search by city, locality, or PIN code (e.g. Bengaluru, 560038)"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  className="block h-11 w-full rounded-lg border border-transparent bg-white pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                />
              </div>
              <Button type="submit" size="lg" className="shrink-0">
                Find Chargers
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </form>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {isAuthenticated && user ? (
                <>
                  <Link
                    to="/dashboard"
                    className={buttonVariants({
                      variant: 'secondary',
                      size: 'md',
                    })}
                  >
                    Go to Dashboard
                  </Link>
                  <Link
                    to={
                      user.isHostOnboarded
                        ? '/host/dashboard'
                        : '/host/onboarding'
                    }
                    className={buttonVariants({
                      variant: 'outline',
                      size: 'md',
                    })}
                  >
                    {user.isHostOnboarded ? 'Host Dashboard' : 'Become a Host'}
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    className={buttonVariants({
                      variant: 'secondary',
                      size: 'md',
                    })}
                  >
                    Create free account
                  </Link>
                  <Link
                    to="/login"
                    className={buttonVariants({
                      variant: 'outline',
                      size: 'md',
                    })}
                  >
                    Sign in
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Right Highlight Panel */}
          <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-5">
            <div className="flex items-start gap-3 rounded-lg bg-white p-4 shadow-2xs ring-1 ring-slate-200/70">
              <PlugZap
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Indian Connector Coverage
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  15A Sockets, Type 2 AC, CCS2 DC, and CHAdeMO points for 2W,
                  3W, and 4W EVs.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-lg bg-white p-4 shadow-2xs ring-1 ring-slate-200/70">
              <CalendarClock
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Verified IST Slot Availability
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  Real-time host schedules in Asia/Kolkata timezone with
                  conflict-free booking slots.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-lg bg-white p-4 shadow-2xs ring-1 ring-slate-200/70">
              <Wallet
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Transparent INR Rates
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  Clear per-hour or per-kWh pricing in ₹ set directly by hosts
                  with direct settlement.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            How VoltShare India Works
          </h2>
          <p className="text-sm text-slate-600">
            Simple, transparent scheduling from discovery to charging completion.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="space-y-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
              01
            </span>
            <h3 className="text-base font-semibold text-slate-900">
              Search by City or PIN Code
            </h3>
            <p className="text-sm leading-relaxed text-slate-600">
              Filter available chargers by connector standard, power output in
              kW, INR pricing, and view mapped locations.
            </p>
          </Card>

          <Card className="space-y-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
              02
            </span>
            <h3 className="text-base font-semibold text-slate-900">
              Book an Available Time Window
            </h3>
            <p className="text-sm leading-relaxed text-slate-600">
              Pick a future date and slot within the host&apos;s published IST
              schedule, review the price snapshot, and request confirmation.
            </p>
          </Card>

          <Card className="space-y-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
              03
            </span>
            <h3 className="text-base font-semibold text-slate-900">
              Charge &amp; Share Verified Reviews
            </h3>
            <p className="text-sm leading-relaxed text-slate-600">
              Get instant status notifications, settle directly with the host,
              and rate your completed session to help fellow drivers.
            </p>
          </Card>
        </div>
      </section>

      {/* Featured Available Chargers (Real API Data Only) */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
              Available Chargers
            </h2>
            <p className="text-sm text-slate-600">
              Recently listed active chargers ready for booking requests.
            </p>
          </div>
          <Link
            to="/chargers"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:text-emerald-800 hover:underline"
          >
            View all chargers
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {isLoadingChargers ? (
          <CardListSkeleton count={3} columns={3} />
        ) : featuredChargers.length === 0 ? (
          <EmptyState
            icon={<MapPin className="h-5 w-5" aria-hidden="true" />}
            title="Explore Chargers Across India"
            description="Open the charger directory to search by city, state, PIN code, connector type, or interactive map."
            action={
              <Link
                to="/chargers"
                className={buttonVariants({ variant: 'primary', size: 'sm' })}
              >
                Browse Chargers
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredChargers.map((charger) => (
              <ChargerCard key={charger.id} charger={charger} />
            ))}
          </div>
        )}
      </section>

      {/* Driver & Host Benefits */}
      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-800">
              <Star className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Built for EV Drivers
              </h2>
              <p className="text-xs text-slate-500">
                Reliable home and workplace charging access
              </p>
            </div>
          </div>

          <ul className="space-y-2.5 text-sm text-slate-700">
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span>
                Filter by 15A Socket, Type 2 AC, CCS2 DC, or CHAdeMO connectors
                and exact kW power output.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span>
                See transparent per-hour or per-kWh pricing snapshots before you
                submit a request.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span>
                Read verified reviews from drivers who completed bookings at the
                charger.
              </span>
            </li>
          </ul>
        </Card>

        <Card className="flex flex-col justify-between space-y-5 border-emerald-200/80 bg-emerald-50/30">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Share Your Charger as a Host
                </h2>
                <p className="text-xs text-slate-600">
                  Activate host tools anytime from your existing account
                </p>
              </div>
            </div>

            <ul className="space-y-2.5 text-sm text-slate-700">
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <span>
                  Set your own per-hour or per-kWh rate in INR and toggle listing
                  availability anytime.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <span>
                  Configure custom weekly hours, multiple daily slots, and
                  date-specific blocks.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <span>
                  Review and confirm or decline every incoming booking request
                  with instant notifications.
                </span>
              </li>
            </ul>
          </div>

          <div className="pt-1">
            <Link
              to={
                isAuthenticated && user?.isHostOnboarded
                  ? '/host/dashboard'
                  : '/host/onboarding'
              }
              className={buttonVariants({ variant: 'primary', size: 'md' })}
            >
              {isAuthenticated && user?.isHostOnboarded
                ? 'Manage Host Chargers'
                : 'Become a Host'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Card>
      </section>

      {/* Quick Answers, Regional Discovery & Guides */}
      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-slate-900">
              EV Charging Across Indian Cities
            </h2>
            <Link
              to="/chargers"
              className="text-xs font-medium text-emerald-700 hover:underline"
            >
              All India →
            </Link>
          </div>
          <p className="text-sm text-slate-600">
            Explore dedicated regional pages for commuter corridors, residential
            societies, and highway hubs.
          </p>
          <div className="flex flex-wrap gap-2">
            {LOCAL_SEO_PAGES.map((region) => (
              <Link
                key={region.slug}
                to={`/ev-charging/${region.slug}`}
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
              >
                EV Charging in {region.locationName}
              </Link>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-slate-900">
              EV Charging Answers &amp; Guides
            </h2>
            <Link
              to="/faq"
              className="text-xs font-medium text-emerald-700 hover:underline"
            >
              View all FAQs →
            </Link>
          </div>
          <div className="space-y-2.5 text-sm text-slate-600">
            <p>
              <strong className="text-slate-900">
                How does payment work?
              </strong>{' '}
              Payment is handled directly between the customer and charger host.
              VoltShare India does not collect or process payments.
            </p>
            <p>
              <strong className="text-slate-900">
                Is host address privacy protected?
              </strong>{' '}
              Public pages show only city, state, PIN code, and general area;
              exact street addresses unlock only after booking confirmation.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              to="/how-it-works"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              How It Works
            </Link>
            <Link
              to="/customer-guide"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              Customer Guide
            </Link>
            <Link
              to="/host-guide"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              Host Guide
            </Link>
            <Link
              to="/guides"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              Read EV Guides
            </Link>
            <Link
              to="/about"
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            >
              About VoltShare
            </Link>
            <Link
              to="/support"
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            >
              Support
            </Link>
          </div>
        </Card>
      </section>

      {/* Subtle Live Platform Status */}
      <section className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
        <span>VoltShare India Marketplace Service</span>
        {health ? (
          <Badge
            variant={health.database === 'connected' ? 'success' : 'warning'}
          >
            {health.database === 'connected'
              ? 'API & Database Connected'
              : `API Up — DB: ${health.database}`}
          </Badge>
        ) : healthError ? (
          <Badge variant="error">Offline</Badge>
        ) : (
          <Badge variant="neutral">Checking...</Badge>
        )}
      </section>
    </PageContainer>
  );
}

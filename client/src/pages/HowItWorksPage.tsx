import { ArrowRight, CalendarClock, CheckCircle2, Search, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { SeoHead } from '../components/seo/SeoHead';
import { Badge } from '../components/ui/Badge';
import { buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { BRAND_ENTITY } from '../data/brandEntity';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '../utils/seo';

export function HowItWorksPage() {
  const jsonLd = [
    buildWebPageJsonLd({
      name: 'How VoltShare India Works',
      description:
        'Step-by-step explanation of how EV drivers discover and book private chargers and how charger hosts manage IST schedules and direct INR payments on VoltShare India.',
      path: '/how-it-works',
    }),
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'How VoltShare Works', path: '/how-it-works' },
    ]),
  ];

  return (
    <PageContainer className="space-y-8 py-8">
      <SeoHead
        title="How VoltShare Works — Driver Booking & Host Sharing Flow"
        description="Learn step-by-step how VoltShare India connects EV drivers with private charger hosts: search, IST slot availability, booking approval, address unlock, direct INR payment, and reviews."
        canonicalPath="/how-it-works"
        jsonLd={jsonLd}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link to="/" className="hover:text-emerald-700 hover:underline">
          Home
        </Link>{' '}
        / <span className="text-slate-800">How VoltShare Works</span>
      </nav>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <div className="max-w-3xl space-y-4">
          <Badge variant="success">End-to-End Platform Workflow</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            How {BRAND_ENTITY.name} Works
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            {BRAND_ENTITY.businessModel} Using one account, drivers search
            verified charger specifications and request open IST time slots,
            while hosts manage availability, approve requests, and settle
            directly with drivers.
          </p>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center gap-2">
            <Search className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-slate-900">
              Driver Flow (Find &amp; Book)
            </h2>
          </div>
          <ol className="space-y-3 text-sm text-slate-700">
            <li>
              <strong>1. Search by City, PIN, or Connector:</strong> Filter
              public chargers for 15A Socket, Type 2 AC, CCS2 DC, or CHAdeMO
              and inspect kW power plus INR pricing.
            </li>
            <li>
              <strong>2. Check Live IST Availability:</strong> Review published
              weekly weekday hours and any date-specific exceptions set by the
              host in {BRAND_ENTITY.timezone}.
            </li>
            <li>
              <strong>3. Request a Future Time Slot:</strong> Choose start and
              end times (and estimated kWh for per-kWh chargers). Server
              transactions reject double-bookings automatically.
            </li>
            <li>
              <strong>4. Receive Confirmation &amp; Address:</strong> Exact
              street address and map coordinates unlock once the host updates
              booking status to <strong>CONFIRMED</strong>.
            </li>
            <li>
              <strong>5. Charge, Settle Directly &amp; Review:</strong>{' '}
              {BRAND_ENTITY.paymentModel} Leave a verified 1–5 star review once
              marked COMPLETED.
            </li>
          </ol>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center gap-2">
            <CalendarClock
              className="h-5 w-5 text-emerald-700"
              aria-hidden="true"
            />
            <h2 className="text-lg font-semibold text-slate-900">
              Host Flow (List &amp; Manage)
            </h2>
          </div>
          <ol className="space-y-3 text-sm text-slate-700">
            <li>
              <strong>1. Activate Host Onboarding:</strong> Complete one-time
              host onboarding on your existing user account without losing any
              driver access.
            </li>
            <li>
              <strong>2. Publish Charger Specifications:</strong> Add connector
              type, kW output, per-hour or per-kWh INR pricing, street address
              (protected privately), and optional coordinates.
            </li>
            <li>
              <strong>3. Set Weekly Hours &amp; Blocked Dates:</strong> Enable
              specific weekdays, define multiple time windows per day, and mark
              unavailable or custom-hours dates.
            </li>
            <li>
              <strong>4. Review Incoming Requests:</strong> Receive in-app
              notifications, inspect requested IST slots, and confirm or decline
              with optional host notes.
            </li>
            <li>
              <strong>5. Settle Directly &amp; Mark Completed:</strong> Receive
              direct INR payment from the customer and mark confirmed sessions
              completed cleanly.
            </li>
          </ol>
        </Card>
      </section>

      <Card className="space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-slate-900">
            Key Rules &amp; Booking Status Lifecycle
          </h2>
        </div>
        <div className="grid gap-3 text-sm text-slate-600 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-lg border border-slate-200 p-3">
            <p className="font-semibold text-slate-900">PENDING</p>
            <p className="mt-1 text-xs">
              Slot reserved against overlaps; exact address still hidden.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 p-3">
            <p className="font-semibold text-slate-900">CONFIRMED</p>
            <p className="mt-1 text-xs">
              Host approved; exact charger address unlocked for customer.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 p-3">
            <p className="font-semibold text-slate-900">REJECTED</p>
            <p className="mt-1 text-xs">
              Declined by host; slot re-opens for other bookings.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 p-3">
            <p className="font-semibold text-slate-900">CANCELLED</p>
            <p className="mt-1 text-xs">
              Cancelled before completion by customer or host.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 p-3">
            <p className="font-semibold text-slate-900">COMPLETED</p>
            <p className="mt-1 text-xs">
              Session finished by host; customer can submit a review.
            </p>
          </div>
        </div>
        <p className="flex items-start gap-2 pt-1 text-xs text-slate-600">
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          <span>{BRAND_ENTITY.paymentModel}</span>
        </p>
      </Card>

      <Card className="flex flex-wrap items-center justify-between gap-4 bg-slate-50">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Choose Your Next Step
          </h2>
          <p className="text-sm text-slate-600">
            Dive deeper into driver or host workflows or jump straight to live
            chargers.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/chargers"
            className={buttonVariants({ variant: 'primary', size: 'md' })}
          >
            Find Chargers
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/customer-guide"
            className={buttonVariants({ variant: 'outline', size: 'md' })}
          >
            Customer Guide
          </Link>
          <Link
            to="/host-guide"
            className={buttonVariants({ variant: 'outline', size: 'md' })}
          >
            Charger Host Guide
          </Link>
          <Link
            to="/register"
            className={buttonVariants({ variant: 'ghost', size: 'md' })}
          >
            Create Account
          </Link>
        </div>
      </Card>
    </PageContainer>
  );
}

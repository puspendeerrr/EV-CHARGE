import { ArrowRight, CheckCircle2, PlugZap, ShieldCheck, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { SeoHead } from '../components/seo/SeoHead';
import { Badge } from '../components/ui/Badge';
import { buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { BRAND_ENTITY } from '../data/brandEntity';
import {
  buildBreadcrumbJsonLd,
  buildOrganizationJsonLd,
  buildWebPageJsonLd,
} from '../utils/seo';

export function AboutPage() {
  const jsonLd = [
    buildOrganizationJsonLd(),
    buildWebPageJsonLd({
      type: 'AboutPage',
      name: 'About VoltShare India',
      description: `${BRAND_ENTITY.businessModel} ${BRAND_ENTITY.customerFunctionality} ${BRAND_ENTITY.hostFunctionality} ${BRAND_ENTITY.paymentModel}`,
      path: '/about',
    }),
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'About VoltShare India', path: '/about' },
    ]),
  ];

  return (
    <PageContainer className="space-y-8 py-8">
      <SeoHead
        title="About VoltShare India — Two-Sided EV Charging Marketplace"
        description={`${BRAND_ENTITY.name} is an ${BRAND_ENTITY.category} for ${BRAND_ENTITY.market}. ${BRAND_ENTITY.businessModel} ${BRAND_ENTITY.paymentModel}`}
        canonicalPath="/about"
        jsonLd={jsonLd}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link to="/" className="hover:text-emerald-700 hover:underline">
          Home
        </Link>{' '}
        / <span className="text-slate-800">About VoltShare India</span>
      </nav>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <div className="max-w-3xl space-y-4">
          <Badge variant="success">Brand Entity &amp; Overview</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            About {BRAND_ENTITY.name}
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            <strong>{BRAND_ENTITY.name}</strong> (
            <span className="font-mono text-sm">voltshare.algorithyum.in</span>)
            is a two-sided <strong>{BRAND_ENTITY.category}</strong> for{' '}
            <strong>{BRAND_ENTITY.market}</strong>.{' '}
            {BRAND_ENTITY.businessModel} Drivers discover available private
            chargers and request scheduled bookings, while hosts list and manage
            compatible private EV chargers.
          </p>
        </div>
      </section>

      {/* Canonical Entity Fact Sheet */}
      <Card className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Verified Platform Fact Sheet
        </h2>
        <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg bg-slate-50 p-3.5">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Brand &amp; Category
            </dt>
            <dd className="mt-1 font-medium text-slate-900">
              {BRAND_ENTITY.name} — {BRAND_ENTITY.category}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3.5">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Market &amp; Currency
            </dt>
            <dd className="mt-1 font-medium text-slate-900">
              {BRAND_ENTITY.market} • {BRAND_ENTITY.currency} •{' '}
              {BRAND_ENTITY.timezone}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3.5">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Account Model
            </dt>
            <dd className="mt-1 font-medium text-slate-900">
              Unified customer &amp; optional host account
            </dd>
          </div>
        </dl>
      </Card>

      <section className="grid gap-6 md:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">
            For EV Users (Customers)
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            {BRAND_ENTITY.customerFunctionality} Filter public listings by city,
            state, 6-digit Indian PIN code, connector type, charging power
            (kW), and per-hour or per-kWh INR rate, inspect host IST schedules,
            and submit conflict-free booking requests.
          </p>
          <Link
            to="/customer-guide"
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
          >
            Read Customer Guide →
          </Link>
        </Card>

        <Card className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">
            For Private Charger Owners (Hosts)
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            {BRAND_ENTITY.hostFunctionality} Activate host onboarding on your
            existing account, configure weekly IST windows and blocked dates,
            choose per-hour or per-kWh INR pricing, and manually confirm or
            reject incoming requests.
          </p>
          <Link
            to="/host-guide"
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
          >
            Read Charger Host Guide →
          </Link>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <PlugZap className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-900">
              Supported Connectors
            </h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-600">
            {BRAND_ENTITY.connectors.map((c) => (
              <li key={c.code}>
                • <strong className="text-slate-900">{c.label}</strong> (
                {c.typicalPower})
              </li>
            ))}
          </ul>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-900">
              Direct Payment Model
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            {BRAND_ENTITY.paymentModel} Booking summaries show transparent INR
            snapshots (with per-kWh bookings clearly marked as estimates) before
            you submit a request.
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="h-5 w-5 text-emerald-700"
              aria-hidden="true"
            />
            <h2 className="text-base font-semibold text-slate-900">
              Host Privacy Safeguards
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            {BRAND_ENTITY.privacyGuarantee}
          </p>
          <p className="flex items-start gap-2 text-xs text-slate-600">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <span>No private phone numbers or emails exposed on public pages.</span>
          </p>
        </Card>
      </section>

      <Card className="flex flex-wrap items-center justify-between gap-4 bg-slate-50">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-slate-900">
            Explore Platform Workflows &amp; Guides
          </h2>
          <p className="text-sm text-slate-600">
            Learn how bookings work end-to-end or browse active listings across
            India.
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
            to="/how-it-works"
            className={buttonVariants({ variant: 'outline', size: 'md' })}
          >
            Learn How It Works
          </Link>
          <Link
            to="/host/onboarding"
            className={buttonVariants({ variant: 'outline', size: 'md' })}
          >
            List Your Charger
          </Link>
          <Link
            to="/support"
            className={buttonVariants({ variant: 'ghost', size: 'md' })}
          >
            Support Info
          </Link>
        </div>
      </Card>
    </PageContainer>
  );
}

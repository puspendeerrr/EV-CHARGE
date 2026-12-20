import { ArrowRight, CheckCircle2, PlugZap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { SeoHead } from '../components/seo/SeoHead';
import { Badge } from '../components/ui/Badge';
import { buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { BRAND_ENTITY } from '../data/brandEntity';
import { CUSTOMER_FAQ_ITEMS } from '../data/faqData';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '../utils/seo';

export function CustomerGuidePage() {
  const jsonLd = [
    buildWebPageJsonLd({
      name: 'VoltShare India Customer Guide — Finding & Booking EV Chargers',
      description:
        'Complete customer handbook for EV drivers in India: connector compatibility checks, IST slot booking, per-hour vs per-kWh estimates, direct payments, and reviews.',
      path: '/customer-guide',
    }),
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Customer Guide', path: '/customer-guide' },
    ]),
  ];

  return (
    <PageContainer className="space-y-8 py-8">
      <SeoHead
        title="EV Driver Customer Guide — How to Book Private Chargers"
        description="Everything Indian EV car and scooter riders need before booking a private charger on VoltShare India: connector check, IST schedule verification, pricing snapshots, and direct payment."
        canonicalPath="/customer-guide"
        jsonLd={jsonLd}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link to="/" className="hover:text-emerald-700 hover:underline">
          Home
        </Link>{' '}
        / <span className="text-slate-800">Customer Guide</span>
      </nav>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <div className="max-w-3xl space-y-4">
          <Badge variant="success">EV Driver Handbook</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            {BRAND_ENTITY.name} Customer Guide
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            {BRAND_ENTITY.customerFunctionality} Follow this checklist to select
            a compatible charger, verify host availability, understand pricing,
            and complete a smooth charging session.
          </p>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <PlugZap className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-slate-900">
              1. Verify Vehicle &amp; Connector Match
            </h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-600">
            {BRAND_ENTITY.connectors.map((c) => (
              <li key={c.code}>
                • <strong className="text-slate-900">{c.label}:</strong>{' '}
                {c.bestFor} ({c.typicalPower})
              </li>
            ))}
          </ul>
        </Card>

        <Card className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">
            2. Understand Pricing Snapshots vs Estimates
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            <strong>Per-Hour (₹/hr):</strong> Exact total equals requested
            duration in hours multiplied by the host&apos;s hourly unit price.
          </p>
          <p className="text-sm leading-relaxed text-slate-600">
            <strong>Per-kWh (₹/kWh):</strong> VoltShare calculates an{' '}
            <em>estimated</em> total from the expected energy kWh you enter at
            booking time until actual consumption is settled directly with the
            host.
          </p>
          <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
            {BRAND_ENTITY.paymentModel}
          </p>
        </Card>
      </section>

      <Card className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          Pre-Booking Verification Checklist
        </h2>
        <ul className="grid gap-2.5 text-sm text-slate-700 sm:grid-cols-2">
          <li className="flex items-start gap-2">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <span>Confirm city, PIN code, and general locality fit your route.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <span>Check weekly IST schedule and date exceptions before requesting.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <span>
              Bring your own portable EVSE cable if booking a 15A domestic socket.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <span>
              Wait for status <strong>CONFIRMED</strong> before traveling—exact
              street address unlocks upon confirmation.
            </span>
          </li>
        </ul>
      </Card>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-900">
            Top Customer Questions
          </h2>
          <Link
            to="/faq#customer-faq-heading"
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            All 18 FAQs →
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {CUSTOMER_FAQ_ITEMS.slice(0, 4).map((item) => (
            <Card key={item.id} className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-900">
                {item.question}
              </h3>
              <p className="text-sm text-slate-600">{item.shortAnswer}</p>
            </Card>
          ))}
        </div>
      </section>

      <Card className="flex flex-wrap items-center justify-between gap-4 bg-slate-50">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-slate-900">
            Ready to Find a Charger?
          </h2>
          <p className="text-sm text-slate-600">
            Search live listings by PIN code, connector type, and IST slots.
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
            to="/register"
            className={buttonVariants({ variant: 'outline', size: 'md' })}
          >
            Create Account
          </Link>
          <Link
            to="/how-it-works"
            className={buttonVariants({ variant: 'ghost', size: 'md' })}
          >
            Learn How It Works
          </Link>
        </div>
      </Card>
    </PageContainer>
  );
}

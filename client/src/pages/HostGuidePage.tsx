import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { SeoHead } from '../components/seo/SeoHead';
import { Badge } from '../components/ui/Badge';
import { buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { BRAND_ENTITY } from '../data/brandEntity';
import { HOST_FAQ_ITEMS } from '../data/faqData';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '../utils/seo';

export function HostGuidePage() {
  const jsonLd = [
    buildWebPageJsonLd({
      name: 'VoltShare India Charger Host Guide — Listing & Managing EV Chargers',
      description:
        'Complete guide for private EV charger hosts in India: onboarding, supported connectors, INR pricing control, weekly IST schedules, date overrides, safety, and direct settlement.',
      path: '/host-guide',
    }),
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Charger Host Guide', path: '/host-guide' },
    ]),
  ];

  return (
    <PageContainer className="space-y-8 py-8">
      <SeoHead
        title="Charger Host Guide — Share Your Private EV Charger Safely"
        description="Learn how private EV charger owners in India list 15A, Type 2 AC, CCS2 DC, or CHAdeMO chargers on VoltShare India, set INR prices, control IST availability, and protect address privacy."
        canonicalPath="/host-guide"
        jsonLd={jsonLd}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link to="/" className="hover:text-emerald-700 hover:underline">
          Home
        </Link>{' '}
        / <span className="text-slate-800">Charger Host Guide</span>
      </nav>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <div className="max-w-3xl space-y-4">
          <Badge variant="success">Host Operations Handbook</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            {BRAND_ENTITY.name} Charger Host Guide
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            {BRAND_ENTITY.hostFunctionality} Activate host tools directly from
            your existing VoltShare account, maintain full schedule and price
            control, and keep your street address private until you confirm a
            booking.
          </p>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">
            Host Capabilities &amp; Controls
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-700">
            <li className="flex items-start gap-2">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span>
                List 15A Socket, Type 2 AC, CCS2 DC, or CHAdeMO units with
                verified kW rating.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span>
                Choose per-hour (₹/hr) or per-kWh (₹/kWh) pricing in INR and
                update rates anytime.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span>
                Configure Monday–Sunday IST schedules, multiple daily slots,
                blocked dates, and custom date windows.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span>
                Confirm or decline every incoming PENDING request with optional
                gate or parking notes.
              </span>
            </li>
          </ul>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="h-5 w-5 text-emerald-700"
              aria-hidden="true"
            />
            <h2 className="text-lg font-semibold text-slate-900">
              Host Responsibilities, Safety &amp; Honest Expectations
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            Hosts must ensure proper earthing, MCB/RCCB protection, accurate
            connector/kW details, and safe vehicle access. For apartments or RWAs,
            confirm housing society rules before sharing private bays.
          </p>
          <p className="rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
            <strong>No Guaranteed Earnings Claims:</strong> Booking volume
            depends on local EV demand, pricing, and open hours.{' '}
            {BRAND_ENTITY.paymentModel}
          </p>
        </Card>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-900">
            Top Host Questions
          </h2>
          <Link
            to="/faq#host-faq-heading"
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            All Host FAQs →
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {HOST_FAQ_ITEMS.slice(0, 4).map((item) => (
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
            Ready to Share Your Charger?
          </h2>
          <p className="text-sm text-slate-600">
            Complete host onboarding from your unified VoltShare account.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/host/onboarding"
            className={buttonVariants({ variant: 'primary', size: 'md' })}
          >
            List Your Charger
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

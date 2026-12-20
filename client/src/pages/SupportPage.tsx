import { ArrowRight, Bell, HelpCircle, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { SeoHead } from '../components/seo/SeoHead';
import { Badge } from '../components/ui/Badge';
import { buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { BRAND_ENTITY } from '../data/brandEntity';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '../utils/seo';

export function SupportPage() {
  const jsonLd = [
    buildWebPageJsonLd({
      name: 'Support & Platform Help — VoltShare India',
      description:
        'Official support, booking coordination, account safety, and issue reporting information for VoltShare India EV drivers and hosts.',
      path: '/support',
    }),
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Support', path: '/support' },
    ]),
  ];

  return (
    <PageContainer className="space-y-8 py-8">
      <SeoHead
        title="Support & Contact Information — VoltShare India"
        description="Get help with VoltShare India bookings, host onboarding, in-app notifications, direct payment questions, and platform bug reports."
        canonicalPath="/support"
        jsonLd={jsonLd}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link to="/" className="hover:text-emerald-700 hover:underline">
          Home
        </Link>{' '}
        / <span className="text-slate-800">Support</span>
      </nav>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <div className="max-w-3xl space-y-4">
          <Badge variant="success">Help &amp; Support</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            {BRAND_ENTITY.name} Support Information
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            Find answers to booking, schedule, payment, and account questions on{' '}
            <strong>{BRAND_ENTITY.name}</strong> without guesswork.
          </p>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-900">
              Booking &amp; Session Coordination
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            Once a booking is <strong>CONFIRMED</strong>, verified booking
            details show participant contact info and the exact charger street
            address inside <strong>My Bookings</strong> and{' '}
            <strong>Host Bookings</strong>.
          </p>
          <Link
            to="/bookings"
            className="inline-block text-xs font-semibold text-emerald-700 hover:underline"
          >
            Go to My Bookings →
          </Link>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <HelpCircle
              className="h-5 w-5 text-emerald-700"
              aria-hidden="true"
            />
            <h2 className="text-base font-semibold text-slate-900">
              Self-Service Answers &amp; Guides
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            Browse all 18 Customer and Host FAQs, connector comparisons, and
            direct payment guidelines in our knowledge center.
          </p>
          <div className="flex flex-wrap gap-3 text-xs font-semibold text-emerald-700">
            <Link to="/faq" className="hover:underline">
              View FAQ →
            </Link>
            <Link to="/how-it-works" className="hover:underline">
              How It Works →
            </Link>
          </div>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <ShieldAlert
              className="h-5 w-5 text-emerald-700"
              aria-hidden="true"
            />
            <h2 className="text-base font-semibold text-slate-900">
              Technical Issues &amp; Feedback
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            For technical bug reports on the web app or PWA, open an issue on
            the official project tracker without posting private passwords,
            tokens, or home addresses.
          </p>
          <a
            href={BRAND_ENTITY.officialRepoIssuesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs font-semibold text-emerald-700 hover:underline"
          >
            GitHub Issue Tracker →
          </a>
        </Card>
      </section>

      <Card className="space-y-2 bg-slate-50 text-sm text-slate-600">
        <p className="font-semibold text-slate-900">
          Direct Settlement Reminder
        </p>
        <p>{BRAND_ENTITY.paymentModel}</p>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Link
          to="/chargers"
          className={buttonVariants({ variant: 'primary', size: 'md' })}
        >
          Find Chargers
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          to="/host/onboarding"
          className={buttonVariants({ variant: 'outline', size: 'md' })}
        >
          List Your Charger
        </Link>
      </div>
    </PageContainer>
  );
}

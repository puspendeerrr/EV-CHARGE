import { ArrowRight, CheckCircle2, PlugZap, ShieldCheck, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { SeoHead } from '../components/seo/SeoHead';
import { Badge } from '../components/ui/Badge';
import { buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import {
  buildBreadcrumbJsonLd,
  buildCanonicalUrl,
  buildOrganizationJsonLd,
} from '../utils/seo';

export function AboutPage() {
  const jsonLd = [
    buildOrganizationJsonLd(),
    {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: 'About VoltShare India',
      url: buildCanonicalUrl('/about'),
      inLanguage: 'en-IN',
      description:
        'Overview of VoltShare India, a peer-to-peer EV charging sharing marketplace connecting EV drivers with private charger hosts across India.',
    },
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'About VoltShare India', path: '/about' },
    ]),
  ];

  return (
    <PageContainer className="space-y-8 py-8">
      <SeoHead
        title="About VoltShare India — Peer-to-Peer EV Charger Sharing"
        description="Learn what VoltShare India is, how private EV charger sharing works across 15A, Type 2 AC, CCS2 DC, and CHAdeMO points, our privacy rules, and direct INR payment model."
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
          <Badge variant="success">GEO &amp; Platform Overview</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            About VoltShare India
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            <strong>VoltShare India</strong> (
            <span className="font-mono text-sm">voltshare.algorithyum.in</span>)
            is a web-based peer-to-peer EV charging sharing marketplace built
            specifically for India. It connects electric two-wheeler,
            three-wheeler, and four-wheeler EV drivers with private charger
            owners who want to share unused charging capacity.
          </p>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">
            The Problem VoltShare Addresses
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            While electric cars and scooters are growing rapidly across Indian
            cities and highways, public charging stations remain concentrated in
            select malls and arterial corridors. Many apartment residents and
            intercity commuters lack convenient neighborhood access—even as
            thousands of private home and commercial chargers sit idle during the
            day or night.
          </p>
        </Card>

        <Card className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">
            One Unified Account for Drivers &amp; Hosts
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            VoltShare uses a single user account architecture. Any registered EV
            driver can discover and book chargers immediately, and activate host
            tools whenever ready through one-time host onboarding—without
            creating separate customer and host logins.
          </p>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <PlugZap className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-900">
              Supported Indian Connectors
            </h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-600">
            <li>• 15A Socket (typically ~3.3 kW for 2W/3W EVs)</li>
            <li>• Type 2 AC (home &amp; commercial AC wallboxes)</li>
            <li>• CCS2 DC (fast DC passenger vehicle charging)</li>
            <li>• CHAdeMO (legacy compatible DC fast ports)</li>
          </ul>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-900">
              Transparent Direct Payment Model
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            Hosts configure pricing in <strong>INR (₹)</strong> per hour or per
            kWh, and booking confirmations display exact price snapshots (with
            per-kWh sessions clearly marked as estimates).{' '}
            <strong className="text-slate-900">
              Payment is handled directly between the customer and charger host.
              VoltShare India does not collect or process payments.
            </strong>
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="h-5 w-5 text-emerald-700"
              aria-hidden="true"
            />
            <h2 className="text-base font-semibold text-slate-900">
              Privacy &amp; Schedule Safeguards
            </h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-600">
            <li className="flex items-start gap-2">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span>
                Public search displays city, state, PIN code, and general area
                only—never private home street addresses.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span>
                Exact street address unlocks only to the host and customer after
                booking confirmation.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span>
                Conflict-free booking windows enforced in Asia/Kolkata (IST)
                time.
              </span>
            </li>
          </ul>
        </Card>
      </section>

      <Card className="flex flex-wrap items-center justify-between gap-4 bg-slate-50">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-slate-900">
            Explore Chargers or List Yours
          </h2>
          <p className="text-sm text-slate-600">
            Browse active chargers across India, read EV guides, or activate host
            tools.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/chargers"
            className={buttonVariants({ variant: 'primary', size: 'md' })}
          >
            Find Chargers
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/guides"
            className={buttonVariants({ variant: 'outline', size: 'md' })}
          >
            Read EV Guides
          </Link>
          <Link
            to="/faq"
            className={buttonVariants({ variant: 'outline', size: 'md' })}
          >
            View FAQs
          </Link>
        </div>
      </Card>
    </PageContainer>
  );
}

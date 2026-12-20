import { ArrowRight, HelpCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { SeoHead } from '../components/seo/SeoHead';
import { Badge } from '../components/ui/Badge';
import { buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { BRAND_ENTITY } from '../data/brandEntity';
import {
  ALL_FAQ_ITEMS,
  CUSTOMER_FAQ_ITEMS,
  HOST_FAQ_ITEMS,
  type FaqItem,
} from '../data/faqData';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '../utils/seo';

function FaqCard({ item }: { item: FaqItem }) {
  return (
    <div id={item.id} className="h-full">
      <Card className="flex h-full flex-col justify-between space-y-3">
        <div className="space-y-2.5">
          <h3 className="flex items-start gap-2 text-base font-semibold text-slate-900">
            <HelpCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <span>{item.question}</span>
          </h3>
          <p className="text-sm font-medium leading-relaxed text-slate-900">
            {item.shortAnswer}
          </p>
          <p className="text-sm leading-relaxed text-slate-600">
            {item.details}
          </p>
          <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">
            <strong className="text-slate-800">Conditions &amp; Limits:</strong>{' '}
            {item.limitations}
          </p>
        </div>

        <div className="pt-1">
          <Link
            to={item.relatedLink.to}
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
          >
            {item.relatedLink.label}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </Card>
    </div>
  );
}

export function FaqPage() {
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: ALL_FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${item.shortAnswer} ${item.details} ${item.limitations}`,
        },
      })),
    },
    buildWebPageJsonLd({
      name: 'Frequently Asked Questions — VoltShare India',
      description:
        'Structured Customer and Host answers on EV charger sharing, connectors, IST scheduling, address privacy, and direct payments on VoltShare India.',
      path: '/faq',
    }),
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'FAQ', path: '/faq' },
    ]),
  ];

  return (
    <PageContainer className="space-y-8 py-8">
      <SeoHead
        title="EV Charger Sharing FAQ — Customer & Host Answers"
        description="Direct answers to 18 key EV charger sharing questions on VoltShare India: finding chargers, Type 2 vs CCS2, 15A scooter charging, hosting, availability, cancellations, and direct INR payments."
        canonicalPath="/faq"
        jsonLd={jsonLd}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link to="/" className="hover:text-emerald-700 hover:underline">
          Home
        </Link>{' '}
        / <span className="text-slate-800">FAQ</span>
      </nav>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <div className="max-w-3xl space-y-3">
          <Badge variant="success">AEO Question Bank</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            Clear, direct answers for Indian EV drivers and private charger
            hosts. All answers reflect actual {BRAND_ENTITY.name} platform
            behavior, limits, and direct customer-host payment rules.
          </p>
        </div>
      </section>

      {/* Connector Comparison Table */}
      <Card className="space-y-4 overflow-x-auto">
        <h2 className="text-lg font-semibold text-slate-900">
          Indian EV Connector Comparison
        </h2>
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
              <th className="py-2.5 pr-4 font-semibold">Connector</th>
              <th className="py-2.5 pr-4 font-semibold">Standard</th>
              <th className="py-2.5 pr-4 font-semibold">Typical Power</th>
              <th className="py-2.5 font-semibold">Common EV Use</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {BRAND_ENTITY.connectors.map((c) => (
              <tr key={c.code}>
                <td className="py-3 pr-4 font-medium text-slate-900">
                  {c.label}
                </td>
                <td className="py-3 pr-4">{c.standard}</td>
                <td className="py-3 pr-4">{c.typicalPower}</td>
                <td className="py-3">{c.bestFor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Customer Questions */}
      <section className="space-y-4" aria-labelledby="customer-faq-heading">
        <div>
          <h2
            id="customer-faq-heading"
            className="text-xl font-semibold text-slate-900"
          >
            Customer Questions ({CUSTOMER_FAQ_ITEMS.length})
          </h2>
          <p className="text-sm text-slate-600">
            Finding private EV chargers, checking connector compatibility,
            booking slots, and direct payments.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {CUSTOMER_FAQ_ITEMS.map((item) => (
            <FaqCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Host Questions */}
      <section className="space-y-4" aria-labelledby="host-faq-heading">
        <div>
          <h2
            id="host-faq-heading"
            className="text-xl font-semibold text-slate-900"
          >
            Host Questions ({HOST_FAQ_ITEMS.length})
          </h2>
          <p className="text-sm text-slate-600">
            Listing private residential or commercial chargers, setting prices,
            managing availability, and handling requests.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {HOST_FAQ_ITEMS.map((item) => (
            <FaqCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      <Card className="flex flex-wrap items-center justify-between gap-4 bg-slate-50">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Next Steps on VoltShare India
          </h2>
          <p className="text-sm text-slate-600">
            {BRAND_ENTITY.paymentModel}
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
            to="/host/onboarding"
            className={buttonVariants({ variant: 'outline', size: 'md' })}
          >
            List Your Charger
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

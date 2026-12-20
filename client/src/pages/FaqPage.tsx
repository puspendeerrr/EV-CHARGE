import { ArrowRight, HelpCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { SeoHead } from '../components/seo/SeoHead';
import { Badge } from '../components/ui/Badge';
import { buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { FAQ_ITEMS } from '../data/faqData';
import { buildBreadcrumbJsonLd, buildCanonicalUrl } from '../utils/seo';

export function FaqPage() {
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${item.shortAnswer} ${item.details}`,
        },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Frequently Asked Questions — VoltShare India',
      url: buildCanonicalUrl('/faq'),
      inLanguage: 'en-IN',
    },
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'FAQ', path: '/faq' },
    ]),
  ];

  return (
    <PageContainer className="space-y-8 py-8">
      <SeoHead
        title="EV Charger Sharing FAQ — Answers on Booking, Type 2, CCS2 & Hosting"
        description="Direct answers to common questions about VoltShare India: how EV charger sharing works, Type 2 vs CCS2 charging, home charger hosting, address privacy, and direct payments."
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
          <Badge variant="success">Answer Engine &amp; Help Center</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            Clear, direct explanations of how VoltShare India works for EV
            drivers and private charger hosts.
          </p>
        </div>
      </section>

      {/* Connector Comparison Table (AEO structured reference) */}
      <Card className="space-y-4 overflow-x-auto">
        <h2 className="text-lg font-semibold text-slate-900">
          Indian EV Connector Comparison
        </h2>
        <table className="w-full min-w-[600px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
              <th className="py-2.5 pr-4 font-semibold">Connector</th>
              <th className="py-2.5 pr-4 font-semibold">Current Type</th>
              <th className="py-2.5 pr-4 font-semibold">Typical Power</th>
              <th className="py-2.5 font-semibold">Common EV Use</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            <tr>
              <td className="py-3 pr-4 font-medium text-slate-900">15A Socket</td>
              <td className="py-3 pr-4">Single-phase AC</td>
              <td className="py-3 pr-4">Up to 3.3 kW</td>
              <td className="py-3">Electric scooters, bikes, portable EV bricks</td>
            </tr>
            <tr>
              <td className="py-3 pr-4 font-medium text-slate-900">Type 2 AC</td>
              <td className="py-3 pr-4">Single / Three-phase AC</td>
              <td className="py-3 pr-4">3.3 kW – 22 kW</td>
              <td className="py-3">Residential &amp; workplace electric cars</td>
            </tr>
            <tr>
              <td className="py-3 pr-4 font-medium text-slate-900">CCS2 DC</td>
              <td className="py-3 pr-4">High-power DC</td>
              <td className="py-3 pr-4">25 kW+</td>
              <td className="py-3">Fast highway &amp; commercial EV car charging</td>
            </tr>
            <tr>
              <td className="py-3 pr-4 font-medium text-slate-900">CHAdeMO</td>
              <td className="py-3 pr-4">DC Fast</td>
              <td className="py-3 pr-4">Varies by unit</td>
              <td className="py-3">CHAdeMO-equipped legacy EV models</td>
            </tr>
          </tbody>
        </table>
      </Card>

      {/* Direct Q&A Blocks */}
      <section className="grid gap-4 md:grid-cols-2">
        {FAQ_ITEMS.map((item) => (
          <Card key={item.id} className="space-y-2.5">
            <h2 className="flex items-start gap-2 text-base font-semibold text-slate-900">
              <HelpCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span>{item.question}</span>
            </h2>
            <p className="text-sm font-medium leading-relaxed text-slate-800">
              {item.shortAnswer}
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              {item.details}
            </p>
          </Card>
        ))}
      </section>

      <Card className="flex flex-wrap items-center justify-between gap-4 bg-slate-50">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Ready to find or list an EV charger?
          </h2>
          <p className="text-sm text-slate-600">
            Search live host availability across India or browse in-depth EV
            guides.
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
            EV Guides
          </Link>
        </div>
      </Card>
    </PageContainer>
  );
}

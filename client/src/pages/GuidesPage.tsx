import { ArrowRight, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { SeoHead } from '../components/seo/SeoHead';
import { Badge } from '../components/ui/Badge';
import { buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import {
  EDITORIAL_ROADMAP_20,
  PUBLISHED_GUIDES,
} from '../data/guidesData';
import { buildBreadcrumbJsonLd, buildCanonicalUrl } from '../utils/seo';

export function GuidesPage() {
  const scheduledTopics = EDITORIAL_ROADMAP_20.filter(
    (item) => item.status === 'Scheduled'
  );

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'VoltShare India EV Charging Guides & Editorial Hub',
      url: buildCanonicalUrl('/guides'),
      inLanguage: 'en-IN',
      description:
        'Educational guides on EV charging in India, connector standards (15A, Type 2 AC, CCS2 DC), home charger sharing, apartment EV charging, and regional infrastructure.',
    },
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'EV Charging Guides', path: '/guides' },
    ]),
  ];

  return (
    <PageContainer className="space-y-8 py-8">
      <SeoHead
        title="EV Charging Guides for India — Drivers & Charger Hosts"
        description="Read practical EV charging guides for India: Type 2 vs CCS2, how peer-to-peer charger sharing works, apartment EV charging, electrical safety, and Haryana / Delhi NCR corridors."
        canonicalPath="/guides"
        jsonLd={jsonLd}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link to="/" className="hover:text-emerald-700 hover:underline">
          Home
        </Link>{' '}
        / <span className="text-slate-800">EV Charging Guides</span>
      </nav>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <div className="max-w-3xl space-y-3">
          <Badge variant="success">Knowledge Hub</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            EV Charging Guides &amp; Resources
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            Practical, accurate guides on EV connectors, home charger sharing,
            apartment EV charging, safety, and direct INR settlement in India.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-900">
          Featured Published Guides ({PUBLISHED_GUIDES.length})
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PUBLISHED_GUIDES.map((guide) => (
            <Card key={guide.id} hover className="flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="neutral">{guide.category}</Badge>
                  <span className="text-xs text-slate-500">
                    {guide.readTimeMinutes} min read
                  </span>
                </div>
                <h3 className="text-base font-semibold leading-snug text-slate-900">
                  <Link
                    to={`/guides/${guide.slug}`}
                    className="hover:text-emerald-700"
                  >
                    {guide.title}
                  </Link>
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  {guide.summary}
                </p>
              </div>

              <div className="pt-2">
                <Link
                  to={`/guides/${guide.slug}`}
                  className={buttonVariants({ variant: 'outline', size: 'sm' })}
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Read Guide
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Upcoming Editorial Topics (20-Article India Roadmap)
          </h2>
          <p className="text-sm text-slate-600">
            Next scheduled guides organized by driver, host, and regional Indian
            search intent.
          </p>
        </div>

        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3 font-semibold">#</th>
                <th className="px-4 py-3 font-semibold">Topic</th>
                <th className="px-4 py-3 font-semibold">Intent</th>
                <th className="px-4 py-3 font-semibold">Target Keyword</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {scheduledTopics.map((topic) => (
                <tr key={topic.id}>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">
                    {topic.id}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {topic.title}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="neutral">{topic.searchIntent}</Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {topic.targetKeyword}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </section>
    </PageContainer>
  );
}

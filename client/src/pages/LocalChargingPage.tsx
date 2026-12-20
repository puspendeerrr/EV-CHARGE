import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, MapPin } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { SeoHead } from '../components/seo/SeoHead';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { CardListSkeleton } from '../components/ui/Skeleton';
import {
  getLocalSeoPageBySlug,
  LOCAL_SEO_PAGES,
} from '../data/localSeoPages';
import { ChargerCard } from '../features/chargers/ChargerCard';
import { fetchPublicChargers } from '../services/charger.service';
import type { Charger } from '../types/charger';
import { buildBreadcrumbJsonLd, buildCanonicalUrl } from '../utils/seo';
import { NotFoundPage } from './NotFoundPage';

export function LocalChargingPage() {
  const { locationSlug } = useParams<{ locationSlug: string }>();
  const config = getLocalSeoPageBySlug(locationSlug);

  const [chargers, setChargers] = useState<Charger[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!config) {
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);
    setError(null);

    const query =
      config.filterType === 'state'
        ? { state: config.filterValue, limit: 6 }
        : { city: config.filterValue, limit: 6 };

    fetchPublicChargers(query)
      .then((res) => {
        if (active) {
          setChargers(res.chargers);
          setTotalCount(res.pagination.total);
        }
      })
      .catch(() => {
        if (active) {
          setError(
            `Unable to fetch live chargers for ${config.locationName} right now.`
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [config]);

  if (!config) {
    return <NotFoundPage />;
  }

  const canonicalPath = `/ev-charging/${config.slug}`;
  const searchQueryLink =
    config.filterType === 'state'
      ? `/chargers?search=${encodeURIComponent(config.filterValue)}`
      : `/chargers?city=${encodeURIComponent(config.filterValue)}`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: config.seoTitle,
      description: config.metaDescription,
      url: buildCanonicalUrl(canonicalPath),
      inLanguage: 'en-IN',
    },
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Chargers', path: '/chargers' },
      { name: config.locationName, path: canonicalPath },
    ]),
  ];

  const shouldNoIndex = isLoading || Boolean(error) || totalCount === 0;

  return (
    <PageContainer className="space-y-8 py-8">
      <SeoHead
        title={config.seoTitle}
        description={config.metaDescription}
        canonicalPath={canonicalPath}
        noIndex={shouldNoIndex}
        jsonLd={jsonLd}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link to="/" className="hover:text-emerald-700 hover:underline">
          Home
        </Link>{' '}
        /{' '}
        <Link to="/chargers" className="hover:text-emerald-700 hover:underline">
          Chargers
        </Link>{' '}
        / <span className="text-slate-800">{config.locationName}</span>
      </nav>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <div className="max-w-3xl space-y-4">
          <Badge variant="success">{config.regionLabel}</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            EV Charging in {config.locationName}
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            {config.heroSummary}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to={searchQueryLink}
              className={buttonVariants({ variant: 'primary', size: 'md' })}
            >
              Search {config.locationName} Chargers
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/host/onboarding"
              className={buttonVariants({ variant: 'outline', size: 'md' })}
            >
              List a Charger in {config.locationName}
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Live Listed Chargers in {config.locationName}
            </h2>
            <p className="text-sm text-slate-600">
              {isLoading
                ? 'Checking live marketplace availability...'
                : `${totalCount} available charger(s) currently listed`}
            </p>
          </div>
          <Link
            to="/chargers"
            className="text-sm font-medium text-emerald-700 hover:underline"
          >
            Browse all India listings →
          </Link>
        </div>

        {isLoading ? (
          <CardListSkeleton count={3} columns={3} />
        ) : error ? (
          <Alert variant="error">{error}</Alert>
        ) : chargers.length === 0 ? (
          <EmptyState
            icon={<MapPin className="h-5 w-5" aria-hidden="true" />}
            title={`No public chargers listed in ${config.locationName} right now`}
            description="VoltShare displays real host availability only. Own a 15A socket, Type 2 AC wallbox, or CCS2 charger in this area? Onboard in minutes to host drivers."
            action={
              <Link
                to="/host/onboarding"
                className={buttonVariants({ variant: 'primary', size: 'sm' })}
              >
                Become a Host in {config.locationName}
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {chargers.map((charger) => (
              <ChargerCard key={charger.id} charger={charger} />
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">
            Charging Needs in {config.locationName}
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            {config.localContext}
          </p>
          <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
            Host Privacy &amp; Payment Notice: Public pages never reveal exact
            residential street addresses or precise GPS pins. Payment is handled
            directly between the customer and charger host.
          </p>
        </Card>

        <Card className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">
            Connector Options to Look For
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-700">
            {config.typicalConnectors.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          {config.locationName} EV Charging Questions
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {config.localFaqs.map((faq) => (
            <Card key={faq.question} className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-900">
                {faq.question}
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                {faq.answer}
              </p>
            </Card>
          ))}
        </div>
      </section>

      <Card className="space-y-3 bg-slate-50">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-700">
          Explore Other Indian EV Regions
        </h2>
        <div className="flex flex-wrap gap-2">
          {LOCAL_SEO_PAGES.filter((item) => item.slug !== config.slug).map(
            (region) => (
              <Link
                key={region.slug}
                to={`/ev-charging/${region.slug}`}
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
              >
                {region.locationName}
              </Link>
            )
          )}
        </div>
      </Card>
    </PageContainer>
  );
}

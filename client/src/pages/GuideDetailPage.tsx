import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { SeoHead } from '../components/seo/SeoHead';
import { Badge } from '../components/ui/Badge';
import { buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { getPublishedGuideBySlug } from '../data/guidesData';
import {
  buildBreadcrumbJsonLd,
  buildCanonicalUrl,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
} from '../utils/seo';
import { NotFoundPage } from './NotFoundPage';

export function GuideDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const article = getPublishedGuideBySlug(slug);

  if (!article) {
    return <NotFoundPage />;
  }

  const canonicalPath = `/guides/${article.slug}`;
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      description: article.metaDescription,
      image: DEFAULT_OG_IMAGE,
      author: {
        '@type': 'Organization',
        name: SITE_NAME,
      },
      publisher: {
        '@type': 'Organization',
        name: SITE_NAME,
      },
      mainEntityOfPage: buildCanonicalUrl(canonicalPath),
      inLanguage: 'en-IN',
    },
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'EV Charging Guides', path: '/guides' },
      { name: article.title, path: canonicalPath },
    ]),
  ];

  return (
    <PageContainer className="space-y-8 py-8">
      <SeoHead
        title={article.seoTitle}
        description={article.metaDescription}
        canonicalPath={canonicalPath}
        ogType="article"
        jsonLd={jsonLd}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/guides"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to EV Guides
        </Link>
        <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
          <Link to="/" className="hover:text-emerald-700 hover:underline">
            Home
          </Link>{' '}
          /{' '}
          <Link to="/guides" className="hover:text-emerald-700 hover:underline">
            Guides
          </Link>{' '}
          / <span className="text-slate-800">{article.category}</span>
        </nav>
      </div>

      <article className="mx-auto max-w-3xl space-y-6">
        <header className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success">{article.category}</Badge>
            <Badge variant="neutral">{article.searchIntent}</Badge>
            <span className="text-xs text-slate-500">
              {article.readTimeMinutes} min read
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            {article.title}
          </h1>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-sm leading-relaxed text-slate-800">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
              Quick Summary
            </p>
            <p className="mt-1">{article.directAnswer}</p>
          </div>
        </header>

        <div className="space-y-6">
          {article.sections.map((section) => (
            <Card key={section.heading} className="space-y-3">
              <h2 className="text-lg font-semibold text-slate-900">
                {section.heading}
              </h2>
              {section.paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-sm leading-relaxed text-slate-700 sm:text-base"
                >
                  {paragraph}
                </p>
              ))}
              {section.bullets ? (
                <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              ) : null}
            </Card>
          ))}
        </div>

        {article.faqs.length > 0 ? (
          <Card className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">
              Related Questions
            </h2>
            <div className="space-y-3">
              {article.faqs.map((faq) => (
                <div
                  key={faq.question}
                  className="border-t border-slate-100 pt-3 first:border-t-0 first:pt-0"
                >
                  <h3 className="text-sm font-semibold text-slate-900">
                    {faq.question}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">{faq.answer}</p>
                </div>
              ))}
            </div>
          </Card>
        ) : null}

        <Card className="flex flex-wrap items-center justify-between gap-3 bg-slate-50">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-slate-900">
              Next Steps on VoltShare India
            </p>
            <p className="text-xs text-slate-600">
              Payment is handled directly between customer and host.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {article.relatedLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
              >
                {link.label}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </Card>
      </article>
    </PageContainer>
  );
}

import { BRAND_ENTITY } from '../data/brandEntity';

export const SITE_NAME = BRAND_ENTITY.name;
export const SITE_BASE_URL = 'https://voltshare.algorithyum.in';
export const DEFAULT_OG_IMAGE = `${SITE_BASE_URL}/pwa-512x512.png`;
export const ORG_JSONLD_ID = `${SITE_BASE_URL}/#organization`;
export const WEBSITE_JSONLD_ID = `${SITE_BASE_URL}/#website`;

export function buildCanonicalUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (normalizedPath === '/') {
    return `${SITE_BASE_URL}/`;
  }
  return `${SITE_BASE_URL}${normalizedPath.replace(/\/+$/, '')}`;
}

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_JSONLD_ID,
    name: BRAND_ENTITY.name,
    url: BRAND_ENTITY.website,
    logo: DEFAULT_OG_IMAGE,
    description: `${BRAND_ENTITY.businessModel} ${BRAND_ENTITY.customerFunctionality} ${BRAND_ENTITY.hostFunctionality} ${BRAND_ENTITY.paymentModel}`,
    areaServed: {
      '@type': 'Country',
      name: BRAND_ENTITY.market,
    },
  };
}

export function buildWebsiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_JSONLD_ID,
    name: BRAND_ENTITY.name,
    url: BRAND_ENTITY.website,
    inLanguage: 'en-IN',
    publisher: {
      '@id': ORG_JSONLD_ID,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_BASE_URL}/chargers?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildWebPageJsonLd(params: {
  name: string;
  description: string;
  path: string;
  type?: 'WebPage' | 'AboutPage' | 'CollectionPage';
}) {
  return {
    '@context': 'https://schema.org',
    '@type': params.type ?? 'WebPage',
    name: params.name,
    description: params.description,
    url: buildCanonicalUrl(params.path),
    inLanguage: 'en-IN',
    isPartOf: {
      '@id': WEBSITE_JSONLD_ID,
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: { name: string; path: string }[]
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  };
}

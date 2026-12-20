export const SITE_NAME = 'VoltShare India';
export const SITE_BASE_URL = 'https://voltshare.algorithyum.in';
export const DEFAULT_OG_IMAGE = `${SITE_BASE_URL}/pwa-512x512.png`;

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
    name: SITE_NAME,
    url: `${SITE_BASE_URL}/`,
    logo: DEFAULT_OG_IMAGE,
    description:
      'Peer-to-peer EV charging sharing marketplace connecting electric vehicle drivers with private charger hosts across India.',
    areaServed: {
      '@type': 'Country',
      name: 'India',
    },
  };
}

export function buildWebsiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: `${SITE_BASE_URL}/`,
    inLanguage: 'en-IN',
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

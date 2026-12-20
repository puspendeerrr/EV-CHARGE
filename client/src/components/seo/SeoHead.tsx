import { useEffect } from 'react';
import {
  buildCanonicalUrl,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
} from '../../utils/seo';

export interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  noIndex?: boolean;
  ogType?: 'website' | 'article';
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

function upsertMeta(
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
): void {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attrName}="${attrValue}"]`
  );
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attrName, attrValue);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]'
  );
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function SeoHead({
  title,
  description,
  canonicalPath,
  noIndex = false,
  ogType = 'website',
  jsonLd,
}: SeoHeadProps) {
  const serializedJsonLd = jsonLd ? JSON.stringify(jsonLd) : null;

  useEffect(() => {
    const fullTitle = title.includes(SITE_NAME)
      ? title
      : `${title} | ${SITE_NAME}`;
    document.title = fullTitle;

    const currentPath =
      canonicalPath ??
      (typeof window !== 'undefined' ? window.location.pathname : '/');
    const canonicalUrl = buildCanonicalUrl(currentPath);

    upsertMeta('name', 'description', description);
    upsertMeta(
      'name',
      'robots',
      noIndex ? 'noindex, nofollow' : 'index, follow'
    );
    upsertCanonical(canonicalUrl);

    if (!noIndex) {
      upsertMeta('property', 'og:site_name', SITE_NAME);
      upsertMeta('property', 'og:locale', 'en_IN');
      upsertMeta('property', 'og:type', ogType);
      upsertMeta('property', 'og:title', fullTitle);
      upsertMeta('property', 'og:description', description);
      upsertMeta('property', 'og:url', canonicalUrl);
      upsertMeta('property', 'og:image', DEFAULT_OG_IMAGE);

      upsertMeta('name', 'twitter:card', 'summary_large_image');
      upsertMeta('name', 'twitter:title', fullTitle);
      upsertMeta('name', 'twitter:description', description);
      upsertMeta('name', 'twitter:image', DEFAULT_OG_IMAGE);
    }

    const existingScripts = document.head.querySelectorAll(
      'script[data-voltshare-jsonld="true"]'
    );
    existingScripts.forEach((node) => node.remove());

    if (serializedJsonLd && !noIndex) {
      const items = JSON.parse(serializedJsonLd) as
        | Record<string, unknown>
        | Record<string, unknown>[];
      const list = Array.isArray(items) ? items : [items];

      for (const schema of list) {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-voltshare-jsonld', 'true');
        script.textContent = JSON.stringify(schema);
        document.head.appendChild(script);
      }
    }

    return () => {
      const scripts = document.head.querySelectorAll(
        'script[data-voltshare-jsonld="true"]'
      );
      scripts.forEach((node) => node.remove());
    };
  }, [title, description, canonicalPath, noIndex, ogType, serializedJsonLd]);

  return null;
}

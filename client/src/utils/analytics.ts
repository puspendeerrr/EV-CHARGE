type AnalyticsParamValue = string | number | boolean;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    clarity?: (...args: unknown[]) => void;
  }
}

const BLOCKED_PARAM_KEYS = new Set([
  'password',
  'token',
  'accessToken',
  'refreshToken',
  'cookie',
  'email',
  'phone',
  'address',
  'chargerAddress',
  'addressLine',
  'latitude',
  'longitude',
  'customerNote',
  'hostNote',
]);

export function sanitizeAnalyticsParams(
  params?: Record<string, unknown>
): Record<string, AnalyticsParamValue> {
  if (!params) {
    return {};
  }

  const sanitized: Record<string, AnalyticsParamValue> = {};
  for (const [key, value] of Object.entries(params)) {
    if (BLOCKED_PARAM_KEYS.has(key)) {
      continue;
    }
    if (
      typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'boolean'
    ) {
      sanitized[key] =
        typeof value === 'string' ? value.slice(0, 120) : value;
    }
  }
  return sanitized;
}

export function trackAnalyticsEvent(
  eventName: string,
  params?: Record<string, unknown>
): void {
  if (typeof window === 'undefined') {
    return;
  }

  const safeParams = sanitizeAnalyticsParams(params);
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, safeParams);
  } else if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event: eventName, ...safeParams });
  }
}

export function initPrivacySafeAnalytics(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  const gaMeasurementId = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim();
  if (
    gaMeasurementId &&
    /^G-[A-Z0-9]+$/i.test(gaMeasurementId) &&
    !document.querySelector(`script[data-ga-id="${gaMeasurementId}"]`)
  ) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtagFallback(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaMeasurementId, {
      send_page_view: false,
      anonymize_ip: true,
    });

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
      gaMeasurementId
    )}`;
    script.setAttribute('data-ga-id', gaMeasurementId);
    document.head.appendChild(script);
  }
}

export function trackPageView(path: string, title: string): void {
  if (typeof window === 'undefined') {
    return;
  }

  const safePath = path.split('?')[0];
  if (typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_path: safePath,
      page_title: title.slice(0, 120),
    });
  }
}

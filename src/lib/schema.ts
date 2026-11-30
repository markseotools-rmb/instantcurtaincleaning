import { SITE_CONFIG } from '../config/site';

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function buildAbsoluteUrl(routePath: string): string {
  const cleanDomain = SITE_CONFIG.DOMAIN.replace(/\/+$/, '');
  const cleanPath = routePath.startsWith('/') ? routePath : `/${routePath}`;
  return `${cleanDomain}${cleanPath}`;
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildAbsoluteUrl(item.url),
    })),
  };
}

export function buildLocalBusinessSchema() {
  return {
    '@type': 'LocalBusiness',
    '@id': `${SITE_CONFIG.DOMAIN}/#business`,
    name: SITE_CONFIG.BRAND,
    url: `${SITE_CONFIG.DOMAIN}/`,
    telephone: SITE_CONFIG.PHONE,
    email: SITE_CONFIG.EMAIL,
  };
}

export function buildServiceSchema(name: string, url: string, areaServed = 'Australia') {
  return {
    '@type': 'Service',
    name,
    url: buildAbsoluteUrl(url),
    serviceType: 'Onsite curtain steam cleaning',
    areaServed,
    provider: {
      '@id': `${SITE_CONFIG.DOMAIN}/#business`,
    },
  };
}

export function buildFaqSchema(faqs: FaqItem[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildGraphSchema(nodes: Record<string, unknown>[]) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': nodes,
  });
}

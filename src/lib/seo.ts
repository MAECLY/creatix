import { Metadata } from 'next';

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://youtube-analytics.com';
const defaultOgImage = `${baseUrl}/og-default.png`;

export function generatePageMetadata({
  title,
  description,
  locale,
  path = '',
  ogImage,
}: {
  title: string;
  description: string;
  locale: string;
  path?: string;
  ogImage?: string;
}): Metadata {
  const url = `${baseUrl}/${locale}${path}`;
  const alternateLocale = locale === 'es' ? 'en' : 'es';
  const image = ogImage || defaultOgImage;

  return {
    title,
    description,
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical: url,
      languages: {
        'es': `${baseUrl}/es${path}`,
        'en': `${baseUrl}/en${path}`,
        'x-default': `${baseUrl}/es${path}`,
      },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: 'YouTube Analytics',
      locale: locale === 'es' ? 'es_ES' : 'en_US',
      alternateLocale: alternateLocale === 'es' ? 'es_ES' : 'en_US',
      type: 'website',
      images: [{
        url: image,
        width: 1200,
        height: 630,
        alt: title,
      }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ url: image, alt: title }],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export function generateJsonLd(locale: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'YouTube Analytics',
    description: locale === 'es'
      ? 'Herramienta gratuita para analizar estadísticas de canales de YouTube'
      : 'Free tool to analyze YouTube channel statistics',
    url: `${baseUrl}/${locale}`,
    applicationCategory: 'UtilityApplication',
    operatingSystem: 'Any',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    inLanguage: [locale],
    availableLanguage: ['es', 'en'],
  };
}

export function generateOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'YouTube Analytics',
    url: baseUrl,
    logo: `${baseUrl}/og-default.png`,
    sameAs: [
      'https://ko-fi.com/migelangelec',
    ],
  };
}

export function generateBreadcrumbJsonLd(
  items: { name: string; url: string }[]
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function generateFAQJsonLd(
  faqs: { question: string; answer: string }[]
) {
  return {
    '@context': 'https://schema.org',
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

export { baseUrl };

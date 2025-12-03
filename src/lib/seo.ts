import { Metadata } from 'next';

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://youtube-analytics.com';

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
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630 }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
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
    logo: `${baseUrl}/logo.png`,
  };
}

export { baseUrl };

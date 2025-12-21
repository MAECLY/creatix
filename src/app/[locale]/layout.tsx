import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { routing } from '@/i18n/routing';
import { geistSans, geistMono } from '../layout';
import CookieBanner from '@/components/shared/cookies/CookieBanner';
import Footer from '@/components/shared/layout/Footer';
import KofiWidget from '@/components/shared/premium/KofiWidget';
import FeedbackButtonWrapper from '@/components/feedback/FeedbackButtonWrapper';
import { AdSocialBarWrapper } from '@/components/ads';
import { generatePageMetadata, generateJsonLd, generateOrganizationJsonLd } from '@/lib/seo';

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const messages = await getMessages({ locale });
  const home = messages.home as { title?: string; subtitle?: string } | undefined;

  const title = locale === 'es'
    ? 'Creatix - Herramientas Inteligentes para Creadores'
    : 'Creatix - Smart Creator Tools';
  const description = home?.subtitle || (locale === 'es'
    ? 'Suite de herramientas de análisis y optimización para YouTube'
    : 'YouTube analytics and optimization tools suite');

  return generatePageMetadata({
    title,
    description,
    locale,
    path: '',
  });
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  // Validate locale
  if (!routing.locales.includes(locale as 'es' | 'en')) {
    notFound();
  }

  // Enable static rendering
  setRequestLocale(locale);

  // Get messages for the locale
  const messages = await getMessages();

  const jsonLd = generateJsonLd(locale);
  const orgJsonLd = generateOrganizationJsonLd();

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <meta name="google-site-verification" content="lv9rz9XCpF070JJgZoQ_6UXGcnps1fEZqlpxxjSxFD8" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-zinc-900 min-h-screen flex flex-col`}
      >
        <NextIntlClientProvider messages={messages}>
          <div className="flex-1">
            {children}
          </div>
          <Footer />
          <CookieBanner />
          <KofiWidget />
          <FeedbackButtonWrapper />
          <AdSocialBarWrapper />
        </NextIntlClientProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

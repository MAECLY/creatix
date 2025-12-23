import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import Script from 'next/script';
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
import ClientProviders from '@/components/providers/ClientProviders';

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
    ? 'Creatix YT - Herramientas Inteligentes para Creadores'
    : 'Creatix YT - Smart Creator Tools';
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
        {/* Google tag (gtag.js) */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-665E46F8KW"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-665E46F8KW');`}
        </Script>
        {/* End Google tag */}
        {/* Google Tag Manager */}
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-TCHX6QS3');`}
        </Script>
        {/* End Google Tag Manager */}
        <meta name="google-site-verification" content="lv9rz9XCpF070JJgZoQ_6UXGcnps1fEZqlpxxjSxFD8" />
        {/* Bing Webmaster Tools - Get your code at https://www.bing.com/webmasters */}
        <meta name="msvalidate.01" content="A898E8618B5B5324630C519B1A72F45F" />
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
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-TCHX6QS3"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        {/* End Google Tag Manager (noscript) */}
        <NextIntlClientProvider messages={messages}>
          <ClientProviders>
            <div className="flex-1">
              {children}
            </div>
            <Footer />
            <CookieBanner />
            <KofiWidget />
            <FeedbackButtonWrapper />
            <AdSocialBarWrapper />
          </ClientProviders>
        </NextIntlClientProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

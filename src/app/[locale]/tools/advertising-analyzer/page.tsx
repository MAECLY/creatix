import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import { generatePageMetadata } from '@/lib/seo';
import AdvertisingAnalyzerContent from './AdvertisingAnalyzerContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tools.advertisingAnalyzer' });

  return generatePageMetadata({
    title: `${t('title')} - YouTube Analytics`,
    description:
      locale === 'es'
        ? 'Analiza si deberías invertir en publicidad para tu canal de YouTube. Detecta el uso de ads y optimiza tu inversión.'
        : 'Analyze if you should invest in advertising for your YouTube channel. Detect ad usage and optimize your investment.',
    locale,
    path: '/tools/advertising-analyzer',
  });
}

export default async function AdvertisingAnalyzerPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Redirect to about page if not authenticated
  if (!user) {
    redirect('/tools/advertising-analyzer/about');
  }

  // Get premium status
  const { data: premiumData } = await supabase
    .from('user_premium')
    .select('*')
    .eq('user_id', user.id)
    .single();

  const isPremium =
    premiumData?.is_premium &&
    premiumData?.premium_until &&
    new Date(premiumData.premium_until) > new Date();

  const tier = isPremium ? premiumData.tier : 'free';

  // Check if user has access (pro or vip)
  const hasAccess = tier === 'pro' || tier === 'vip';
  const hasInvestmentOptimizer = tier === 'vip';

  // Redirect to support page with highlight if no access
  if (!hasAccess) {
    redirect('/support?highlight=pro&tool=advertisingAnalyzer');
  }

  return (
    <AdvertisingAnalyzerContent
      hasAccess={hasAccess}
      hasInvestmentOptimizer={hasInvestmentOptimizer}
      tier={tier}
    />
  );
}

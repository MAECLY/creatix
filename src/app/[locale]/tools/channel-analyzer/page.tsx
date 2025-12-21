import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import { generatePageMetadata } from '@/lib/seo';
import ChannelAnalyzerContent from './ChannelAnalyzerContent';
import type { PremiumTier } from '@/lib/kofi';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tools.channelAnalyzer' });

  return generatePageMetadata({
    title: `${t('title')} - YouTube Analytics`,
    description: locale === 'es'
      ? 'Analiza las estadísticas y rendimiento de cualquier canal de YouTube.'
      : 'Analyze any YouTube channel\'s statistics and performance.',
    locale,
    path: '/tools/channel-analyzer',
  });
}

export default async function ChannelAnalyzerPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Get premium status if user is authenticated
  let tier: PremiumTier = 'free';

  if (user) {
    const { data: premiumData } = await supabase
      .from('user_premium')
      .select('*')
      .eq('user_id', user.id)
      .single();

    const isPremium =
      premiumData?.is_premium &&
      premiumData?.premium_until &&
      new Date(premiumData.premium_until) > new Date();

    tier = isPremium ? premiumData.tier : 'free';
  }

  // Channel Analyzer is FREE - no tier check needed
  // Rate limiting is handled by the API (/api/youtube)
  return (
    <ChannelAnalyzerContent
      isAuthenticated={!!user}
      tier={tier}
    />
  );
}

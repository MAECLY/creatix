import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import { generatePageMetadata } from '@/lib/seo';
import { TIER_CONFIG, type PremiumTier } from '@/lib/kofi';
import HistoricalContent from './HistoricalContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'historical' });

  return generatePageMetadata({
    title: `${t('title')} - YouTube Analytics`,
    description: locale === 'es'
      ? 'Compara estadísticas de tu canal de YouTube mes a mes para identificar tendencias de crecimiento.'
      : 'Compare your YouTube channel statistics month by month to identify growth trends.',
    locale,
    path: '/historical',
  });
}

export default async function HistoricalPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Redirect to about page if not authenticated
  if (!user) {
    redirect('/historical/about');
  }

  // Get premium status
  const { data: premiumData } = await supabase
    .from('user_premium')
    .select('*')
    .eq('user_id', user.id)
    .single();

  const isPremium = premiumData?.is_premium &&
    premiumData?.premium_until &&
    new Date(premiumData.premium_until) > new Date();

  const tier = (isPremium ? premiumData.tier : 'free') as PremiumTier;

  // Check if user has historical comparison feature
  const hasHistoricalComparison = TIER_CONFIG[tier].features.historicalComparison;
  const maxMonths = TIER_CONFIG[tier].features.historicalMonths;
  const hasHistoricalCrossChannel = TIER_CONFIG[tier].features.historicalCrossChannel;

  // Redirect to support page if no access (free/supporter users)
  if (!hasHistoricalComparison) {
    redirect('/support?highlight=pro&tool=historicalComparison');
  }

  return (
    <HistoricalContent
      maxMonths={maxMonths}
      isPremium={isPremium || false}
      tier={tier}
      hasHistoricalCrossChannel={hasHistoricalCrossChannel}
    />
  );
}

import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import { generatePageMetadata } from '@/lib/seo';
import DescriptionAnalyzerContent from './DescriptionAnalyzerContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tools.descriptionAnalyzer' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description:
      locale === 'es'
        ? 'Analiza y optimiza las descripciones de tus videos de YouTube para mejor SEO y discoverability.'
        : 'Analyze and optimize your YouTube video descriptions for better SEO and discoverability.',
    locale,
    path: '/tools/description-analyzer',
  });
}

export default async function DescriptionAnalyzerPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Default tier for non-authenticated users
  let tier: 'free' | 'supporter' | 'pro' | 'vip' = 'free';
  let hasChannelAccess = false;

  if (user) {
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

    tier = isPremium ? premiumData.tier : 'free';

    // Check if user has access to channel analysis (supporter+)
    hasChannelAccess = tier === 'supporter' || tier === 'pro' || tier === 'vip';
  }

  // Single video analysis is FREE for all users (no redirect needed)
  // Channel analysis requires SUPPORTER+

  return (
    <DescriptionAnalyzerContent
      hasChannelAccess={hasChannelAccess}
      tier={tier}
      isAuthenticated={!!user}
    />
  );
}

import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import { generatePageMetadata } from '@/lib/seo';
import CompareContent from './CompareContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'premium' });

  return generatePageMetadata({
    title: `${t('compare.title')} - YouTube Analytics`,
    description: locale === 'es'
      ? 'Compara múltiples canales de YouTube lado a lado con estadísticas detalladas.'
      : 'Compare multiple YouTube channels side by side with detailed statistics.',
    locale,
    path: '/compare',
  });
}

export default async function ComparePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Redirect to about page if not authenticated
  if (!user) {
    redirect('/compare/about');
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

  const tier = isPremium ? premiumData.tier : 'free';

  // Determine max channels based on tier
  const maxChannels = tier === 'vip' || tier === 'pro' ? 5 : tier === 'supporter' ? 2 : 0;

  // Redirect to support page with highlight if no access (free users)
  if (maxChannels === 0) {
    redirect('/support?highlight=supporter&tool=channelCompare');
  }

  return (
    <CompareContent
      maxChannels={maxChannels}
      isPremium={isPremium || false}
      tier={tier}
    />
  );
}

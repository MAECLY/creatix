import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import { generatePageMetadata } from '@/lib/seo';
import TrendingThumbnailsContent from './TrendingThumbnailsContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tools.trendingThumbnails' });

  return generatePageMetadata({
    title: `${t('title')} - YouTube Analytics`,
    description: locale === 'es'
      ? 'Explora los thumbnails de videos trending en YouTube para inspirarte y descubrir qué funciona.'
      : 'Explore trending YouTube video thumbnails to get inspired and discover what works.',
    locale,
    path: '/tools/trending-thumbnails',
  });
}

export default async function TrendingThumbnailsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Redirect to about page if not authenticated
  if (!user) {
    redirect('/tools/trending-thumbnails/about');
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

  // Check if user has access (supporter+)
  const hasAccess = tier === 'supporter' || tier === 'pro' || tier === 'vip';

  // Redirect to support page with highlight if no access
  if (!hasAccess) {
    redirect('/support?highlight=supporter&tool=trendingThumbnails');
  }

  return (
    <TrendingThumbnailsContent hasAccess={hasAccess} tier={tier} />
  );
}

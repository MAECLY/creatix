import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import { generatePageMetadata } from '@/lib/seo';
import AdsAnalyzerContent from './AdsAnalyzerContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tools.adsAnalyzer' });

  return generatePageMetadata({
    title: `${t('title')} - YouTube Analytics`,
    description:
      locale === 'es'
        ? 'Analiza y planifica tus campanas de publicidad en YouTube. Calcula ROI, selecciona videos y detecta promocion pagada.'
        : 'Analyze and plan your YouTube ad campaigns. Calculate ROI, select videos, and detect paid promotion.',
    locale,
    path: '/tools/ads-analyzer',
  });
}

export default async function AdsAnalyzerPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Redirect to about page if not authenticated
  if (!user) {
    redirect('/tools/ads-analyzer/about');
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

  // Check if user has access to ads analyzer (pro+)
  const hasAccess = tier === 'pro' || tier === 'vip';

  // Redirect to support page with highlight if no access
  if (!hasAccess) {
    redirect('/support?highlight=pro&tool=adsAnalyzer');
  }

  return <AdsAnalyzerContent hasAccess={hasAccess} tier={tier} />;
}

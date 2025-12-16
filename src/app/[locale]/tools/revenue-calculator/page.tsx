import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import { generatePageMetadata } from '@/lib/seo';
import RevenueCalculatorContent from './RevenueCalculatorContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tools.revenueCalculator' });

  return generatePageMetadata({
    title: `${t('title')} - YouTube Analytics`,
    description:
      locale === 'es'
        ? 'Calcula tus ingresos potenciales de YouTube con estimaciones de CPM, proyecciones y análisis de patrocinios.'
        : 'Calculate your potential YouTube earnings with CPM estimates, projections, and sponsorship analysis.',
    locale,
    path: '/tools/revenue-calculator',
  });
}

export default async function RevenueCalculatorPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Redirect to about page if not authenticated
  if (!user) {
    redirect('/tools/revenue-calculator/about');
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

  // Check if user has access to revenue calculator (vip only)
  const hasAccess = tier === 'vip';

  // Redirect to support page with highlight if no access
  if (!hasAccess) {
    redirect('/support?highlight=vip&tool=revenueCalculator');
  }

  return <RevenueCalculatorContent hasAccess={hasAccess} tier={tier} />;
}

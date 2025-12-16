import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import { generatePageMetadata } from '@/lib/seo';
import TitleGeneratorContent from './TitleGeneratorContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tools.titleGenerator' });

  return generatePageMetadata({
    title: `${t('title')} - YouTube Analytics`,
    description:
      locale === 'es'
        ? 'Analiza los patrones de títulos de tu canal y optimiza tus próximos videos con datos reales.'
        : 'Analyze your channel title patterns and optimize your next videos with real data.',
    locale,
    path: '/tools/title-generator',
  });
}

export default async function TitleGeneratorPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Redirect to about page if not authenticated
  if (!user) {
    redirect('/tools/title-generator/about');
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

  // Check if user has access to title generator (supporter+)
  const hasAccess = tier === 'supporter' || tier === 'pro' || tier === 'vip';

  // Redirect to support page with highlight if no access
  if (!hasAccess) {
    redirect('/support?highlight=supporter&tool=titleGenerator');
  }

  return <TitleGeneratorContent hasAccess={hasAccess} tier={tier} />;
}

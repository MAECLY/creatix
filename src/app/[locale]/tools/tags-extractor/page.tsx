import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import { generatePageMetadata } from '@/lib/seo';
import TagsExtractorContent from './TagsExtractorContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tools.tagsExtractor' });

  return generatePageMetadata({
    title: `${t('title')} - YouTube Analytics`,
    description:
      locale === 'es'
        ? 'Extrae y analiza los tags de cualquier video de YouTube. Descubre qué tags funcionan mejor.'
        : 'Extract and analyze tags from any YouTube video. Discover which tags perform best.',
    locale,
    path: '/tools/tags-extractor',
  });
}

export default async function TagsExtractorPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Redirect to about page if not authenticated
  if (!user) {
    redirect('/tools/tags-extractor/about');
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

  // Check if user has access to tags extractor (pro+)
  const hasAccess = tier === 'pro' || tier === 'vip';

  // Redirect to support page with highlight if no access
  if (!hasAccess) {
    redirect('/support?highlight=pro&tool=tagsExtractor');
  }

  return <TagsExtractorContent hasAccess={hasAccess} tier={tier} />;
}

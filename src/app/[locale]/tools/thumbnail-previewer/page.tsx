import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import { generatePageMetadata } from '@/lib/seo';
import ThumbnailPreviewerContent from './ThumbnailPreviewerContent';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tools.thumbnailPreviewer' });

  return generatePageMetadata({
    title: `${t('title')} - YouTube Analytics`,
    description: locale === 'es'
      ? 'Previsualiza cómo se verán tus miniaturas de YouTube en diferentes dispositivos y contextos.'
      : 'Preview how your YouTube thumbnails will look on different devices and contexts.',
    locale,
    path: '/tools/thumbnail-previewer',
  });
}

export default async function ThumbnailPreviewerPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Redirect to about page if not authenticated
  if (!user) {
    redirect('/tools/thumbnail-previewer/about');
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

  // Check if user has access to thumbnail previewer (supporter+)
  const hasAccess = tier === 'supporter' || tier === 'pro' || tier === 'vip';

  // Redirect to support page with highlight if no access
  if (!hasAccess) {
    redirect('/support?highlight=supporter&tool=thumbnailPreviewer');
  }

  return (
    <ThumbnailPreviewerContent hasAccess={hasAccess} tier={tier} />
  );
}

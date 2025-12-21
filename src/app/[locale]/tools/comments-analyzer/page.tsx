import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import { generatePageMetadata } from '@/lib/seo';
import CommentsAnalyzerContent from './CommentsAnalyzerContent';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ videoId?: string; channelId?: string; mode?: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'tools.commentsAnalyzer' });

  return generatePageMetadata({
    title: `${t('title')} - YouTube Analytics`,
    description:
      locale === 'es'
        ? 'Analiza comentarios de YouTube con sentimiento, temas, idiomas, spam y m\u00e1s. Herramienta completa de an\u00e1lisis de comentarios.'
        : 'Analyze YouTube comments with sentiment, topics, languages, spam detection and more. Complete comment analysis tool.',
    locale,
    path: '/tools/comments-analyzer',
  });
}

export default async function CommentsAnalyzerPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const resolvedSearchParams = await searchParams;
  setRequestLocale(locale);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Redirect to about page if not authenticated
  if (!user) {
    redirect('/tools/comments-analyzer/about');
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

  // Check if user has access to comments analyzer (pro+ for basic, vip for advanced)
  const hasBasicAccess = tier === 'pro' || tier === 'vip';
  const hasAdvancedAccess = tier === 'vip';

  // Redirect to support page with highlight if no access
  if (!hasBasicAccess) {
    redirect('/support?highlight=pro&tool=commentsAnalyzer');
  }

  return (
    <CommentsAnalyzerContent
      hasBasicAccess={hasBasicAccess}
      hasAdvancedAccess={hasAdvancedAccess}
      tier={tier}
      initialVideoId={resolvedSearchParams.videoId}
      initialChannelId={resolvedSearchParams.channelId}
      initialMode={resolvedSearchParams.mode as 'video' | 'channel' | undefined}
    />
  );
}

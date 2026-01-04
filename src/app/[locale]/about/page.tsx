import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generatePageMetadata } from '@/lib/seo';
import { Link } from '@/i18n/routing';
import Header from '@/components/shared/layout/Header';
import Image from 'next/image';
import {
  Target,
  Eye,
  BarChart3,
  Activity,
  LineChart,
  Clock,
  Bookmark,
  Languages,
  Shield,
  Rocket,
  Users,
  Heart,
  Sparkles,
  Video,
  Lightbulb,
  Code,
  Coffee,
} from 'lucide-react';

type Props = {
  params: Promise<{ locale: string }>;
};

// Founder data
const founder = {
  name: 'Miguel Angel Esparza Calero',
  photo: 'https://kysgvkhdfhgufiswmfgs.supabase.co/storage/v1/object/public/assets/founder.jpg',
  twitter: 'https://x.com/MigelAngel_ec',
  kofi: 'https://ko-fi.com/migelangelec',
};

// Timeline milestones
const milestones = [
  { year: '2024', key: 'milestone1' },
  { year: '2024', key: 'milestone2' },
  { year: '2024', key: 'milestone3' },
  { year: '2025', key: 'milestone4' },
  { year: '2025', key: 'milestone5' },
  { year: '2025', key: 'milestone6' },
  { year: '...', key: 'milestone7', isUpcoming: true },
];

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'about' });

  return generatePageMetadata({
    title: `${t('title')} - Creatix YT`,
    description: locale === 'es'
      ? 'Conoce más sobre Creatix YT, una suite de herramientas inteligentes para creadores de YouTube.'
      : 'Learn more about Creatix YT, a smart creator tools suite for YouTube creators.',
    locale,
    path: '/about',
  });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('about');

  const features = [
    { key: 'feature1', icon: BarChart3, color: 'from-cyan-500 to-blue-600' },
    { key: 'feature2', icon: Activity, color: 'from-green-500 to-emerald-600' },
    { key: 'feature3', icon: LineChart, color: 'from-purple-500 to-pink-600' },
    { key: 'feature4', icon: Clock, color: 'from-orange-500 to-red-600' },
    { key: 'feature5', icon: Bookmark, color: 'from-yellow-500 to-amber-600' },
    { key: 'feature6', icon: Languages, color: 'from-indigo-500 to-violet-600' },
  ];

  const values = [
    { key: 'privacy', icon: Shield, color: 'from-green-500 to-emerald-600' },
    { key: 'innovation', icon: Rocket, color: 'from-cyan-500 to-blue-600' },
    { key: 'community', icon: Users, color: 'from-purple-500 to-pink-600' },
  ];

  const storyPoints = [
    { key: 'story1', icon: Video },
    { key: 'story2', icon: Lightbulb },
    { key: 'story3', icon: Code },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800">
      <Header />

      <main className="max-w-5xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <section className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-cyan-400 text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            {t('badge')}
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-zinc-100 mb-4">
            {t('title')}
          </h1>
          <p className="text-2xl md:text-3xl font-light text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mb-6">
            {t('slogan')}
          </p>
          <p className="text-lg text-zinc-400 max-w-2xl mx-auto mb-8">
            {t('description')}
          </p>

          {/* Stats Bar */}
          <div className="flex flex-wrap justify-center gap-6 md:gap-12">
            <div className="text-center">
              <div className="text-3xl font-bold text-cyan-400">500+</div>
              <div className="text-sm text-zinc-500">{t('stats.analyses')}</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-400">10+</div>
              <div className="text-sm text-zinc-500">{t('stats.tools')}</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400">50+</div>
              <div className="text-sm text-zinc-500">{t('stats.countries')}</div>
            </div>
          </div>
        </section>

        {/* Founder Section */}
        <section className="mb-16">
          <div className="relative overflow-hidden bg-gradient-to-br from-zinc-800/80 to-zinc-800/40 border border-zinc-700/50 rounded-2xl p-8">
            <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
            <div className="relative flex flex-col md:flex-row items-center gap-8">
              {/* Photo */}
              <div className="flex-shrink-0">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full blur-md opacity-50" />
                  <Image
                    src={founder.photo}
                    alt={founder.name}
                    width={140}
                    height={140}
                    className="relative w-32 h-32 md:w-36 md:h-36 rounded-full border-4 border-zinc-800 object-cover"
                  />
                </div>
              </div>

              {/* Info */}
              <div className="text-center md:text-left flex-grow">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-500/20 rounded-full text-cyan-400 text-xs font-semibold mb-3">
                  <Heart className="w-3 h-3" />
                  {t('founder.badge')}
                </div>
                <h2 className="text-2xl md:text-3xl font-bold text-zinc-100 mb-2">
                  {founder.name}
                </h2>
                <p className="text-zinc-400 mb-4">
                  {t('founder.role')}
                </p>
                <div className="flex flex-wrap justify-center md:justify-start gap-3">
                  <a
                    href={founder.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-700/50 hover:bg-zinc-700 border border-zinc-600/50 rounded-lg text-zinc-300 hover:text-white text-sm transition-all"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                    @MigelAngel_ec
                  </a>
                  <a
                    href={founder.kofi}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/30 rounded-lg text-pink-400 hover:text-pink-300 text-sm transition-all"
                  >
                    <Coffee className="w-4 h-4" />
                    Ko-fi
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* My Story Section */}
        <section className="mb-16">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-zinc-100 mb-3">
              {t('story.title')}
            </h2>
            <p className="text-zinc-400">
              {t('story.subtitle')}
            </p>
          </div>

          <div className="space-y-6">
            {storyPoints.map((point, index) => {
              const Icon = point.icon;
              return (
                <div
                  key={point.key}
                  className="flex gap-6 items-start bg-zinc-800/30 border border-zinc-700/30 rounded-xl p-6 hover:border-zinc-600/50 transition-all"
                >
                  <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${
                    index === 0 ? 'bg-cyan-500/20 text-cyan-400' :
                    index === 1 ? 'bg-purple-500/20 text-purple-400' :
                    'bg-green-500/20 text-green-400'
                  }`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-zinc-300 leading-relaxed text-lg">
                      &ldquo;{t(`story.${point.key}`)}&rdquo;
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Values Section */}
        <section className="mb-16">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-zinc-100 mb-3">
              {t('values.title')}
            </h2>
            <p className="text-zinc-400">
              {t('values.subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {values.map((value) => {
              const Icon = value.icon;
              return (
                <div
                  key={value.key}
                  className="group bg-zinc-800/50 border border-zinc-700/50 rounded-2xl p-8 text-center hover:border-zinc-600/50 transition-all hover:scale-[1.02]"
                >
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${value.color} flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-zinc-100 mb-3">
                    {t(`values.${value.key}.title`)}
                  </h3>
                  <p className="text-zinc-400">
                    {t(`values.${value.key}.description`)}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          {/* Mission Card */}
          <div className="relative overflow-hidden bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-500/20 rounded-2xl p-8">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="relative">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center mb-6">
                <Target className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-zinc-100 mb-4">
                {t('missionTitle')}
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                {t('missionDesc')}
              </p>
            </div>
          </div>

          {/* Vision Card */}
          <div className="relative overflow-hidden bg-gradient-to-br from-purple-500/10 to-pink-600/10 border border-purple-500/20 rounded-2xl p-8">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="relative">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-r from-purple-500 to-pink-600 flex items-center justify-center mb-6">
                <Eye className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-zinc-100 mb-4">
                {t('visionTitle')}
              </h2>
              <p className="text-zinc-400 leading-relaxed">
                {t('visionDesc')}
              </p>
            </div>
          </div>
        </section>

        {/* Timeline Section */}
        <section className="mb-16">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-zinc-100 mb-3">
              {t('timeline.title')}
            </h2>
            <p className="text-zinc-400">
              {t('timeline.subtitle')}
            </p>
          </div>

          <div className="relative">
            {/* Vertical Line */}
            <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-cyan-500 via-purple-500 to-green-500" />

            <div className="space-y-8">
              {milestones.map((milestone, index) => {
                const isLeft = index % 2 === 0;
                const isNewYear = index === 0 || milestones[index - 1].year !== milestone.year;
                const isUpcoming = 'isUpcoming' in milestone && milestone.isUpcoming;

                return (
                  <div key={milestone.key} className="relative">
                    {/* Year marker */}
                    {isNewYear && (
                      <div className="flex items-center mb-4">
                        <div className="absolute left-4 md:left-1/2 transform -translate-x-1/2">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                            isUpcoming
                              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white animate-pulse'
                              : 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white'
                          }`}>
                            {isUpcoming ? '?' : milestone.year.slice(2)}
                          </div>
                        </div>
                        <div className={`ml-16 md:ml-0 ${isLeft ? 'md:mr-[55%]' : 'md:ml-[55%]'}`}>
                          <span className={`text-2xl font-bold ${isUpcoming ? 'text-amber-400' : 'text-zinc-100'}`}>
                            {isUpcoming ? t('timeline.upcoming') : milestone.year}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Milestone item */}
                    <div className={`flex items-center ${isLeft ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                      {/* Dot */}
                      <div className="absolute left-4 md:left-1/2 transform -translate-x-1/2">
                        <div className={`w-3 h-3 rounded-full border-2 ${
                          isUpcoming
                            ? 'bg-amber-500 border-amber-700 animate-pulse'
                            : 'bg-zinc-600 border-zinc-800'
                        }`} />
                      </div>

                      {/* Content */}
                      <div className={`ml-16 md:ml-0 md:w-[45%] ${isLeft ? 'md:mr-auto md:pr-8' : 'md:ml-auto md:pl-8'}`}>
                        <div className={`rounded-xl p-4 transition-all ${
                          isUpcoming
                            ? 'bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 hover:border-amber-500/50'
                            : 'bg-zinc-800/50 border border-zinc-700/50 hover:border-zinc-600/50'
                        }`}>
                          <p className={isUpcoming ? 'text-amber-200 font-medium' : 'text-zinc-300'}>
                            {t(`timeline.${milestone.key}`)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="mb-16">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-zinc-100 mb-3">
              {t('featuresTitle')}
            </h2>
            <p className="text-zinc-400">
              {t('featuresSubtitle')}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.key}
                  className="group bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-6 hover:border-zinc-600/50 transition-all hover:scale-[1.02]"
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-zinc-100 mb-2">
                    {t(`${feature.key}.title`)}
                  </h3>
                  <p className="text-zinc-400 text-sm">
                    {t(`${feature.key}.description`)}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Support Section */}
        <section className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-zinc-100 mb-3">
              {t('supportTitle')}
            </h2>
            <p className="text-zinc-400">
              {t('supportDesc')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Premium Plans Card */}
            <Link
              href="/support"
              className="group block p-6 bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-500/20 rounded-2xl hover:border-cyan-500/50 transition-all"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Heart className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-zinc-100 group-hover:text-cyan-400 transition-colors">
                    {t('supportPremium')}
                  </h3>
                  <p className="text-sm text-zinc-500">Ko-fi</p>
                </div>
              </div>
              <p className="text-zinc-400 mb-4">{t('supportPremiumDesc')}</p>
              <div className="flex items-center text-cyan-400 text-sm font-semibold">
                {t('viewPlans')}
                <svg className="w-4 h-4 ml-2 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>

            {/* Partners Card */}
            <Link
              href="/partners"
              className="group block p-6 bg-gradient-to-br from-green-500/10 to-emerald-600/10 border border-green-500/20 rounded-2xl hover:border-green-500/50 transition-all"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Users className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-zinc-100 group-hover:text-green-400 transition-colors">
                    {t('supportPartners')}
                  </h3>
                  <p className="text-sm text-zinc-500">{t('supportPartnersLabel')}</p>
                </div>
              </div>
              <p className="text-zinc-400 mb-4">{t('supportPartnersDesc')}</p>
              <div className="flex items-center text-green-400 text-sm font-semibold">
                {t('viewPartners')}
                <svg className="w-4 h-4 ml-2 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          </div>
        </section>

        {/* Contact */}
        <section className="text-center">
          <div className="bg-zinc-800/50 border border-zinc-700/50 rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-zinc-100 mb-4">
              {t('contactTitle')}
            </h2>
            <p className="text-zinc-400 mb-6">{t('contactDesc')}</p>
            <a
              href="mailto:contact@creatix.com"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all hover:scale-105"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              contact@creatix.com
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}

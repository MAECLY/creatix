'use client';

import { Link } from '@/i18n/routing';
import { useTranslations, useLocale } from 'next-intl';
import { usePremium, useAnalysisLimit } from '@/hooks/usePremium';
import { format } from 'date-fns';
import { es, enUS } from 'date-fns/locale';
import FormCard from '@/components/shared/forms/FormCard';
import { type PremiumTier } from '@/lib/kofi';

// Tier badge component (moved outside to avoid re-creation during render)
function TierBadge({ tier, freeTierLabel }: { tier: PremiumTier; freeTierLabel: string }) {
  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
      tier === 'vip' ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' :
      tier === 'pro' ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white' :
      tier === 'supporter' ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-white' :
      'bg-zinc-700 text-zinc-300'
    }`}>
      {tier === 'free' ? freeTierLabel : tier.charAt(0).toUpperCase() + tier.slice(1)}
    </span>
  );
}

export default function PremiumContent() {
  const t = useTranslations('profile');
  const locale = useLocale();
  const dateLocale = locale === 'es' ? es : enUS;

  const {
    isPremium,
    tier,
    premiumUntil,
    totalDonated,
    features,
    daysRemaining,
    loading: premiumLoading,
    subscriptionStartedAt,
    isSubscriber,
  } = usePremium();

  const { remaining, limit } = useAnalysisLimit();

  return (
    <div className="space-y-6">
      {/* Premium Status Card */}
      <FormCard
        title={t('premiumStatus')}
      >
        <div className="flex items-center justify-between mb-4">
          <span className="text-zinc-400">{t('currentTier')}</span>
          {premiumLoading ? (
            <div className="h-6 w-20 bg-zinc-700 animate-pulse rounded-full" />
          ) : (
            <TierBadge tier={tier} freeTierLabel={t('freeTier')} />
          )}
        </div>

        {/* Premium info */}
        {isPremium && (
          <div className="mb-4 p-4 bg-gradient-to-r from-cyan-500/10 to-blue-600/10 rounded-xl border border-cyan-500/20">
            {/* Subscription badge */}
            {isSubscriber && (
              <div className="flex items-center gap-2 mb-3">
                <span className="flex items-center gap-1.5 px-2.5 py-1 bg-green-500/10 text-green-400 text-xs font-medium rounded-full border border-green-500/20">
                  <svg className="w-3 h-3 animate-pulse" fill="currentColor" viewBox="0 0 8 8">
                    <circle cx="4" cy="4" r="3" />
                  </svg>
                  {t('activeSubscription')}
                </span>
              </div>
            )}
            <div className="flex flex-wrap gap-4 text-sm">
              {daysRemaining !== null && (
                <div>
                  <p className="text-zinc-400">{locale === 'es' ? 'Dias restantes' : 'Days remaining'}</p>
                  <p className="text-2xl font-bold text-cyan-400">{daysRemaining}</p>
                </div>
              )}
              {totalDonated > 0 && (
                <div>
                  <p className="text-zinc-400">{t('totalDonated')}</p>
                  <p className="text-2xl font-bold text-zinc-200">${totalDonated}</p>
                </div>
              )}
            </div>
            {premiumUntil && (
              <p className="text-zinc-500 text-sm mt-2">
                {isSubscriber
                  ? (locale === 'es' ? 'Proxima renovacion' : 'Next renewal') + ': ' + format(premiumUntil, locale === 'es' ? "d 'de' MMMM 'de' yyyy" : 'MMMM d, yyyy', { locale: dateLocale })
                  : t('expiresOn', { date: format(premiumUntil, locale === 'es' ? "d 'de' MMMM 'de' yyyy" : 'MMMM d, yyyy', { locale: dateLocale }) })}
              </p>
            )}
            {isSubscriber && subscriptionStartedAt && (
              <p className="text-zinc-500 text-sm mt-1">
                {t('subscriberSince', { date: format(subscriptionStartedAt, locale === 'es' ? "MMMM 'de' yyyy" : 'MMMM yyyy', { locale: dateLocale }) })}
              </p>
            )}
            <p className="text-green-400 text-sm mt-2">{t('thankYou')}</p>
          </div>
        )}

        {/* Features grid */}
        <div className="mb-4 space-y-4">
          {/* Basic Features */}
          <div>
            <p className="text-zinc-400 text-sm mb-2 font-medium">{t('premiumFeatures.basic')}</p>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
              {/* Analysis per day */}
              <div className="flex items-center gap-2 text-sm p-3 bg-zinc-700/30 rounded-lg">
                <span className={features.analysisPerDay === -1 ? 'text-green-400 text-lg' : 'text-cyan-400 text-lg'}>
                  {features.analysisPerDay === -1 ? '∞' : features.analysisPerDay}
                </span>
                <span className="text-zinc-400">{t('analysisPerDay')}</span>
              </div>

              {/* Compare channels */}
              <div className="flex items-center gap-2 text-sm p-3 bg-zinc-700/30 rounded-lg">
                {features.maxChannelsToCompare > 0 ? (
                  <>
                    <svg className="w-4 h-4 text-green-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-zinc-400 truncate">{t('compareChannels', { count: features.maxChannelsToCompare })}</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 text-zinc-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span className="text-zinc-500">{t('noCompare')}</span>
                  </>
                )}
              </div>

              {/* Export CSV */}
              <div className="flex items-center gap-2 text-sm p-3 bg-zinc-700/30 rounded-lg">
                <svg className={`w-4 h-4 flex-shrink-0 ${features.canExportCsv ? 'text-green-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={features.canExportCsv ? "M5 13l4 4L19 7" : "M6 18L18 6M6 6l12 12"} />
                </svg>
                <span className={features.canExportCsv ? 'text-zinc-400' : 'text-zinc-500'}>{t('exportCsv')}</span>
              </div>

              {/* Export PDF */}
              <div className="flex items-center gap-2 text-sm p-3 bg-zinc-700/30 rounded-lg">
                <svg className={`w-4 h-4 flex-shrink-0 ${features.canExportPdf ? 'text-green-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={features.canExportPdf ? "M5 13l4 4L19 7" : "M6 18L18 6M6 6l12 12"} />
                </svg>
                <span className={features.canExportPdf ? 'text-zinc-400' : 'text-zinc-500'}>{t('exportPdf')}</span>
              </div>

              {/* No Ads */}
              <div className="flex items-center gap-2 text-sm p-3 bg-zinc-700/30 rounded-lg">
                <svg className={`w-4 h-4 flex-shrink-0 ${features.noAds ? 'text-green-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={features.noAds ? "M5 13l4 4L19 7" : "M6 18L18 6M6 6l12 12"} />
                </svg>
                <span className={features.noAds ? 'text-zinc-400' : 'text-zinc-500'}>{features.noAds ? t('noAds') : t('withAds')}</span>
              </div>

              {/* Extended History */}
              <div className="flex items-center gap-2 text-sm p-3 bg-zinc-700/30 rounded-lg">
                <svg className={`w-4 h-4 flex-shrink-0 ${features.extendedHistory ? 'text-green-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={features.extendedHistory ? "M5 13l4 4L19 7" : "M6 18L18 6M6 6l12 12"} />
                </svg>
                <span className={features.extendedHistory ? 'text-zinc-400' : 'text-zinc-500'}>{t('premiumFeatures.extendedHistory')}</span>
              </div>
            </div>
          </div>

          {/* Premium Tools */}
          <div>
            <p className="text-zinc-400 text-sm mb-2 font-medium">{t('premiumFeatures.tools')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {/* Thumbnail Previewer */}
              <div className={`flex items-center gap-2 text-sm p-3 rounded-lg ${features.thumbnailPreviewer ? 'bg-cyan-500/10 border border-cyan-500/20' : 'bg-zinc-700/30'}`}>
                <svg className={`w-4 h-4 flex-shrink-0 ${features.thumbnailPreviewer ? 'text-cyan-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className={features.thumbnailPreviewer ? 'text-cyan-300' : 'text-zinc-500'}>{t('premiumFeatures.thumbnailPreviewer')}</span>
                {!features.thumbnailPreviewer && <span className="ml-auto text-xs text-cyan-500">{t('premiumFeatures.supporterPlus')}</span>}
              </div>

              {/* Trending Thumbnails */}
              <div className={`flex items-center gap-2 text-sm p-3 rounded-lg ${features.thumbnailPreviewer ? 'bg-cyan-500/10 border border-cyan-500/20' : 'bg-zinc-700/30'}`}>
                <svg className={`w-4 h-4 flex-shrink-0 ${features.thumbnailPreviewer ? 'text-cyan-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
                <span className={features.thumbnailPreviewer ? 'text-cyan-300' : 'text-zinc-500'}>{t('premiumFeatures.trendingThumbnails')}</span>
                {!features.thumbnailPreviewer && <span className="ml-auto text-xs text-cyan-500">{t('premiumFeatures.supporterPlus')}</span>}
              </div>

              {/* Title Generator */}
              <div className={`flex items-center gap-2 text-sm p-3 rounded-lg ${features.titleAnalysis ? 'bg-cyan-500/10 border border-cyan-500/20' : 'bg-zinc-700/30'}`}>
                <svg className={`w-4 h-4 flex-shrink-0 ${features.titleAnalysis ? 'text-cyan-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span className={features.titleAnalysis ? 'text-cyan-300' : 'text-zinc-500'}>{t('premiumFeatures.titleGenerator')}</span>
                {!features.titleAnalysis && <span className="ml-auto text-xs text-cyan-500">{t('premiumFeatures.supporterPlus')}</span>}
              </div>

              {/* Tags Extractor */}
              <div className={`flex items-center gap-2 text-sm p-3 rounded-lg ${features.tagAnalysis ? 'bg-blue-500/10 border border-blue-500/20' : 'bg-zinc-700/30'}`}>
                <svg className={`w-4 h-4 flex-shrink-0 ${features.tagAnalysis ? 'text-blue-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
                <span className={features.tagAnalysis ? 'text-blue-300' : 'text-zinc-500'}>{t('premiumFeatures.tagsExtractor')}</span>
                {!features.tagAnalysis && <span className="ml-auto text-xs text-blue-500">{t('premiumFeatures.proPlus')}</span>}
              </div>

              {/* Revenue Calculator */}
              <div className={`flex items-center gap-2 text-sm p-3 rounded-lg ${features.monetizationInsights ? 'bg-purple-500/10 border border-purple-500/20' : 'bg-zinc-700/30'}`}>
                <svg className={`w-4 h-4 flex-shrink-0 ${features.monetizationInsights ? 'text-purple-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                <span className={features.monetizationInsights ? 'text-purple-300' : 'text-zinc-500'}>{t('premiumFeatures.revenueCalculator')}</span>
                {!features.monetizationInsights && <span className="ml-auto text-xs text-purple-500">{t('premiumFeatures.vipOnly')}</span>}
              </div>

              {/* Advertising Analyzer */}
              <div className={`flex items-center gap-2 text-sm p-3 rounded-lg ${features.advertisingAnalysis ? 'bg-blue-500/10 border border-blue-500/20' : 'bg-zinc-700/30'}`}>
                <svg className={`w-4 h-4 flex-shrink-0 ${features.advertisingAnalysis ? 'text-blue-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                </svg>
                <span className={features.advertisingAnalysis ? 'text-blue-300' : 'text-zinc-500'}>{t('premiumFeatures.advertisingAnalyzer')}</span>
                {!features.advertisingAnalysis && <span className="ml-auto text-xs text-blue-500">{t('premiumFeatures.proPlus')}</span>}
              </div>

              {/* Ad Investment Optimizer */}
              <div className={`flex items-center gap-2 text-sm p-3 rounded-lg ${features.adInvestmentOptimizer ? 'bg-purple-500/10 border border-purple-500/20' : 'bg-zinc-700/30'}`}>
                <svg className={`w-4 h-4 flex-shrink-0 ${features.adInvestmentOptimizer ? 'text-purple-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className={features.adInvestmentOptimizer ? 'text-purple-300' : 'text-zinc-500'}>{t('premiumFeatures.adInvestmentOptimizer')}</span>
                {!features.adInvestmentOptimizer && <span className="ml-auto text-xs text-purple-500">{t('premiumFeatures.vipOnly')}</span>}
              </div>
            </div>
          </div>

          {/* Advanced Analytics */}
          <div>
            <p className="text-zinc-400 text-sm mb-2 font-medium">{t('premiumFeatures.analytics')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {/* Shorts Breakdown */}
              <div className={`flex items-center gap-2 text-sm p-3 rounded-lg ${features.shortsBreakdown ? 'bg-cyan-500/10 border border-cyan-500/20' : 'bg-zinc-700/30'}`}>
                <svg className={`w-4 h-4 flex-shrink-0 ${features.shortsBreakdown ? 'text-cyan-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <span className={features.shortsBreakdown ? 'text-cyan-300' : 'text-zinc-500'}>{t('premiumFeatures.shortsBreakdown')}</span>
                {!features.shortsBreakdown && <span className="ml-auto text-xs text-cyan-500">{t('premiumFeatures.supporterPlus')}</span>}
              </div>

              {/* Upload Schedule */}
              <div className={`flex items-center gap-2 text-sm p-3 rounded-lg ${features.uploadScheduleAnalysis ? 'bg-cyan-500/10 border border-cyan-500/20' : 'bg-zinc-700/30'}`}>
                <svg className={`w-4 h-4 flex-shrink-0 ${features.uploadScheduleAnalysis ? 'text-cyan-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className={features.uploadScheduleAnalysis ? 'text-cyan-300' : 'text-zinc-500'}>{t('premiumFeatures.uploadSchedule')}</span>
                {!features.uploadScheduleAnalysis && <span className="ml-auto text-xs text-cyan-500">{t('premiumFeatures.supporterPlus')}</span>}
              </div>

              {/* Engagement Score */}
              <div className={`flex items-center gap-2 text-sm p-3 rounded-lg ${features.engagementScore ? 'bg-cyan-500/10 border border-cyan-500/20' : 'bg-zinc-700/30'}`}>
                <svg className={`w-4 h-4 flex-shrink-0 ${features.engagementScore ? 'text-cyan-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
                <span className={features.engagementScore ? 'text-cyan-300' : 'text-zinc-500'}>{t('premiumFeatures.engagementScore')}</span>
                {!features.engagementScore && <span className="ml-auto text-xs text-cyan-500">{t('premiumFeatures.supporterPlus')}</span>}
              </div>

              {/* Monetization Insights */}
              <div className={`flex items-center gap-2 text-sm p-3 rounded-lg ${features.monetizationInsights ? 'bg-purple-500/10 border border-purple-500/20' : 'bg-zinc-700/30'}`}>
                <svg className={`w-4 h-4 flex-shrink-0 ${features.monetizationInsights ? 'text-purple-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className={features.monetizationInsights ? 'text-purple-300' : 'text-zinc-500'}>{t('premiumFeatures.monetization')}</span>
                {!features.monetizationInsights && <span className="ml-auto text-xs text-purple-500">{t('premiumFeatures.vipOnly')}</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Analysis usage */}
        <div className="p-4 bg-zinc-700/30 rounded-xl mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-zinc-400 text-sm">{t('analysisToday')}</span>
            <span className="text-zinc-200 text-sm font-medium">
              {remaining === -1 ? (
                <span className="text-green-400">{t('unlimited')}</span>
              ) : remaining !== null ? (
                `${remaining} ${t('of')} ${limit}`
              ) : (
                '...'
              )}
            </span>
          </div>
          {remaining !== -1 && remaining !== null && limit > 0 && (
            <div className="h-2 bg-zinc-600 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-500"
                style={{ width: `${Math.max(0, (remaining / limit) * 100)}%` }}
              />
            </div>
          )}
        </div>

        {/* CTA */}
        <Link
          href="/support"
          className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          {isPremium ? t('viewPlans') : t('upgradePlan')}
        </Link>
      </FormCard>
    </div>
  );
}

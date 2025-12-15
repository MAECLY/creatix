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
        <div className="mb-4">
          <p className="text-zinc-400 text-sm mb-3">{t('featuresIncluded')}</p>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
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
                  <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-zinc-400">{t('compareChannels', { count: features.maxChannelsToCompare })}</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  <span className="text-zinc-500">{t('noCompare')}</span>
                </>
              )}
            </div>

            {/* Export CSV */}
            <div className="flex items-center gap-2 text-sm p-3 bg-zinc-700/30 rounded-lg">
              <svg className={`w-4 h-4 ${features.canExportCsv ? 'text-green-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={features.canExportCsv ? "M5 13l4 4L19 7" : "M6 18L18 6M6 6l12 12"} />
              </svg>
              <span className={features.canExportCsv ? 'text-zinc-400' : 'text-zinc-500'}>{t('exportCsv')}</span>
            </div>

            {/* Export PDF */}
            <div className="flex items-center gap-2 text-sm p-3 bg-zinc-700/30 rounded-lg">
              <svg className={`w-4 h-4 ${features.canExportPdf ? 'text-green-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={features.canExportPdf ? "M5 13l4 4L19 7" : "M6 18L18 6M6 6l12 12"} />
              </svg>
              <span className={features.canExportPdf ? 'text-zinc-400' : 'text-zinc-500'}>{t('exportPdf')}</span>
            </div>

            {/* No Ads */}
            <div className="flex items-center gap-2 text-sm p-3 bg-zinc-700/30 rounded-lg col-span-2 lg:col-span-1">
              <svg className={`w-4 h-4 ${features.noAds ? 'text-green-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={features.noAds ? "M5 13l4 4L19 7" : "M6 18L18 6M6 6l12 12"} />
              </svg>
              <span className={features.noAds ? 'text-zinc-400' : 'text-zinc-500'}>{features.noAds ? t('noAds') : t('withAds')}</span>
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

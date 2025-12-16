'use client';

import { useTranslations } from 'next-intl';
import type { SponsorshipRate } from '@/types/revenue';

interface SponsorshipRateCardProps {
  rates: SponsorshipRate;
}

export function SponsorshipRateCard({ rates }: SponsorshipRateCardProps) {
  const t = useTranslations('tools.revenueCalculator');

  const formatRange = (low: number, high: number) => {
    if (low === 0 && high === 0) return t('sponsorship.na');
    return `$${low.toLocaleString()} - $${high.toLocaleString()}`;
  };

  return (
    <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-5">
      <div className="flex items-center gap-2 mb-4">
        <svg
          className="w-5 h-5 text-purple-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
          />
        </svg>
        <h3 className="text-lg font-semibold text-white">
          {t('sponsorship.title')}
        </h3>
      </div>

      <p className="text-xs text-zinc-500 mb-4">
        {t('sponsorship.basedOn', { basis: rates.basis })}
      </p>

      <div className="space-y-4">
        {/* Integration */}
        <div className="p-3 bg-zinc-900/50 rounded-lg">
          <div className="flex justify-between items-start mb-1">
            <span className="text-sm font-medium text-zinc-300">
              {t('sponsorship.integration')}
            </span>
            <span className="text-sm font-semibold text-green-400">
              {formatRange(rates.integration.low, rates.integration.high)}
            </span>
          </div>
          <p className="text-xs text-zinc-500">
            {t('sponsorship.integrationDesc')}
          </p>
        </div>

        {/* Dedicated */}
        <div className="p-3 bg-zinc-900/50 rounded-lg">
          <div className="flex justify-between items-start mb-1">
            <span className="text-sm font-medium text-zinc-300">
              {t('sponsorship.dedicated')}
            </span>
            <span className="text-sm font-semibold text-green-400">
              {formatRange(rates.dedicated.low, rates.dedicated.high)}
            </span>
          </div>
          <p className="text-xs text-zinc-500">
            {t('sponsorship.dedicatedDesc')}
          </p>
        </div>

        {/* Short Mention */}
        <div className="p-3 bg-zinc-900/50 rounded-lg">
          <div className="flex justify-between items-start mb-1">
            <span className="text-sm font-medium text-zinc-300">
              {t('sponsorship.shortMention')}
            </span>
            <span className="text-sm font-semibold text-green-400">
              {formatRange(rates.shortMention.low, rates.shortMention.high)}
            </span>
          </div>
          <p className="text-xs text-zinc-500">
            {t('sponsorship.shortMentionDesc')}
          </p>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-4 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
        <p className="text-xs text-yellow-400/80">
          {t('sponsorship.disclaimer')}
        </p>
      </div>
    </div>
  );
}

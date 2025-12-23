'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { usePremium } from '@/contexts/PremiumContext';
import PricingCard from '@/components/support/PricingCard';
import ComparisonTable from '@/components/support/ComparisonTable';
import FAQSection from '@/components/support/FAQSection';
import { type PremiumTier } from '@/lib/kofi';

const tiers: PremiumTier[] = ['free', 'supporter', 'pro', 'vip'];

export default function SupportContent() {
  const { tier: currentTier, loading } = usePremium();
  const searchParams = useSearchParams();
  const t = useTranslations('support');
  const [highlightedTier, setHighlightedTier] = useState<PremiumTier | null>(null);

  // Read highlight param and scroll to the tier
  useEffect(() => {
    const highlight = searchParams.get('highlight');
    if (highlight && tiers.includes(highlight as PremiumTier)) {
      const tierToHighlight = highlight as PremiumTier;

      // Use requestAnimationFrame to schedule state update after render
      requestAnimationFrame(() => {
        setHighlightedTier(tierToHighlight);
      });

      // Scroll to the highlighted tier after a short delay
      setTimeout(() => {
        const element = document.getElementById(`pricing-tier-${tierToHighlight}`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 300);

      // Remove highlight animation after 5 seconds
      setTimeout(() => {
        setHighlightedTier(null);
      }, 5000);
    }
  }, [searchParams]);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-cyan-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <>
      {/* Pricing Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 mt-4">
        {tiers.map((tier) => (
          <PricingCard
            key={tier}
            tier={tier}
            isCurrentPlan={tier === currentTier}
            isHighlighted={tier === 'pro'}
            isAnimatedHighlight={tier === highlightedTier}
          />
        ))}
      </div>

      {/* Ko-fi Note */}
      <div className="text-center mb-12">
        <p className="text-zinc-500 text-sm">
          <svg
            className="inline-block w-4 h-4 mr-1 text-zinc-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          Powered by{' '}
          <a
            href="https://ko-fi.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 hover:underline"
          >
            Ko-fi
          </a>{' '}
          - Secure payments
        </p>
      </div>

      {/* Comparison Table */}
      <div className="mb-12">
        <ComparisonTable currentTier={currentTier} />
      </div>

      {/* General Donation Section */}
      <div className="mb-12 text-center">
        <div className="max-w-md mx-auto p-6 rounded-2xl bg-gradient-to-br from-zinc-800/50 to-zinc-900/50 border border-zinc-700/50">
          <div className="flex justify-center mb-4">
            <svg className="w-10 h-10 text-rose-400" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-zinc-100 mb-2">
            {t('donation.title')}
          </h3>
          <p className="text-zinc-400 text-sm mb-4">
            {t('donation.description')}
          </p>
          <a
            href="https://ko-fi.com/migelangelec"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 hover:bg-rose-500/30 transition-colors font-medium"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
            {t('donation.button')}
          </a>
        </div>
      </div>

      {/* FAQ Section */}
      <FAQSection />
    </>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { usePremium } from '@/hooks/usePremium';
import PricingCard from '@/components/support/PricingCard';
import ComparisonTable from '@/components/support/ComparisonTable';
import FAQSection from '@/components/support/FAQSection';
import { type PremiumTier } from '@/lib/kofi';

const tiers: PremiumTier[] = ['free', 'supporter', 'pro', 'vip'];

export default function SupportContent() {
  const { tier: currentTier, loading } = usePremium();
  const searchParams = useSearchParams();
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

      {/* FAQ Section */}
      <FAQSection />
    </>
  );
}

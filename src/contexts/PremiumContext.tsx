'use client';

import { createContext, useContext, type ReactNode } from 'react';
import {
  usePremium as usePremiumHook,
  useAnalysisLimit as useAnalysisLimitHook,
} from '@/hooks/usePremium';
import type { PremiumTier, PremiumFeatures } from '@/lib/kofi';

// Re-export types for convenience
export type { PremiumTier, PremiumFeatures };

interface PremiumContextValue {
  loading: boolean;
  isPremium: boolean;
  tier: PremiumTier;
  premiumUntil: Date | null;
  totalDonated: number;
  donationCount: number;
  features: PremiumFeatures;
  daysRemaining: number | null;
  hasActiveSubscription: boolean;
  subscriptionTier: PremiumTier | null;
  subscriptionStartedAt: Date | null;
  isSubscriber: boolean;
  refresh: () => Promise<void>;
  canUseFeature: (feature: keyof PremiumFeatures) => boolean;
  canCompareChannels: (count: number) => boolean;
  getRemainingAnalysis: () => Promise<number>;
}

const PremiumContext = createContext<PremiumContextValue | null>(null);

interface PremiumProviderProps {
  children: ReactNode;
}

export function PremiumProvider({ children }: PremiumProviderProps) {
  const premium = usePremiumHook();

  return (
    <PremiumContext.Provider value={premium}>
      {children}
    </PremiumContext.Provider>
  );
}

/**
 * Use this hook to access premium state from the context.
 * This avoids multiple Supabase calls - state is loaded once at the provider level.
 */
export function usePremium(): PremiumContextValue {
  const context = useContext(PremiumContext);
  if (!context) {
    throw new Error('usePremium must be used within PremiumProvider');
  }
  return context;
}

/**
 * Re-export useAnalysisLimit - this one doesn't need context optimization
 * as it's typically only used once per page.
 */
export { useAnalysisLimitHook as useAnalysisLimit };

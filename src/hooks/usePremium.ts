'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
  type PremiumTier,
  type PremiumFeatures,
  type UserPremium,
  TIER_CONFIG,
  getFeaturesForTier,
} from '@/lib/kofi';

interface UsePremiumState {
  loading: boolean;
  isPremium: boolean;
  tier: PremiumTier;
  premiumUntil: Date | null;
  totalDonated: number;
  donationCount: number;
  features: PremiumFeatures;
  daysRemaining: number | null;
  // Subscription fields
  hasActiveSubscription: boolean;
  subscriptionTier: PremiumTier | null;
  subscriptionStartedAt: Date | null;
  isSubscriber: boolean;
}

interface UsePremiumReturn extends UsePremiumState {
  refresh: () => Promise<void>;
  canUseFeature: (feature: keyof PremiumFeatures) => boolean;
  canCompareChannels: (count: number) => boolean;
  getRemainingAnalysis: () => Promise<number>;
}

export function usePremium(): UsePremiumReturn {
  const [state, setState] = useState<UsePremiumState>({
    loading: true,
    isPremium: false,
    tier: 'free',
    premiumUntil: null,
    totalDonated: 0,
    donationCount: 0,
    features: TIER_CONFIG.free.features,
    daysRemaining: null,
    // Subscription fields
    hasActiveSubscription: false,
    subscriptionTier: null,
    subscriptionStartedAt: null,
    isSubscriber: false,
  });

  const fetchPremiumStatus = useCallback(async () => {
    const supabase = createClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setState({
        loading: false,
        isPremium: false,
        tier: 'free',
        premiumUntil: null,
        totalDonated: 0,
        donationCount: 0,
        features: TIER_CONFIG.free.features,
        daysRemaining: null,
        hasActiveSubscription: false,
        subscriptionTier: null,
        subscriptionStartedAt: null,
        isSubscriber: false,
      });
      return;
    }

    // Fetch premium status
    const { data: premiumData } = await supabase
      .from('user_premium')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (!premiumData) {
      setState({
        loading: false,
        isPremium: false,
        tier: 'free',
        premiumUntil: null,
        totalDonated: 0,
        donationCount: 0,
        features: TIER_CONFIG.free.features,
        daysRemaining: null,
        hasActiveSubscription: false,
        subscriptionTier: null,
        subscriptionStartedAt: null,
        isSubscriber: false,
      });
      return;
    }

    const premium = premiumData as UserPremium;
    const premiumUntil = premium.premium_until
      ? new Date(premium.premium_until)
      : null;
    const now = new Date();

    // Check if premium is still active
    const isActive = Boolean(
      premium.is_premium && premiumUntil && premiumUntil > now
    );
    const tier = isActive ? (premium.tier as PremiumTier) : 'free';

    // Calculate days remaining
    let daysRemaining: number | null = null;
    if (isActive && premiumUntil) {
      daysRemaining = Math.ceil(
        (premiumUntil.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );
    }

    // Check if subscription is still active (payment within 40 days)
    const lastPayment = premium.last_subscription_payment
      ? new Date(premium.last_subscription_payment)
      : null;
    const subscriptionActive =
      premium.has_active_subscription &&
      lastPayment &&
      lastPayment > new Date(Date.now() - 40 * 24 * 60 * 60 * 1000);

    setState({
      loading: false,
      isPremium: isActive,
      tier,
      premiumUntil,
      totalDonated: premium.total_donated || 0,
      donationCount: premium.donation_count || 0,
      features: getFeaturesForTier(tier),
      daysRemaining,
      // Subscription fields
      hasActiveSubscription: subscriptionActive ?? false,
      subscriptionTier: premium.subscription_tier as PremiumTier | null,
      subscriptionStartedAt: premium.subscription_started_at
        ? new Date(premium.subscription_started_at)
        : null,
      isSubscriber: subscriptionActive ?? false,
    });
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Data fetching on mount
    fetchPremiumStatus();
  }, [fetchPremiumStatus]);

  // Subscribe to auth changes
  useEffect(() => {
    const supabase = createClient();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      fetchPremiumStatus();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchPremiumStatus]);

  const canUseFeature = useCallback(
    (feature: keyof PremiumFeatures): boolean => {
      const value = state.features[feature];
      if (typeof value === 'boolean') return value;
      if (typeof value === 'number') return value !== 0;
      return false;
    },
    [state.features]
  );

  const canCompareChannels = useCallback(
    (count: number): boolean => {
      return state.features.maxChannelsToCompare >= count;
    },
    [state.features.maxChannelsToCompare]
  );

  const getRemainingAnalysis = useCallback(async (): Promise<number> => {
    const limit = state.features.analysisPerDay;

    // Unlimited
    if (limit === -1) return -1;

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // For non-logged users, we track by IP (handled server-side)
    // This function is mainly for UI display
    if (!user) return limit;

    const today = new Date().toISOString().split('T')[0];

    const { data } = await supabase
      .from('analysis_usage')
      .select('count')
      .eq('user_id', user.id)
      .eq('date', today)
      .maybeSingle();

    const used = data?.count || 0;
    return Math.max(0, limit - used);
  }, [state.features.analysisPerDay]);

  return {
    ...state,
    refresh: fetchPremiumStatus,
    canUseFeature,
    canCompareChannels,
    getRemainingAnalysis,
  };
}

// Hook for checking analysis limits
export function useAnalysisLimit() {
  const { features, isPremium, tier } = usePremium();
  const [remaining, setRemaining] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const checkLimit = useCallback(async () => {
    setLoading(true);

    const limit = features.analysisPerDay;

    // Unlimited for premium
    if (limit === -1) {
      setRemaining(-1);
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const today = new Date().toISOString().split('T')[0];

    if (user) {
      const { data } = await supabase
        .from('analysis_usage')
        .select('count')
        .eq('user_id', user.id)
        .eq('date', today)
        .maybeSingle();

      const used = data?.count || 0;
      setRemaining(Math.max(0, limit - used));
    } else {
      // For anonymous users, start with full limit
      // Server will track by IP
      setRemaining(limit);
    }

    setLoading(false);
  }, [features.analysisPerDay]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Data fetching on mount
    checkLimit();
  }, [checkLimit]);

  const incrementUsage = useCallback(async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const today = new Date().toISOString().split('T')[0];

    if (user) {
      // Try to update existing record
      const { data: existing } = await supabase
        .from('analysis_usage')
        .select('id, count')
        .eq('user_id', user.id)
        .eq('date', today)
        .maybeSingle();

      if (existing) {
        await supabase
          .from('analysis_usage')
          .update({ count: existing.count + 1 })
          .eq('id', existing.id);
      } else {
        await supabase.from('analysis_usage').insert({
          user_id: user.id,
          date: today,
          count: 1,
        });
      }

      // Refresh remaining
      await checkLimit();
    }
  }, [checkLimit]);

  const canAnalyze = remaining === null ? true : remaining === -1 || remaining > 0;

  return {
    remaining,
    loading,
    canAnalyze,
    incrementUsage,
    refresh: checkLimit,
    isPremium,
    tier,
    limit: features.analysisPerDay,
  };
}

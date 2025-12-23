'use client';

import { ReactNode } from 'react';
import { usePremium } from '@/contexts/PremiumContext';

interface AdWrapperProps {
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Wrapper component that hides ads for premium users with noAds feature.
 * Shows ads only for free users or premium users without noAds benefit.
 */
export default function AdWrapper({ children, fallback = null }: AdWrapperProps) {
  const { loading, features } = usePremium();

  // While loading, don't show ads to avoid flash
  if (loading) {
    return <>{fallback}</>;
  }

  // If user has noAds feature, don't show ads
  if (features.noAds) {
    return <>{fallback}</>;
  }

  // Show ads for non-premium or premium without noAds
  return <>{children}</>;
}

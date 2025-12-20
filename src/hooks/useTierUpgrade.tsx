'use client';

import { useState, useCallback, createContext, useContext, type ReactNode } from 'react';
import { type PremiumTier } from '@/lib/kofi';

interface UpgradeModalConfig {
  requiredTier: PremiumTier;
  featureName: string;
  featureDescription?: string;
}

interface TierUpgradeContextValue {
  isModalOpen: boolean;
  modalConfig: UpgradeModalConfig | null;
  showUpgradeModal: (config: UpgradeModalConfig) => void;
  hideUpgradeModal: () => void;
}

const TierUpgradeContext = createContext<TierUpgradeContextValue | null>(null);

export function TierUpgradeProvider({ children }: { children: ReactNode }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState<UpgradeModalConfig | null>(null);

  const showUpgradeModal = useCallback((config: UpgradeModalConfig) => {
    setModalConfig(config);
    setIsModalOpen(true);
  }, []);

  const hideUpgradeModal = useCallback(() => {
    setIsModalOpen(false);
    // Keep config for exit animation
    setTimeout(() => setModalConfig(null), 300);
  }, []);

  return (
    <TierUpgradeContext.Provider
      value={{
        isModalOpen,
        modalConfig,
        showUpgradeModal,
        hideUpgradeModal,
      }}
    >
      {children}
    </TierUpgradeContext.Provider>
  );
}

export function useTierUpgrade(): TierUpgradeContextValue {
  const context = useContext(TierUpgradeContext);

  if (!context) {
    // Return a standalone version that works without provider
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [isModalOpen, setIsModalOpen] = useState(false);
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [modalConfig, setModalConfig] = useState<UpgradeModalConfig | null>(null);

    return {
      isModalOpen,
      modalConfig,
      showUpgradeModal: (config: UpgradeModalConfig) => {
        setModalConfig(config);
        setIsModalOpen(true);
      },
      hideUpgradeModal: () => {
        setIsModalOpen(false);
        setTimeout(() => setModalConfig(null), 300);
      },
    };
  }

  return context;
}

// Utility function to check if user has access to a tier
export function hasTierAccess(userTier: PremiumTier, requiredTier: PremiumTier): boolean {
  const tierRank: Record<PremiumTier, number> = {
    free: 0,
    supporter: 1,
    pro: 2,
    vip: 3,
  };

  return tierRank[userTier] >= tierRank[requiredTier];
}

// Get the minimum tier required for a specific tool
export function getRequiredTierForTool(toolKey: string): PremiumTier {
  const toolTiers: Record<string, PremiumTier> = {
    'thumbnail-previewer': 'supporter',
    'trending-thumbnails': 'supporter',
    'title-generator': 'supporter',
    'tags-extractor': 'pro',
    'ads-analyzer': 'pro',
    'revenue-calculator': 'vip',
  };

  return toolTiers[toolKey] || 'free';
}

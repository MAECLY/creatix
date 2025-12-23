'use client';

import { useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { usePremium, type PremiumTier } from '@/contexts/PremiumContext';
import TierUpgradeModal, { TierBadge } from './TierUpgradeModal';

interface TierLockedButtonProps {
  requiredTier: PremiumTier;
  featureName: string;
  featureDescription?: string;
  href: string;
  children: ReactNode;
  className?: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  icon?: ReactNode;
  showBadge?: boolean;
}

const TIER_RANK: Record<PremiumTier, number> = {
  free: 0,
  supporter: 1,
  pro: 2,
  vip: 3,
};

export default function TierLockedButton({
  requiredTier,
  featureName,
  featureDescription,
  href,
  children,
  className = '',
  variant = 'secondary',
  icon,
  showBadge = true,
}: TierLockedButtonProps) {
  const router = useRouter();
  const { tier, loading } = usePremium();
  const [showModal, setShowModal] = useState(false);

  const hasAccess = TIER_RANK[tier] >= TIER_RANK[requiredTier];

  const handleClick = () => {
    if (hasAccess) {
      router.push(href);
    } else {
      setShowModal(true);
    }
  };

  // Base styles
  const baseStyles = 'inline-flex items-center gap-2 font-medium rounded-lg transition-all';

  // Variant styles
  const variantStyles = {
    primary: hasAccess
      ? 'px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white'
      : 'px-4 py-2 bg-zinc-700/50 text-zinc-400 cursor-pointer hover:bg-zinc-700',
    secondary: hasAccess
      ? 'px-3 py-1.5 bg-zinc-800 hover:bg-cyan-600 text-zinc-300 hover:text-white border border-zinc-700 hover:border-cyan-500'
      : 'px-3 py-1.5 bg-zinc-800/50 text-zinc-500 cursor-pointer hover:bg-zinc-700 hover:text-zinc-300 border border-zinc-700/50 hover:border-zinc-600',
    ghost: hasAccess
      ? 'px-2 py-1 text-zinc-400 hover:text-cyan-400 hover:bg-zinc-800'
      : 'px-2 py-1 text-zinc-500 cursor-pointer hover:text-zinc-400 hover:bg-zinc-800/50',
  };

  if (loading) {
    return (
      <button
        className={`${baseStyles} ${variantStyles[variant]} ${className} opacity-50 cursor-wait`}
        disabled
      >
        {icon}
        {children}
      </button>
    );
  }

  return (
    <>
      <button
        onClick={handleClick}
        className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      >
        {!hasAccess && (
          <svg
            className="w-4 h-4 text-zinc-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        )}
        {hasAccess && icon}
        {children}
        {showBadge && !hasAccess && <TierBadge tier={requiredTier} locked size="xs" />}
      </button>

      <TierUpgradeModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        currentTier={tier}
        requiredTier={requiredTier}
        featureName={featureName}
        featureDescription={featureDescription}
      />
    </>
  );
}

// A simpler version for inline use with onClick handler
interface TierGatedActionProps {
  requiredTier: PremiumTier;
  featureName: string;
  featureDescription?: string;
  onAction: () => void;
  children: ReactNode;
  className?: string;
}

export function TierGatedAction({
  requiredTier,
  featureName,
  featureDescription,
  onAction,
  children,
  className = '',
}: TierGatedActionProps) {
  const { tier, loading } = usePremium();
  const [showModal, setShowModal] = useState(false);

  const hasAccess = TIER_RANK[tier] >= TIER_RANK[requiredTier];

  const handleClick = () => {
    if (hasAccess) {
      onAction();
    } else {
      setShowModal(true);
    }
  };

  if (loading) {
    return (
      <button className={`${className} opacity-50 cursor-wait`} disabled>
        {children}
      </button>
    );
  }

  return (
    <>
      <button onClick={handleClick} className={className}>
        {children}
      </button>

      <TierUpgradeModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        currentTier={tier}
        requiredTier={requiredTier}
        featureName={featureName}
        featureDescription={featureDescription}
      />
    </>
  );
}

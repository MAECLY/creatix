import { type PremiumTier } from '@/lib/kofi';

export type FeatureValue = boolean | number | string;

export interface Feature {
  key: string;
  values: Record<PremiumTier, FeatureValue>;
}

export interface ToolWithFeatures {
  key: string;
  href?: string;
  minTier: PremiumTier;
  values: Record<PremiumTier, FeatureValue>;
  features: Feature[];
}

export const tierStyles: Record<PremiumTier, {
  gradient: string;
  text: string;
  badge: string;
  glow: string;
  bg: string;
}> = {
  free: {
    gradient: 'from-zinc-600 to-zinc-700',
    text: 'text-zinc-300',
    badge: 'bg-zinc-700 text-zinc-300',
    glow: 'shadow-zinc-500/10',
    bg: 'bg-zinc-500/5',
  },
  supporter: {
    gradient: 'from-cyan-500 to-cyan-600',
    text: 'text-cyan-400',
    badge: 'bg-cyan-500/20 text-cyan-400',
    glow: 'shadow-cyan-500/20',
    bg: 'bg-cyan-500/5',
  },
  pro: {
    gradient: 'from-purple-500 to-purple-600',
    text: 'text-purple-400',
    badge: 'bg-purple-500/20 text-purple-400',
    glow: 'shadow-purple-500/25',
    bg: 'bg-purple-500/5',
  },
  vip: {
    gradient: 'from-amber-500 to-amber-600',
    text: 'text-amber-400',
    badge: 'bg-amber-500/20 text-amber-400',
    glow: 'shadow-amber-500/25',
    bg: 'bg-amber-500/5',
  },
};

export const tiers: PremiumTier[] = ['free', 'supporter', 'pro', 'vip'];

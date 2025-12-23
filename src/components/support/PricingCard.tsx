'use client';

import { useTranslations } from 'next-intl';
import { type PremiumTier, TIER_CONFIG } from '@/lib/kofi';
import {
  GlassCard,
  PricingHeader,
  SocialProof,
  ToolsList,
  MostPopularBadge,
  CompareButton,
  PricingCTA,
} from './pricing';
import { Check, X } from 'lucide-react';

interface PricingCardProps {
  tier: PremiumTier;
  isCurrentPlan: boolean;
  isHighlighted?: boolean;
  isAnimatedHighlight?: boolean;
}

export default function PricingCard({
  tier,
  isCurrentPlan,
  isHighlighted = false,
  isAnimatedHighlight = false,
}: PricingCardProps) {
  const t = useTranslations('support');
  const config = TIER_CONFIG[tier];
  const features = config.features;

  // Build export formats text based on tier capabilities
  const getExportFormatsText = () => {
    const formats: string[] = [];
    if (features.canExportCsv) formats.push('CSV');
    if (features.canExportTxt) formats.push('TXT');
    if (features.canExportPdf) formats.push('PDF');
    if (features.canExportXlsx) formats.push('XLSX');

    if (formats.length === 0) return null;
    if (formats.length === 4) return t('features.exportAll');
    return t('features.exportFormats', { formats: formats.join(', ') });
  };

  const exportText = getExportFormatsText();

  // Build simplified features list
  const featuresList = [
    {
      text:
        features.analysisPerDay === -1
          ? t('features.analysisUnlimited')
          : t('features.analysisPerDay', { count: features.analysisPerDay }),
      included: true,
    },
    {
      text:
        features.maxChannelsToCompare > 0
          ? t('features.compareChannels', { count: features.maxChannelsToCompare })
          : t('features.noCompare'),
      included: features.maxChannelsToCompare > 0,
    },
    {
      text: features.noAds ? t('features.noAds') : t('features.withAds'),
      included: features.noAds,
    },
    {
      text: exportText || t('features.noExport'),
      included: !!exportText,
    },
  ];

  return (
    <GlassCard
      tier={tier}
      isHighlighted={isHighlighted}
      isCurrentPlan={isCurrentPlan}
      isAnimatedHighlight={isAnimatedHighlight}
      id={`pricing-tier-${tier}`}
    >
      {/* Most Popular Badge (for Pro tier) */}
      <MostPopularBadge visible={isHighlighted} />

      {/* Current Plan Badge */}
      {isCurrentPlan && (
        <div className="absolute -top-3 right-4 z-20">
          <span className="px-3 py-1 text-xs font-semibold text-white bg-cyan-500 rounded-full shadow-lg shadow-cyan-500/30">
            {t('currentPlan')}
          </span>
        </div>
      )}

      {/* Header with icon, name, and price */}
      <PricingHeader tier={tier} />

      {/* Social Proof (user count + savings) */}
      <SocialProof tier={tier} />

      {/* Tools Grid */}
      <ToolsList tier={tier} />

      {/* Quick Compare (vs previous tier) */}
      <CompareButton tier={tier} />

      {/* Features List */}
      <ul className="space-y-2 flex-1 mb-4">
        {featuresList.map((feature, index) => (
          <li key={index} className="flex items-center gap-2">
            {feature.included ? (
              <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
            ) : (
              <X className="w-4 h-4 text-zinc-600 flex-shrink-0" />
            )}
            <span
              className={`text-sm ${
                feature.included ? 'text-zinc-300' : 'text-zinc-500'
              }`}
            >
              {feature.text}
            </span>
          </li>
        ))}
      </ul>

      {/* CTA Button */}
      <PricingCTA tier={tier} isCurrentPlan={isCurrentPlan} />
    </GlassCard>
  );
}

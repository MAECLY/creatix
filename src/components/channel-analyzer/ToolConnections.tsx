'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Sparkles, Tag, FileText, Search, DollarSign, Image as ImageIcon, TrendingUp, GitCompare, MessageSquare, AlignLeft } from 'lucide-react';
import TierLockedButton from '@/components/shared/premium/TierLockedButton';
import type { PremiumTier } from '@/lib/kofi';

interface ToolConnectionsProps {
  channel: {
    id: string;
    title: string;
  };
  topVideoId?: string;
}

interface ToolConnection {
  id: string;
  tier: PremiumTier;
  icon: React.ReactNode;
  getHref: (channel: { id: string; title: string }, topVideoId?: string) => string;
  translationKey: string;
  descKey: string;
}

const TOOL_CONNECTIONS: ToolConnection[] = [
  {
    id: 'tags-extractor',
    tier: 'pro',
    icon: <Tag className="w-4 h-4" />,
    getHref: (channel) => `/tools/tags-extractor?channel=${encodeURIComponent(channel.title)}`,
    translationKey: 'extractTags',
    descKey: 'extractTagsDesc',
  },
  {
    id: 'title-generator',
    tier: 'supporter',
    icon: <FileText className="w-4 h-4" />,
    getHref: (channel) => `/tools/title-generator?channel=${encodeURIComponent(channel.title)}`,
    translationKey: 'analyzeTitles',
    descKey: 'analyzeTitlesDesc',
  },
  {
    id: 'ads-analyzer',
    tier: 'pro',
    icon: <Search className="w-4 h-4" />,
    getHref: (channel) => `/tools/ads-analyzer?channel=${encodeURIComponent(channel.title)}&tab=selector`,
    translationKey: 'findBestVideos',
    descKey: 'findBestVideosDesc',
  },
  {
    id: 'revenue-calculator',
    tier: 'vip',
    icon: <DollarSign className="w-4 h-4" />,
    getHref: (channel) => `/tools/revenue-calculator?channel=${encodeURIComponent(channel.title)}`,
    translationKey: 'estimateRevenue',
    descKey: 'estimateRevenueDesc',
  },
  {
    id: 'trending-thumbnails',
    tier: 'supporter',
    icon: <TrendingUp className="w-4 h-4" />,
    getHref: () => `/tools/trending-thumbnails`,
    translationKey: 'viewPatterns',
    descKey: 'viewPatternsDesc',
  },
  {
    id: 'channel-compare',
    tier: 'supporter',
    icon: <GitCompare className="w-4 h-4" />,
    getHref: (channel) => `/compare?channels=${channel.id}`,
    translationKey: 'compareChannels',
    descKey: 'compareChannelsDesc',
  },
  {
    id: 'comments-analyzer',
    tier: 'pro',
    icon: <MessageSquare className="w-4 h-4" />,
    getHref: (channel) => `/tools/comments-analyzer?channel=${encodeURIComponent(channel.title)}`,
    translationKey: 'analyzeComments',
    descKey: 'analyzeCommentsDesc',
  },
  {
    id: 'description-analyzer',
    tier: 'supporter',
    icon: <AlignLeft className="w-4 h-4" />,
    getHref: (channel) => `/tools/description-analyzer?channel=${encodeURIComponent(channel.title)}`,
    translationKey: 'analyzeDescription',
    descKey: 'analyzeDescriptionDesc',
  },
];

export default function ToolConnections({ channel, topVideoId }: ToolConnectionsProps) {
  const t = useTranslations('toolConnections');
  const tTools = useTranslations('tools');

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="mt-12 p-6 bg-gradient-to-br from-zinc-900 to-zinc-800 rounded-2xl border border-zinc-700"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-cyan-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">{t('discoverMore')}</h2>
          <p className="text-sm text-zinc-400">{t('discoverMoreDesc')}</p>
        </div>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Thumbnail Previewer - uses top video */}
        {topVideoId && (
          <TierLockedButton
            requiredTier="supporter"
            featureName={tTools('thumbnailPreviewer.title')}
            featureDescription={t('analyzeThumbnailDesc')}
            href={`/tools/thumbnail-previewer?v=${topVideoId}`}
            variant="secondary"
            icon={<ImageIcon className="w-4 h-4" />}
            showBadge
            className="justify-start text-left"
          >
            {t('analyzeThumbnail')}
          </TierLockedButton>
        )}

        {/* Other tool connections */}
        {TOOL_CONNECTIONS.map((tool) => (
          <TierLockedButton
            key={tool.id}
            requiredTier={tool.tier}
            featureName={tTools(`${tool.id.replace('-', '')}.title`, { defaultValue: t(tool.translationKey) })}
            featureDescription={t(tool.descKey)}
            href={tool.getHref(channel, topVideoId)}
            variant="secondary"
            icon={tool.icon}
            showBadge
            className="justify-start text-left"
          >
            {t(tool.translationKey)}
          </TierLockedButton>
        ))}
      </div>
    </motion.section>
  );
}

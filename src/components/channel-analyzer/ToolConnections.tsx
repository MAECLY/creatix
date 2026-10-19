'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Sparkles, Tag, FileText, Search, DollarSign, Image as ImageIcon, TrendingUp, GitCompare, MessageSquare, AlignLeft } from 'lucide-react';
import ToolLinkButton from '@/components/shared/ToolLinkButton';

interface ToolConnectionsProps {
  channel: {
    id: string;
    title: string;
  };
  topVideoId?: string;
}

interface ToolConnection {
  id: string;
  icon: React.ReactNode;
  getHref: (channel: { id: string; title: string }, topVideoId?: string) => string;
  translationKey: string;
  descKey: string;
}

const TOOL_CONNECTIONS: ToolConnection[] = [
  {
    id: 'tags-extractor',
    icon: <Tag className="w-4 h-4" />,
    getHref: (channel) => `/tools/tags-extractor?channel=${encodeURIComponent(channel.title)}`,
    translationKey: 'extractTags',
    descKey: 'extractTagsDesc',
  },
  {
    id: 'title-generator',
    icon: <FileText className="w-4 h-4" />,
    getHref: (channel) => `/tools/title-generator?channel=${encodeURIComponent(channel.title)}`,
    translationKey: 'analyzeTitles',
    descKey: 'analyzeTitlesDesc',
  },
  {
    id: 'ads-analyzer',
    icon: <Search className="w-4 h-4" />,
    getHref: (channel) => `/tools/ads-analyzer?channel=${encodeURIComponent(channel.title)}&tab=selector`,
    translationKey: 'findBestVideos',
    descKey: 'findBestVideosDesc',
  },
  {
    id: 'revenue-calculator',
    icon: <DollarSign className="w-4 h-4" />,
    getHref: (channel) => `/tools/revenue-calculator?channel=${encodeURIComponent(channel.title)}`,
    translationKey: 'estimateRevenue',
    descKey: 'estimateRevenueDesc',
  },
  {
    id: 'trending-thumbnails',
    icon: <TrendingUp className="w-4 h-4" />,
    getHref: () => `/tools/trending-thumbnails`,
    translationKey: 'viewPatterns',
    descKey: 'viewPatternsDesc',
  },
  {
    id: 'channel-compare',
    icon: <GitCompare className="w-4 h-4" />,
    getHref: (channel) => `/compare?channels=${channel.id}`,
    translationKey: 'compareChannels',
    descKey: 'compareChannelsDesc',
  },
  {
    id: 'comments-analyzer',
    icon: <MessageSquare className="w-4 h-4" />,
    getHref: (channel) => `/tools/comments-analyzer?channel=${encodeURIComponent(channel.title)}`,
    translationKey: 'analyzeComments',
    descKey: 'analyzeCommentsDesc',
  },
  {
    id: 'description-analyzer',
    icon: <AlignLeft className="w-4 h-4" />,
    getHref: (channel) => `/tools/description-analyzer?channel=${encodeURIComponent(channel.title)}`,
    translationKey: 'analyzeDescription',
    descKey: 'analyzeDescriptionDesc',
  },
];

export default function ToolConnections({ channel, topVideoId }: ToolConnectionsProps) {
  const t = useTranslations('toolConnections');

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
          <ToolLinkButton
            href={`/tools/thumbnail-previewer?v=${topVideoId}`}
            variant="secondary"
            icon={<ImageIcon className="w-4 h-4" />}
            className="justify-start text-left"
          >
            {t('analyzeThumbnail')}
          </ToolLinkButton>
        )}

        {/* Other tool connections */}
        {TOOL_CONNECTIONS.map((tool) => (
          <ToolLinkButton
            key={tool.id}
            href={tool.getHref(channel, topVideoId)}
            variant="secondary"
            icon={tool.icon}
            className="justify-start text-left"
          >
            {t(tool.translationKey)}
          </ToolLinkButton>
        ))}
      </div>
    </motion.section>
  );
}

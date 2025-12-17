'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { Users, Video, Eye, Calendar, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { EnhancedChannelData, formatNumber, getChannelAge, CHANNEL_COLORS } from '@/types/compare';

interface ChannelCardProps {
  channel: EnhancedChannelData;
  index: number;
  isWinner?: boolean;
}

export default function ChannelCard({ channel, index, isWinner }: ChannelCardProps) {
  const t = useTranslations('comparePage.channelCard');
  const color = CHANNEL_COLORS[index % CHANNEL_COLORS.length];
  const { formatted: ageFormatted } = getChannelAge(channel.channelCreatedAt);

  const getTrendIcon = () => {
    switch (channel.growthTrend.trend) {
      case 'explosive':
      case 'growing':
        return <TrendingUp className="w-4 h-4 text-green-400" />;
      case 'declining':
        return <TrendingDown className="w-4 h-4 text-red-400" />;
      default:
        return <Minus className="w-4 h-4 text-zinc-400" />;
    }
  };

  const getTrendLabel = () => {
    switch (channel.growthTrend.trend) {
      case 'explosive':
        return t('explosiveGrowth');
      case 'growing':
        return t('growing');
      case 'declining':
        return t('declining');
      default:
        return t('stable');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`relative bg-gradient-to-br from-zinc-800 to-zinc-900 rounded-2xl p-5 border ${
        isWinner ? 'border-yellow-500/50 shadow-lg shadow-yellow-500/10' : 'border-zinc-700/50'
      }`}
    >
      {/* Channel number badge */}
      <div
        className="absolute -top-3 -left-3 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white shadow-lg"
        style={{ backgroundColor: color }}
      >
        {index + 1}
      </div>

      {/* Winner badge */}
      {isWinner && (
        <div className="absolute -top-2 -right-2 bg-yellow-500 text-black text-xs font-bold px-2 py-1 rounded-full">
          {t('top')}
        </div>
      )}

      {/* Channel header */}
      <div className="flex items-start gap-4 mb-4">
        <Image
          src={channel.thumbnailUrl}
          alt={channel.title}
          width={64}
          height={64}
          className="w-16 h-16 rounded-full border-2 border-zinc-700"
        />
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-zinc-100 truncate">{channel.title}</h3>
          {channel.customUrl && (
            <p className="text-sm text-zinc-400">{channel.customUrl}</p>
          )}
          <div className="flex items-center gap-2 mt-1">
            {getTrendIcon()}
            <span className="text-xs text-zinc-400">{getTrendLabel()}</span>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-zinc-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 text-zinc-400 mb-1">
            <Users className="w-4 h-4" />
            <span className="text-xs">{t('subscribers')}</span>
          </div>
          <p className="text-lg font-bold text-zinc-100">
            {formatNumber(channel.subscriberCount)}
          </p>
        </div>

        <div className="bg-zinc-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 text-zinc-400 mb-1">
            <Video className="w-4 h-4" />
            <span className="text-xs">{t('videos')}</span>
          </div>
          <p className="text-lg font-bold text-zinc-100">
            {formatNumber(channel.videoCount)}
          </p>
        </div>

        <div className="bg-zinc-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 text-zinc-400 mb-1">
            <Eye className="w-4 h-4" />
            <span className="text-xs">{t('totalViews')}</span>
          </div>
          <p className="text-lg font-bold text-zinc-100">
            {formatNumber(channel.viewCount)}
          </p>
        </div>

        <div className="bg-zinc-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 text-zinc-400 mb-1">
            <Calendar className="w-4 h-4" />
            <span className="text-xs">{t('channelAge')}</span>
          </div>
          <p className="text-lg font-bold text-zinc-100">{ageFormatted}</p>
        </div>
      </div>

      {/* Quick stats row */}
      <div className="mt-4 pt-4 border-t border-zinc-700/50 grid grid-cols-3 gap-2 text-center">
        <div>
          <p className="text-xs text-zinc-400">{t('avgViews')}</p>
          <p className="text-sm font-semibold text-zinc-200">
            {formatNumber(channel.avgViewsPerVideo)}
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-400">{t('engagement')}</p>
          <p className="text-sm font-semibold text-zinc-200">
            {channel.engagementRate.toFixed(2)}%
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-400">{t('uploadMonth')}</p>
          <p className="text-sm font-semibold text-zinc-200">
            {channel.uploadFrequency.toFixed(1)}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

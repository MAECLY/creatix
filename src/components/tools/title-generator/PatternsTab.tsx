'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import type { ExtendedTitleAnalysis } from '@/types/titleGenerator';
import { PatternCard } from './PatternCard';
import TierLockedButton from '@/components/shared/premium/TierLockedButton';

interface PatternsTabProps {
  analysis: ExtendedTitleAnalysis;
}

export function PatternsTab({ analysis }: PatternsTabProps) {
  const t = useTranslations('tools.titleGenerator');
  const tc = useTranslations('toolConnections');
  const router = useRouter();

  const handleViewThumbnail = (videoId: string) => {
    router.push(`/tools/thumbnail-previewer?v=${videoId}`);
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toLocaleString();
  };

  const patterns = [
    {
      key: 'numbers',
      title: t('patterns.numbers'),
      stats: analysis.titlesWithNumbers,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
        </svg>
      ),
    },
    {
      key: 'questions',
      title: t('patterns.questions'),
      stats: analysis.titlesWithQuestions,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      key: 'emojis',
      title: t('patterns.emojis'),
      stats: analysis.titlesWithEmojis,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      key: 'colons',
      title: t('patterns.colons'),
      stats: analysis.titlesWithColons,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
        </svg>
      ),
    },
    {
      key: 'brackets',
      title: t('patterns.brackets'),
      stats: analysis.titlesWithBrackets,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-4">
          <p className="text-zinc-400 text-sm mb-1">{t('stats.videosAnalyzed')}</p>
          <p className="text-2xl font-bold text-white">{analysis.totalVideosAnalyzed}</p>
        </div>
        <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-4">
          <p className="text-zinc-400 text-sm mb-1">{t('stats.avgLength')}</p>
          <p className="text-2xl font-bold text-white">{analysis.avgTitleLength}</p>
        </div>
        <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-4">
          <p className="text-zinc-400 text-sm mb-1">{t('stats.optimalLength')}</p>
          <p className="text-2xl font-bold text-cyan-400">
            {analysis.optimalTitleLength.min}-{analysis.optimalTitleLength.max}
          </p>
        </div>
        <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-4">
          <p className="text-zinc-400 text-sm mb-1">{t('stats.avgViews')}</p>
          <p className="text-2xl font-bold text-white">
            {formatNumber(analysis.channelAverageViews)}
          </p>
        </div>
      </div>

      {/* Pattern Cards */}
      <div>
        <h3 className="text-lg font-medium text-white mb-4">{t('sections.patterns')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {patterns.map((pattern) => (
            <PatternCard
              key={pattern.key}
              title={pattern.title}
              icon={pattern.icon}
              stats={pattern.stats}
              channelAvgViews={analysis.channelAverageViews}
            />
          ))}
        </div>
      </div>

      {/* Power Words */}
      {analysis.powerWords.length > 0 && (
        <div className="bg-zinc-900/50 rounded-xl border border-zinc-800 p-6">
          <h3 className="text-lg font-medium text-white mb-4">{t('sections.powerWords')}</h3>
          <div className="flex flex-wrap gap-2">
            {analysis.powerWords.map((pw) => (
              <span
                key={pw.word}
                className={`px-3 py-1.5 rounded-full text-sm border ${
                  pw.performanceMultiplier > 1.1
                    ? 'bg-green-500/10 border-green-500/30 text-green-400'
                    : pw.performanceMultiplier < 0.9
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-300'
                }`}
                title={`${formatNumber(pw.avgViews)} avg views, ${pw.count} uses`}
              >
                {pw.word}
                <span className="ml-1 text-xs opacity-70">
                  {pw.performanceMultiplier > 1 ? '+' : ''}
                  {Math.round((pw.performanceMultiplier - 1) * 100)}%
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Top Performing Titles */}
      <div className="bg-zinc-900/50 rounded-xl border border-zinc-800 p-6">
        <h3 className="text-lg font-medium text-white mb-4">{t('sections.topTitles')}</h3>
        <div className="space-y-3">
          {analysis.topPerformingTitles.slice(0, 5).map((video, index) => (
            <div
              key={video.videoId}
              className="flex items-center gap-3 p-3 bg-zinc-800/50 rounded-lg"
            >
              <span className="w-6 h-6 flex items-center justify-center rounded-full bg-cyan-500/20 text-cyan-400 text-sm font-bold">
                {index + 1}
              </span>
              {video.thumbnailUrl && (
                <div className="relative w-20 h-12 rounded overflow-hidden flex-shrink-0">
                  <Image
                    src={video.thumbnailUrl}
                    alt={video.title}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm line-clamp-1">{video.title}</p>
                <p className="text-zinc-500 text-xs">
                  {formatNumber(video.viewCount)} {t('views')}
                </p>
              </div>
              <div className="flex-shrink-0 flex gap-2">
                <button
                  onClick={() => handleViewThumbnail(video.videoId)}
                  className="px-3 py-1.5 text-xs font-medium text-cyan-400 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg transition-colors flex items-center gap-1.5"
                  title={tc('viewThumbnail')}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="hidden sm:inline">{tc('viewThumbnail')}</span>
                </button>
                <TierLockedButton
                  requiredTier="pro"
                  featureName={tc('extractTags')}
                  featureDescription={tc('extractTagsDesc')}
                  href={`/tools/tags-extractor?v=${video.videoId}&mode=single`}
                  variant="secondary"
                  className="text-xs"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  <span className="hidden sm:inline">{tc('extractTags')}</span>
                </TierLockedButton>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      {analysis.recommendations.length > 0 && (
        <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-xl border border-cyan-500/20 p-6">
          <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            {t('sections.recommendations')}
          </h3>
          <ul className="space-y-2">
            {analysis.recommendations.map((rec, index) => (
              <li key={index} className="flex items-start gap-2 text-zinc-300">
                <svg className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {t(`titleRecs.${rec.key}`, rec.params)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

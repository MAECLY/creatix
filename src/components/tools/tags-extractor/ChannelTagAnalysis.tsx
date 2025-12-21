'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import type { ExtendedTagAnalysis, TagsExportFormat } from '@/types/tags';
import { TopTagsChart } from './TopTagsChart';
import { TagEffectivenessTable } from './TagEffectivenessTable';
import TierLockedButton from '@/components/shared/premium/TierLockedButton';

interface ChannelTagAnalysisProps {
  result: ExtendedTagAnalysis;
  onExport: (format: TagsExportFormat) => void;
}

export function ChannelTagAnalysis({ result, onExport }: ChannelTagAnalysisProps) {
  const t = useTranslations('tools.tagsExtractor');
  const tc = useTranslations('toolConnections');
  const router = useRouter();

  const handleViewPatterns = () => {
    router.push(`/tools/title-generator?channel=${encodeURIComponent(result.channelTitle)}`);
  };

  const handleOptimizeAds = () => {
    router.push(`/tools/ads-analyzer?channel=${encodeURIComponent(result.channelTitle)}&tab=selector`);
  };

  return (
    <div className="space-y-6">
      {/* Channel Header */}
      <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-4">
        <div className="flex items-center gap-4">
          {result.channelThumbnail && (
            <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0">
              <Image
                src={result.channelThumbnail}
                alt={result.channelTitle}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          )}
          <div>
            <h3 className="text-xl font-semibold text-white">{result.channelTitle}</h3>
            <p className="text-zinc-400 text-sm">
              {result.totalVideosAnalyzed} {t('videosAnalyzed')}
            </p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-4">
          <p className="text-zinc-400 text-sm mb-1">{t('stats.totalTags')}</p>
          <p className="text-2xl font-bold text-white">{result.totalUniqueTags}</p>
        </div>
        <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-4">
          <p className="text-zinc-400 text-sm mb-1">{t('stats.avgPerVideo')}</p>
          <p className="text-2xl font-bold text-white">{result.avgTagsPerVideo}</p>
        </div>
        <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-4">
          <p className="text-zinc-400 text-sm mb-1">{t('stats.videosWithTags')}</p>
          <p className="text-2xl font-bold text-green-400">{result.videosWithTags}</p>
        </div>
        <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-4">
          <p className="text-zinc-400 text-sm mb-1">{t('stats.videosWithoutTags')}</p>
          <p className="text-2xl font-bold text-amber-400">{result.videosWithoutTags}</p>
        </div>
      </div>

      {/* Export and Tool Connection Buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onExport('csv')}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg text-sm text-zinc-300 hover:text-white transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          {t('exportCsv')}
        </button>
        <button
          onClick={() => onExport('txt')}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg text-sm text-zinc-300 hover:text-white transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          {t('exportTxt')}
        </button>

        {/* Tool Connection Buttons */}
        <div className="w-full h-px bg-zinc-700/50 my-2 sm:hidden" />
        <button
          onClick={handleViewPatterns}
          className="flex items-center gap-2 px-4 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          {tc('viewPatterns')}
        </button>
        <button
          onClick={handleOptimizeAds}
          className="flex items-center gap-2 px-4 py-2 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 rounded-lg text-sm text-purple-400 hover:text-purple-300 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          {tc('optimizeAds')}
        </button>
        <TierLockedButton
          requiredTier="vip"
          featureName={tc('estimateRevenue')}
          featureDescription={tc('estimateRevenueDesc')}
          href={`/tools/revenue-calculator?channel=${encodeURIComponent(result.channelTitle)}`}
          variant="secondary"
          className="text-sm"
        >
          {tc('estimateRevenue')}
        </TierLockedButton>
      </div>

      {/* Top Tags Chart */}
      <div className="bg-zinc-900/50 rounded-xl border border-zinc-800 p-6">
        <h4 className="text-lg font-medium text-white mb-4">{t('sections.topTags')}</h4>
        <TopTagsChart tags={result.topTags} />
      </div>

      {/* Tag Effectiveness Table */}
      <div className="bg-zinc-900/50 rounded-xl border border-zinc-800 p-6">
        <h4 className="text-lg font-medium text-white mb-4">{t('sections.effectiveness')}</h4>
        <p className="text-zinc-400 text-sm mb-4">{t('effectivenessDescription')}</p>
        <TagEffectivenessTable tags={result.tagEffectiveness} />
      </div>

      {/* Recommendations */}
      {result.recommendations.length > 0 && (
        <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-xl border border-cyan-500/20 p-6">
          <h4 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            {t('sections.recommendations')}
          </h4>
          <ul className="space-y-2">
            {result.recommendations.map((rec, index) => (
              <li key={index} className="flex items-start gap-2 text-zinc-300">
                <svg className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {t(`tagRecs.${rec.key}`, rec.params)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

'use client';

import { useTranslations } from 'next-intl';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import type { EnhancedAnalysisResult } from '@/lib/comments-enhanced';

interface QualityTabProps {
  data: EnhancedAnalysisResult;
}

export default function QualityTab({ data }: QualityTabProps) {
  const t = useTranslations('tools.commentsAnalyzer');

  if (!data.spamAnalysis) {
    return (
      <div className="text-center py-12">
        <p className="text-zinc-500">{t('qualityTab.noData')}</p>
      </div>
    );
  }

  const { totalSpamDetected, spamPercentage, cleanCommentPercentage, spamByType, topSpamComments } = data.spamAnalysis;

  const pieData = [
    { name: t('qualityTab.clean'), value: 100 - spamPercentage, color: '#22c55e' },
    { name: t('qualityTab.spam'), value: spamPercentage, color: '#ef4444' },
  ];

  const typeData = [
    { key: 'promotional', label: t('qualityTab.types.promotional'), count: spamByType.promotional, color: '#f97316' },
    { key: 'duplicate', label: t('qualityTab.types.duplicate'), count: spamByType.duplicate, color: '#a855f7' },
    { key: 'linkSpam', label: t('qualityTab.types.linkSpam'), count: spamByType.linkSpam, color: '#ec4899' },
    { key: 'emojiSpam', label: t('qualityTab.types.emojiSpam'), count: spamByType.emojiSpam, color: '#eab308' },
    { key: 'lowQuality', label: t('qualityTab.types.lowQuality'), count: spamByType.lowQuality, color: '#64748b' },
    { key: 'botLike', label: t('qualityTab.types.botLike'), count: spamByType.botLike, color: '#14b8a6' },
  ];

  return (
    <div className="space-y-8">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-5">
          <p className="text-green-400 text-sm">{t('qualityTab.cleanComments')}</p>
          <p className="text-3xl font-bold text-white">{cleanCommentPercentage}%</p>
          <p className="text-zinc-500 text-sm">{t('qualityTab.qualityScore')}</p>
        </div>
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-5">
          <p className="text-red-400 text-sm">{t('qualityTab.spamDetected')}</p>
          <p className="text-3xl font-bold text-white">{totalSpamDetected}</p>
          <p className="text-zinc-500 text-sm">{spamPercentage}% {t('qualityTab.ofTotal')}</p>
        </div>
        <div className="bg-zinc-800/50 rounded-xl p-5">
          <p className="text-zinc-500 text-sm">{t('qualityTab.analysisStatus')}</p>
          <div className="flex items-center gap-2 mt-2">
            {cleanCommentPercentage >= 90 ? (
              <>
                <span className="w-3 h-3 rounded-full bg-green-500" />
                <span className="text-green-400 font-medium">{t('qualityTab.status.excellent')}</span>
              </>
            ) : cleanCommentPercentage >= 70 ? (
              <>
                <span className="w-3 h-3 rounded-full bg-yellow-500" />
                <span className="text-yellow-400 font-medium">{t('qualityTab.status.good')}</span>
              </>
            ) : (
              <>
                <span className="w-3 h-3 rounded-full bg-red-500" />
                <span className="text-red-400 font-medium">{t('qualityTab.status.needsWork')}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quality Pie Chart */}
        <div className="bg-zinc-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">{t('qualityTab.overview')}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                  formatter={(value) => [`${value}%`, '']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-green-500" />
              <span className="text-sm text-zinc-400">{t('qualityTab.clean')}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500" />
              <span className="text-sm text-zinc-400">{t('qualityTab.spam')}</span>
            </div>
          </div>
        </div>

        {/* Spam Types */}
        <div className="bg-zinc-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">{t('qualityTab.spamTypes')}</h3>
          <div className="space-y-3">
            {typeData.filter(t => t.count > 0).map((type) => (
              <div key={type.key} className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: type.color }} />
                <span className="flex-1 text-sm text-zinc-300">{type.label}</span>
                <span className="text-sm font-medium text-white">{type.count}</span>
              </div>
            ))}
            {typeData.every(t => t.count === 0) && (
              <p className="text-zinc-500 text-sm text-center py-4">{t('qualityTab.noSpamTypes')}</p>
            )}
          </div>
        </div>
      </div>

      {/* Top Spam Comments */}
      {topSpamComments && topSpamComments.length > 0 && (
        <div className="bg-zinc-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">{t('qualityTab.topSpam')}</h3>
          <div className="space-y-3">
            {topSpamComments.slice(0, 5).map((spam, index) => (
              <div key={index} className="p-4 bg-red-500/5 border border-red-500/20 rounded-lg">
                <p className="text-sm text-zinc-300 line-clamp-2">{spam.text}</p>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="text-xs text-zinc-500">{spam.authorDisplayName}</span>
                  <span className="text-xs text-red-400 font-medium">
                    {t('qualityTab.spamScore')}: {spam.spamScore}
                  </span>
                  {spam.reasons.map((reason, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-red-500/20 text-red-400 rounded text-xs">
                      {reason}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

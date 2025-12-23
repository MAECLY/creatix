'use client';

import { useTranslations } from 'next-intl';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import type { EnhancedAnalysisResult } from '@/lib/comments-enhanced';

interface EmojiTabProps {
  data: EnhancedAnalysisResult;
}

export default function EmojiTab({ data }: EmojiTabProps) {
  const t = useTranslations('tools.commentsAnalyzer');

  if (!data.emojiAnalysis) {
    return (
      <div className="text-center py-12">
        <p className="text-zinc-500">{t('emojiTab.noData')}</p>
      </div>
    );
  }

  const { totalEmojis, uniqueEmojis, topEmojis, emojiSentimentCorrelation } = data.emojiAnalysis;

  const sentimentData = [
    { name: t('sentiment.positive'), value: emojiSentimentCorrelation.positive, color: '#22c55e' },
    { name: t('sentiment.neutral'), value: emojiSentimentCorrelation.neutral, color: '#eab308' },
    { name: t('sentiment.negative'), value: emojiSentimentCorrelation.negative, color: '#ef4444' },
  ];

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-zinc-800/50 rounded-xl p-5">
          <p className="text-zinc-500 text-sm">{t('emojiTab.totalEmojis')}</p>
          <p className="text-3xl font-bold text-white">{totalEmojis.toLocaleString()}</p>
        </div>
        <div className="bg-zinc-800/50 rounded-xl p-5">
          <p className="text-zinc-500 text-sm">{t('emojiTab.uniqueEmojis')}</p>
          <p className="text-3xl font-bold text-cyan-400">{uniqueEmojis}</p>
        </div>
        <div className="bg-zinc-800/50 rounded-xl p-5">
          <p className="text-zinc-500 text-sm">{t('emojiTab.avgPerComment')}</p>
          <p className="text-3xl font-bold text-white">
            {data.totalComments > 0 ? (totalEmojis / data.totalComments).toFixed(1) : 0}
          </p>
        </div>
      </div>

      {/* Emoji Grid & Sentiment */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Emojis */}
        <div className="bg-zinc-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">{t('emojiTab.topEmojis')}</h3>
          <div className="grid grid-cols-5 gap-3">
            {topEmojis.slice(0, 20).map((emoji, index) => (
              <div
                key={index}
                className={`flex flex-col items-center p-3 rounded-lg border ${
                  emoji.sentiment === 'positive'
                    ? 'bg-green-500/5 border-green-500/20'
                    : emoji.sentiment === 'negative'
                    ? 'bg-red-500/5 border-red-500/20'
                    : 'bg-zinc-900/50 border-zinc-700'
                }`}
              >
                <span className="text-2xl">{emoji.emoji}</span>
                <span className="text-xs text-zinc-400 mt-1">{emoji.count}</span>
              </div>
            ))}
          </div>
          {topEmojis.length === 0 && (
            <p className="text-zinc-500 text-center py-8">{t('emojiTab.noEmojis')}</p>
          )}
        </div>

        {/* Sentiment Correlation */}
        <div className="bg-zinc-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">{t('emojiTab.sentimentCorrelation')}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={sentimentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {sentimentData.map((entry, index) => (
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
          <p className="text-xs text-zinc-500 text-center mt-4">
            {t('emojiTab.correlationDescription')}
          </p>
        </div>
      </div>

      {/* Emoji Legend */}
      <div className="bg-zinc-800/50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">{t('emojiTab.emojiBreakdown')}</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {topEmojis.slice(0, 10).map((emoji, index) => (
            <div
              key={index}
              className="flex items-center gap-3 p-3 bg-zinc-900/50 rounded-lg"
            >
              <span className="text-3xl">{emoji.emoji}</span>
              <div>
                <div className="font-bold text-white">{emoji.count}</div>
                <div className={`text-xs ${
                  emoji.sentiment === 'positive' ? 'text-green-400' :
                  emoji.sentiment === 'negative' ? 'text-red-400' : 'text-yellow-400'
                }`}>
                  {t(`sentiment.${emoji.sentiment}`)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

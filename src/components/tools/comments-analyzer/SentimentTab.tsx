'use client';

import { useLocale, useTranslations } from 'next-intl';
import { intlLocale } from '@/lib/i18n/format';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { EnhancedAnalysisResult } from '@/lib/comments-enhanced';

interface SentimentTabProps {
  data: EnhancedAnalysisResult;
}

const COLORS = {
  positive: '#22c55e',
  neutral: '#eab308',
  negative: '#ef4444',
};

export default function SentimentTab({ data }: SentimentTabProps) {
  const t = useTranslations('tools.commentsAnalyzer');
  const locale = useLocale();

  const pieData = [
    { name: t('sentiment.positive'), value: data.sentimentBreakdown.positive, color: COLORS.positive },
    { name: t('sentiment.neutral'), value: data.sentimentBreakdown.neutral, color: COLORS.neutral },
    { name: t('sentiment.negative'), value: data.sentimentBreakdown.negative, color: COLORS.negative },
  ];

  return (
    <div className="space-y-8">
      {/* Distribution Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-zinc-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">{t('sentimentTab.distribution')}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Percentages */}
          <div className="flex justify-center gap-6 mt-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">{data.sentimentPercentages.positive}%</div>
              <div className="text-xs text-zinc-500">{t('sentiment.positive')}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-400">{data.sentimentPercentages.neutral}%</div>
              <div className="text-xs text-zinc-500">{t('sentiment.neutral')}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-400">{data.sentimentPercentages.negative}%</div>
              <div className="text-xs text-zinc-500">{t('sentiment.negative')}</div>
            </div>
          </div>
        </div>

        {/* Sentiment Over Time */}
        {data.sentimentOverTime && data.sentimentOverTime.length > 0 && (
          <div className="bg-zinc-800/50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">{t('sentimentTab.overTime')}</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <LineChart data={data.sentimentOverTime}>
                  <XAxis
                    dataKey="date"
                    tick={{ fill: '#71717a', fontSize: 10 }}
                    tickFormatter={(value) => new Date(value).toLocaleDateString(intlLocale(locale), { month: 'short', day: 'numeric' })}
                  />
                  <YAxis tick={{ fill: '#71717a', fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="positive" stroke={COLORS.positive} name={t('sentiment.positive')} dot={false} />
                  <Line type="monotone" dataKey="neutral" stroke={COLORS.neutral} name={t('sentiment.neutral')} dot={false} />
                  <Line type="monotone" dataKey="negative" stroke={COLORS.negative} name={t('sentiment.negative')} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Keywords */}
      {data.topKeywords && data.topKeywords.length > 0 && (
        <div className="bg-zinc-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">{t('sentimentTab.topKeywords')}</h3>
          <div className="flex flex-wrap gap-2">
            {data.topKeywords.map((keyword, index) => (
              <span
                key={index}
                className={`px-3 py-1.5 rounded-full text-sm font-medium ${
                  keyword.sentiment === 'positive'
                    ? 'bg-green-500/20 text-green-400'
                    : keyword.sentiment === 'negative'
                    ? 'bg-red-500/20 text-red-400'
                    : 'bg-zinc-700 text-zinc-300'
                }`}
              >
                {keyword.word}
                <span className="ml-1 opacity-60">({keyword.count})</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Top Comments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Positive Comments */}
        <div className="bg-zinc-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-green-500" />
            {t('sentimentTab.topPositive')}
          </h3>
          <div className="space-y-3">
            {data.topPositiveComments.slice(0, 5).map((item, index) => (
              <div key={index} className="bg-green-500/5 border border-green-500/20 rounded-lg p-3">
                <p className="text-sm text-zinc-300 line-clamp-2">{item.comment.text}</p>
                <div className="flex items-center gap-3 mt-2 text-xs text-zinc-500">
                  <span>{item.comment.authorDisplayName}</span>
                  <span className="flex items-center gap-1">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                    </svg>
                    {item.comment.likeCount}
                  </span>
                  <span className="text-green-400 font-medium">+{item.comparative.toFixed(2)}</span>
                </div>
              </div>
            ))}
            {data.topPositiveComments.length === 0 && (
              <p className="text-zinc-500 text-sm">{t('sentimentTab.noPositive')}</p>
            )}
          </div>
        </div>

        {/* Negative Comments */}
        <div className="bg-zinc-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500" />
            {t('sentimentTab.topNegative')}
          </h3>
          <div className="space-y-3">
            {data.topNegativeComments.slice(0, 5).map((item, index) => (
              <div key={index} className="bg-red-500/5 border border-red-500/20 rounded-lg p-3">
                <p className="text-sm text-zinc-300 line-clamp-2">{item.comment.text}</p>
                <div className="flex items-center gap-3 mt-2 text-xs text-zinc-500">
                  <span>{item.comment.authorDisplayName}</span>
                  <span className="flex items-center gap-1">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                    </svg>
                    {item.comment.likeCount}
                  </span>
                  <span className="text-red-400 font-medium">{item.comparative.toFixed(2)}</span>
                </div>
              </div>
            ))}
            {data.topNegativeComments.length === 0 && (
              <p className="text-zinc-500 text-sm">{t('sentimentTab.noNegative')}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

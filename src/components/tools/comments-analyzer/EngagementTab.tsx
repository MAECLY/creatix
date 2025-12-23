'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { EnhancedAnalysisResult } from '@/lib/comments-enhanced';

interface EngagementTabProps {
  data: EnhancedAnalysisResult;
}

export default function EngagementTab({ data }: EngagementTabProps) {
  const t = useTranslations('tools.commentsAnalyzer');

  // Chart data for engagement metrics
  const engagementData = [
    { name: t('engagementTab.avgLikes'), value: data.engagementMetrics.avgLikesPerComment },
    { name: t('engagementTab.avgReplies'), value: data.engagementMetrics.avgRepliesPerComment },
  ];

  return (
    <div className="space-y-8">
      {/* Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-zinc-800/50 rounded-xl p-4">
          <p className="text-zinc-500 text-sm">{t('engagementTab.totalLikes')}</p>
          <p className="text-2xl font-bold text-white">{data.engagementMetrics.totalLikes.toLocaleString()}</p>
        </div>
        <div className="bg-zinc-800/50 rounded-xl p-4">
          <p className="text-zinc-500 text-sm">{t('engagementTab.totalReplies')}</p>
          <p className="text-2xl font-bold text-white">{data.engagementMetrics.totalReplies.toLocaleString()}</p>
        </div>
        <div className="bg-zinc-800/50 rounded-xl p-4">
          <p className="text-zinc-500 text-sm">{t('engagementTab.avgLikes')}</p>
          <p className="text-2xl font-bold text-cyan-400">{data.engagementMetrics.avgLikesPerComment}</p>
        </div>
        <div className="bg-zinc-800/50 rounded-xl p-4">
          <p className="text-zinc-500 text-sm">{t('engagementTab.engagementRate')}</p>
          <p className="text-2xl font-bold text-green-400">{data.engagementMetrics.engagementRate}</p>
        </div>
      </div>

      {/* Engagement Chart */}
      <div className="bg-zinc-800/50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">{t('engagementTab.overview')}</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart data={engagementData} layout="vertical">
              <XAxis type="number" tick={{ fill: '#71717a', fontSize: 12 }} />
              <YAxis dataKey="name" type="category" tick={{ fill: '#71717a', fontSize: 12 }} width={100} />
              <Tooltip
                contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '8px' }}
                labelStyle={{ color: '#fff' }}
              />
              <Bar dataKey="value" fill="#22d3ee" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Most Engaged Comments */}
      <div className="bg-zinc-800/50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">{t('engagementTab.mostEngaged')}</h3>
        <div className="space-y-4">
          {data.mostEngagedComments.slice(0, 10).map((item, index) => (
            <div key={index} className="flex items-start gap-4 p-4 bg-zinc-900/50 rounded-lg border border-zinc-700">
              <div className="flex-shrink-0 w-8 h-8 bg-cyan-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                {index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-zinc-300 line-clamp-2">{item.comment.text}</p>
                <div className="flex items-center gap-4 mt-2">
                  <span className="text-xs text-zinc-500">{item.comment.authorDisplayName}</span>
                  <span className="flex items-center gap-1 text-xs text-zinc-400">
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                    </svg>
                    {item.comment.likeCount}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-zinc-400">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    {item.comment.replyCount}
                  </span>
                  <span className={`text-xs font-medium ${
                    item.sentiment === 'positive' ? 'text-green-400' :
                    item.sentiment === 'negative' ? 'text-red-400' : 'text-yellow-400'
                  }`}>
                    {t(`sentiment.${item.sentiment}`)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Fans */}
      {data.topFans && data.topFans.length > 0 && (
        <div className="bg-zinc-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">{t('engagementTab.topFans')}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.topFans.map((fan, index) => (
              <div key={index} className="flex items-center gap-3 p-3 bg-zinc-900/50 rounded-lg border border-zinc-700">
                <div className="relative w-10 h-10 rounded-full bg-zinc-700 overflow-hidden">
                  {fan.authorProfileImageUrl ? (
                    <Image src={fan.authorProfileImageUrl} alt={fan.authorDisplayName} fill className="object-cover" unoptimized />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-400 text-sm font-medium">
                      {fan.authorDisplayName.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{fan.authorDisplayName}</p>
                  <div className="flex items-center gap-3 text-xs text-zinc-500">
                    <span>{fan.commentCount} {t('engagementTab.comments')}</span>
                    <span>{fan.totalLikes} {t('engagementTab.likes')}</span>
                    <span className={`font-medium ${
                      fan.avgSentiment > 0.1 ? 'text-green-400' :
                      fan.avgSentiment < -0.1 ? 'text-red-400' : 'text-yellow-400'
                    }`}>
                      {fan.avgSentiment > 0 ? '+' : ''}{fan.avgSentiment.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

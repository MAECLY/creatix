'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import type { EnhancedAnalysisResult } from '@/lib/comments-enhanced';

interface ActionCenterTabProps {
  data: EnhancedAnalysisResult;
}

export default function ActionCenterTab({ data }: ActionCenterTabProps) {
  const t = useTranslations('tools.commentsAnalyzer');

  if (!data.actionItems) {
    return (
      <div className="text-center py-12">
        <p className="text-zinc-500">{t('actionCenterTab.noData')}</p>
      </div>
    );
  }

  const { unansweredQuestions, negativeFeedback, topFansToEngage } = data.actionItems;

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-cyan-400 text-sm">{t('actionCenterTab.questions')}</p>
              <p className="text-2xl font-bold text-white">{unansweredQuestions.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-red-400 text-sm">{t('actionCenterTab.negativeFeedback')}</p>
              <p className="text-2xl font-bold text-white">{negativeFeedback.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <p className="text-green-400 text-sm">{t('actionCenterTab.fansToEngage')}</p>
              <p className="text-2xl font-bold text-white">{topFansToEngage.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Unanswered Questions */}
      {unansweredQuestions.length > 0 && (
        <div className="bg-zinc-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {t('actionCenterTab.questionsToAnswer')}
          </h3>
          <div className="space-y-3">
            {unansweredQuestions.map((q, index) => (
              <div key={index} className="p-4 bg-cyan-500/5 border border-cyan-500/20 rounded-lg">
                <p className="text-sm text-zinc-300">{q.questionText}</p>
                <div className="flex items-center gap-4 mt-2">
                  <span className="text-xs text-zinc-500">{q.comment.authorDisplayName}</span>
                  <span className="flex items-center gap-1 text-xs text-zinc-400">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                    </svg>
                    {q.comment.likeCount}
                  </span>
                  {q.comment.videoTitle && (
                    <span className="text-xs text-zinc-500 truncate max-w-[200px]">
                      {q.comment.videoTitle}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Negative Feedback to Address */}
      {negativeFeedback.length > 0 && (
        <div className="bg-zinc-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {t('actionCenterTab.feedbackToAddress')}
          </h3>
          <div className="space-y-3">
            {negativeFeedback.map((item, index) => (
              <div key={index} className="p-4 bg-red-500/5 border border-red-500/20 rounded-lg">
                <p className="text-sm text-zinc-300">{item.comment.text}</p>
                <div className="flex items-center gap-4 mt-2">
                  <span className="text-xs text-zinc-500">{item.comment.authorDisplayName}</span>
                  <span className="flex items-center gap-1 text-xs text-zinc-400">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                    </svg>
                    {item.comment.likeCount}
                  </span>
                  <span className="text-xs text-red-400 font-medium">
                    {t('actionCenterTab.intensity')}: {item.intensity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Fans to Engage */}
      {topFansToEngage.length > 0 && (
        <div className="bg-zinc-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {t('actionCenterTab.topFans')}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topFansToEngage.map((fan, index) => (
              <div key={index} className="flex items-center gap-4 p-4 bg-green-500/5 border border-green-500/20 rounded-lg">
                <div className="relative w-12 h-12 rounded-full bg-zinc-700 overflow-hidden">
                  {fan.authorProfileImageUrl ? (
                    <Image src={fan.authorProfileImageUrl} alt={fan.authorDisplayName} fill className="object-cover" unoptimized />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-400 text-lg font-medium">
                      {fan.authorDisplayName.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-white">{fan.authorDisplayName}</p>
                  <div className="flex items-center gap-3 text-xs text-zinc-500">
                    <span>{fan.commentCount} {t('actionCenterTab.commentsLabel')}</span>
                    <span>{fan.totalLikes} {t('actionCenterTab.likesLabel')}</span>
                    <span className="text-green-400">
                      {t('actionCenterTab.sentiment')}: +{fan.avgSentiment.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {unansweredQuestions.length === 0 && negativeFeedback.length === 0 && topFansToEngage.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 bg-green-500/10 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-white mb-2">{t('actionCenterTab.allClear')}</h3>
          <p className="text-zinc-500">{t('actionCenterTab.allClearDescription')}</p>
        </div>
      )}
    </div>
  );
}

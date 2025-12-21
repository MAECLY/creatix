'use client';

import { useTranslations } from 'next-intl';
import type { EnhancedAnalysisResult } from '@/lib/comments-enhanced';

interface TopicsTabProps {
  data: EnhancedAnalysisResult;
}

export default function TopicsTab({ data }: TopicsTabProps) {
  const t = useTranslations('tools.commentsAnalyzer');

  if (!data.topics || data.topics.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 mx-auto mb-4 bg-zinc-800 rounded-full flex items-center justify-center">
          <svg className="w-8 h-8 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-white mb-2">{t('topicsTab.noTopics')}</h3>
        <p className="text-zinc-500">{t('topicsTab.noTopicsDescription')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Topic Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.topics.map((topic) => (
          <div key={topic.id} className="bg-zinc-800/50 rounded-xl p-5 border border-zinc-700 hover:border-cyan-500/50 transition-colors">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 bg-cyan-600/20 text-cyan-400 rounded-lg flex items-center justify-center text-sm font-bold">
                  {topic.id}
                </span>
                <h4 className="font-semibold text-white capitalize">{topic.name}</h4>
              </div>
              <span className="text-xs text-zinc-500">{topic.percentage}%</span>
            </div>

            {/* Keywords */}
            <div className="flex flex-wrap gap-1.5">
              {topic.keywords.map((kw, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 bg-zinc-700 text-zinc-300 rounded text-xs"
                  style={{ opacity: 0.4 + kw.probability * 0.6 }}
                >
                  {kw.term}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Questions Section */}
      {data.questions && data.questions.length > 0 && (
        <div className="bg-zinc-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {t('topicsTab.questions')}
          </h3>
          <div className="space-y-3">
            {data.questions.slice(0, 10).map((q, index) => (
              <div key={index} className="p-3 bg-zinc-900/50 rounded-lg border border-zinc-700">
                <p className="text-sm text-zinc-300">{q.questionText}</p>
                <div className="flex items-center gap-3 mt-2 text-xs text-zinc-500">
                  <span>{q.comment.authorDisplayName}</span>
                  <span className="flex items-center gap-1">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                    </svg>
                    {q.comment.likeCount}
                  </span>
                  {q.hasCreatorReply && (
                    <span className="text-green-400 font-medium">{t('topicsTab.answered')}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import { useTranslations } from 'next-intl';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import type { EnhancedAnalysisResult } from '@/lib/comments-enhanced';

interface LanguageTabProps {
  data: EnhancedAnalysisResult;
}

const COLORS = ['#22d3ee', '#a78bfa', '#f472b6', '#fbbf24', '#34d399', '#fb7185', '#60a5fa', '#c084fc'];

export default function LanguageTab({ data }: LanguageTabProps) {
  const t = useTranslations('tools.commentsAnalyzer');

  if (!data.languages) {
    return (
      <div className="text-center py-12">
        <p className="text-zinc-500">{t('languageTab.noData')}</p>
      </div>
    );
  }

  const { primaryLanguage, allLanguages, multilingualScore, regionHints } = data.languages;

  const pieData = allLanguages.map((lang) => ({
    name: lang.name,
    value: lang.count,
  }));

  return (
    <div className="space-y-8">
      {/* Primary Language & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-zinc-800/50 rounded-xl p-5">
          <p className="text-zinc-500 text-sm mb-1">{t('languageTab.primary')}</p>
          <p className="text-2xl font-bold text-white">{primaryLanguage.name}</p>
          <p className="text-cyan-400 text-sm">{primaryLanguage.percentage}% {t('languageTab.ofComments')}</p>
        </div>
        <div className="bg-zinc-800/50 rounded-xl p-5">
          <p className="text-zinc-500 text-sm mb-1">{t('languageTab.diversity')}</p>
          <p className="text-2xl font-bold text-white">{allLanguages.length} {t('languageTab.languages')}</p>
          <div className="mt-2 h-2 bg-zinc-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-purple-500"
              style={{ width: `${multilingualScore}%` }}
            />
          </div>
        </div>
        <div className="bg-zinc-800/50 rounded-xl p-5">
          <p className="text-zinc-500 text-sm mb-1">{t('languageTab.regions')}</p>
          <div className="flex flex-wrap gap-1.5 mt-1">
            {regionHints.map((region, idx) => (
              <span key={idx} className="px-2 py-0.5 bg-zinc-700 text-zinc-300 rounded text-xs">
                {region}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Language Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-zinc-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">{t('languageTab.distribution')}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Language List */}
        <div className="bg-zinc-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">{t('languageTab.breakdown')}</h3>
          <div className="space-y-3">
            {allLanguages.map((lang, index) => (
              <div key={index} className="flex items-center gap-3">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-white">{lang.name}</span>
                    <span className="text-sm text-zinc-400">{lang.percentage}%</span>
                  </div>
                  <div className="h-1.5 bg-zinc-700 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${lang.percentage}%`,
                        backgroundColor: COLORS[index % COLORS.length],
                      }}
                    />
                  </div>
                </div>
                <span className="text-xs text-zinc-500 w-16 text-right">{lang.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Readability (if available) */}
      {data.readability && (
        <div className="bg-zinc-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">{t('languageTab.readability')}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-zinc-900/50 rounded-lg p-4">
              <p className="text-zinc-500 text-sm">{t('languageTab.fleschScore')}</p>
              <p className="text-2xl font-bold text-white">{data.readability.avgFleschScore}</p>
              <p className="text-xs text-zinc-500 mt-1">
                {data.readability.avgFleschScore >= 60 ? t('languageTab.easy') :
                 data.readability.avgFleschScore >= 30 ? t('languageTab.medium') : t('languageTab.hard')}
              </p>
            </div>
            <div className="bg-zinc-900/50 rounded-lg p-4">
              <p className="text-zinc-500 text-sm">{t('languageTab.gradeLevel')}</p>
              <p className="text-2xl font-bold text-white">{data.readability.avgGradeLevel}</p>
            </div>
            <div className="bg-zinc-900/50 rounded-lg p-4">
              <p className="text-zinc-500 text-sm">{t('languageTab.readabilityDist')}</p>
              <div className="flex gap-2 mt-2">
                <div className="flex-1 text-center">
                  <div className="text-green-400 font-bold">{data.readability.distribution.easy}%</div>
                  <div className="text-xs text-zinc-500">{t('languageTab.easy')}</div>
                </div>
                <div className="flex-1 text-center">
                  <div className="text-yellow-400 font-bold">{data.readability.distribution.medium}%</div>
                  <div className="text-xs text-zinc-500">{t('languageTab.medium')}</div>
                </div>
                <div className="flex-1 text-center">
                  <div className="text-red-400 font-bold">{data.readability.distribution.hard}%</div>
                  <div className="text-xs text-zinc-500">{t('languageTab.hard')}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

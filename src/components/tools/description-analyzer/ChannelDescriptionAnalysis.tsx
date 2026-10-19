'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { useLocaleFormat } from '@/hooks/useLocaleFormat';
import type { ChannelDescriptionAnalysis as ChannelDescriptionAnalysisType } from '@/types/descriptionAnalyzer';
import { SEOScoreGauge } from './SEOScoreGauge';
import ExportMenu, { type ExportOption } from '@/components/shared/ExportMenu';
import { exportDescriptionChannelCSV, exportDescriptionKeywordsCSV, exportDescriptionCTAsCSV } from '@/lib/export-csv';
import { exportDescriptionAnalyzerChannelTxt } from '@/lib/export-txt';
import { exportDescriptionChannelPdf } from '@/lib/export-pdf';
import { exportDescriptionChannelXlsx } from '@/lib/export-xlsx';
import { useLocale } from 'next-intl';

interface ChannelDescriptionAnalysisProps {
  result: ChannelDescriptionAnalysisType;
}

interface PatternStatCardProps {
  label: string;
  stats: { count: number; percentage: number; performanceMultiplier: number };
}

function PatternStatCard({ label, stats }: PatternStatCardProps) {
  const t = useTranslations('tools.descriptionAnalyzer.channel');
  return (
    <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700/50">
      <div className="text-sm text-zinc-400 mb-2">{label}</div>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-bold text-white">{stats.percentage}%</span>
        <span className="text-sm text-zinc-500">{t('videosCount', { count: stats.count })}</span>
      </div>
      <div className={`text-xs mt-1 ${stats.performanceMultiplier >= 1 ? 'text-green-400' : 'text-red-400'}`}>
        {t('performance', {
          value: `${stats.performanceMultiplier >= 1 ? '+' : ''}${Math.round((stats.performanceMultiplier - 1) * 100)}`,
        })}
      </div>
    </div>
  );
}

type TabType = 'overview' | 'best' | 'worst' | 'patterns' | 'keywords';

export function ChannelDescriptionAnalysis({ result }: ChannelDescriptionAnalysisProps) {
  const t = useTranslations('tools.descriptionAnalyzer');
  const tConnections = useTranslations('toolConnections');
  const tExport = useTranslations('insights.export');
  const locale = useLocale() as 'es' | 'en';
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  // Export options for ExportMenu
  const exportOptions: ExportOption[] = [
    {
      id: 'csv-channel',
      label: `${result.totalVideosAnalyzed} ${t('channel.videosAnalyzed')}`,
      format: 'csv',
      action: () => exportDescriptionChannelCSV(result),
    },
    {
      id: 'csv-keywords',
      label: t('keywords.title'),
      format: 'csv',
      action: () => exportDescriptionKeywordsCSV(result),
    },
    {
      id: 'csv-ctas',
      label: 'CTAs',
      format: 'csv',
      action: () => exportDescriptionCTAsCSV(result),
    },
    {
      id: 'txt-report',
      label: tExport('fullReport'),
      format: 'txt',
      action: () => exportDescriptionAnalyzerChannelTxt(result),
    },
    {
      id: 'pdf-report',
      label: tExport('fullReport'),
      format: 'pdf',
      action: async () => {
        await exportDescriptionChannelPdf(result, { locale });
      },
    },
    {
      id: 'xlsx-full',
      label: tExport('fullReport'),
      format: 'xlsx',
      action: async () => {
        await exportDescriptionChannelXlsx(result, locale);
      },
    },
  ];

  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: t('channel.overview') },
    { id: 'best', label: t('channel.bestPerforming') },
    { id: 'worst', label: t('channel.worstPerforming') },
    { id: 'patterns', label: t('channel.commonPatterns') },
    { id: 'keywords', label: t('keywords.title') },
  ];

  const { formatFullNumber: formatNumber } = useLocaleFormat();

  return (
    <div className="space-y-6">
      {/* Channel Header */}
      <div className="bg-zinc-900/50 rounded-xl border border-zinc-800 p-6">
        <div className="flex items-center gap-4">
          {result.channelThumbnail && (
            <div className="relative w-16 h-16 rounded-full overflow-hidden bg-zinc-800 flex-shrink-0">
              <Image
                src={result.channelThumbnail}
                alt={result.channelTitle}
                fill
                className="object-cover"
              />
            </div>
          )}
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-white">{result.channelTitle}</h2>
            <p className="text-zinc-400">
              {result.totalVideosAnalyzed} {t('channel.videosAnalyzed')}
            </p>
          </div>
          <SEOScoreGauge score={result.avgSEOScore} size="md" />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-cyan-600 text-white'
                : 'bg-zinc-800 text-zinc-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-zinc-900/50 rounded-xl border border-zinc-800 p-6">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-zinc-800/50 rounded-lg">
                <div className="text-3xl font-bold text-white">{result.avgSEOScore}</div>
                <div className="text-sm text-zinc-500">{t('channel.avgScore')}</div>
              </div>
              <div className="text-center p-4 bg-zinc-800/50 rounded-lg">
                <div className="text-3xl font-bold text-white">{result.avgWordCount}</div>
                <div className="text-sm text-zinc-500">{t('channel.avgLength')}</div>
              </div>
              <div className="text-center p-4 bg-zinc-800/50 rounded-lg">
                <div className="text-3xl font-bold text-white">{result.descriptionsWithTimestamps.percentage}%</div>
                <div className="text-sm text-zinc-500">{t('channel.withTimestamps')}</div>
              </div>
              <div className="text-center p-4 bg-zinc-800/50 rounded-lg">
                <div className="text-3xl font-bold text-white">{result.descriptionsWithCTA.percentage}%</div>
                <div className="text-sm text-zinc-500">{t('channel.withCTA')}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <PatternStatCard label={t('channel.withLinks')} stats={result.descriptionsWithLinks} />
              <PatternStatCard label={t('channel.withHashtags')} stats={result.descriptionsWithHashtags} />
            </div>

            {/* CTA Patterns */}
            {result.ctaPatterns.length > 0 && (
              <div>
                <h4 className="text-lg font-semibold text-white mb-3">{t('channel.ctaAnalysis')}</h4>
                <div className="flex flex-wrap gap-2">
                  {result.ctaPatterns.map((cta) => (
                    <div key={cta.type} className="px-3 py-2 bg-zinc-800 rounded-lg">
                      <span className="text-white capitalize">{cta.type}</span>
                      <span className="text-zinc-500 ml-2">({cta.count}x)</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Best Performing Tab */}
        {activeTab === 'best' && (
          <div className="space-y-4">
            {result.topPerformingDescriptions.map((video) => (
              <div key={video.videoId} className="flex gap-4 p-4 bg-zinc-800/30 rounded-lg">
                <div className="relative w-32 aspect-video rounded overflow-hidden bg-zinc-800 flex-shrink-0">
                  {video.thumbnailUrl && (
                    <Image src={video.thumbnailUrl} alt={video.title} fill className="object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-white font-medium line-clamp-1">{video.title}</h4>
                  <div className="flex gap-4 text-sm text-zinc-500 mt-1">
                    <span>{t('channel.viewsCount', { views: formatNumber(video.viewCount) })}</span>
                    <span>{t('channel.scoreValue', { score: video.seoScore })}</span>
                    <span>{t('channel.wordsCount', { count: video.wordCount })}</span>
                  </div>
                  <p className="text-zinc-400 text-sm mt-2 line-clamp-2">{video.description}</p>
                </div>
                <div className="flex items-center">
                  <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-sm font-medium">
                    {video.seoScore}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Worst Performing Tab */}
        {activeTab === 'worst' && (
          <div className="space-y-4">
            {result.worstPerformingDescriptions.map((video) => (
              <div key={video.videoId} className="flex gap-4 p-4 bg-zinc-800/30 rounded-lg">
                <div className="relative w-32 aspect-video rounded overflow-hidden bg-zinc-800 flex-shrink-0">
                  {video.thumbnailUrl && (
                    <Image src={video.thumbnailUrl} alt={video.title} fill className="object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-white font-medium line-clamp-1">{video.title}</h4>
                  <div className="flex gap-4 text-sm text-zinc-500 mt-1">
                    <span>{t('channel.viewsCount', { views: formatNumber(video.viewCount) })}</span>
                    <span>{t('channel.scoreValue', { score: video.seoScore })}</span>
                    <span>{t('channel.wordsCount', { count: video.wordCount })}</span>
                  </div>
                  <p className="text-zinc-400 text-sm mt-2 line-clamp-2">{video.description}</p>
                </div>
                <div className="flex items-center">
                  <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-sm font-medium">
                    {video.seoScore}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Patterns Tab */}
        {activeTab === 'patterns' && (
          <div className="space-y-6">
            {/* Link Patterns */}
            {result.linkPatterns.length > 0 && (
              <div>
                <h4 className="text-lg font-semibold text-white mb-3">{t('channel.linkTypes')}</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {result.linkPatterns.map((link) => (
                    <div key={link.type} className="p-3 bg-zinc-800/50 rounded-lg text-center">
                      <div className="text-xl font-bold text-white">{t(`channel.linkType.${link.type}`)}</div>
                      <div className="text-sm text-zinc-500">{t('channel.percentOfVideos', { percent: link.percentage })}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Templates */}
            {result.descriptionTemplates.length > 0 && (
              <div>
                <h4 className="text-lg font-semibold text-white mb-3">{t('channel.templates')}</h4>
                <div className="space-y-3">
                  {result.descriptionTemplates.map((template) => (
                    <div key={template.id} className="p-4 bg-zinc-800/30 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                          template.confidence === 'high' ? 'bg-green-500/20 text-green-400' :
                          template.confidence === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-zinc-600/20 text-zinc-400'
                        }`}>
                          {t(`channel.confidence.${template.confidence}`)}
                        </span>
                        <span className="text-zinc-500 text-sm">{t('channel.templateVideos', { count: template.count })}</span>
                        <span className="text-zinc-500 text-sm">{t('channel.templateAvgViews', { views: formatNumber(template.avgViews) })}</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {template.structure.map((item) => (
                          <span key={item} className="px-2 py-1 bg-cyan-500/20 text-cyan-400 rounded text-sm capitalize">
                            {t(`channel.structure.${item}`)}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Keywords Tab */}
        {activeTab === 'keywords' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {result.commonKeywords.map((kw) => (
                <div
                  key={kw.keyword}
                  className="px-3 py-2 bg-zinc-800 rounded-lg border border-zinc-700"
                >
                  <span className="text-white">{kw.keyword}</span>
                  <span className="text-zinc-500 ml-2 text-sm">
                    {kw.percentage}% ({kw.count}x)
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Recommendations */}
      {result.recommendations.length > 0 && (
        <div className="bg-zinc-900/50 rounded-xl border border-zinc-800 p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            {t('recommendations.title')}
          </h3>
          <ul className="space-y-2">
            {result.recommendations.map((rec, index) => (
              <li key={index} className="flex items-start gap-2 text-zinc-300">
                <svg className="w-5 h-5 text-cyan-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
                {t(rec.key, rec.params || {})}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Export & Tool Connections */}
      <div className="flex flex-wrap gap-3 items-center">
        <ExportMenu options={exportOptions} />

        <div className="flex-1" />

        {/* Tool Connections */}
        <Link
          href={`/tools/title-generator?channel=${encodeURIComponent(result.channelTitle)}`}
          className="px-4 py-2 bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/30 text-cyan-400 rounded-lg transition-colors flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
          {tConnections('analyzeTitles')}
        </Link>
        <Link
          href={`/tools/tags-extractor?channel=${encodeURIComponent(result.channelTitle)}&mode=channel`}
          className="px-4 py-2 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-400 rounded-lg transition-colors flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
          {tConnections('extractTags')}
        </Link>
      </div>
    </div>
  );
}

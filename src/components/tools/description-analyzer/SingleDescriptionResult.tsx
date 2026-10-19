'use client';

import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { useLocaleFormat } from '@/hooks/useLocaleFormat';
import type { SingleDescriptionResult as SingleDescriptionResultType } from '@/types/descriptionAnalyzer';
import { SEOScoreGauge } from './SEOScoreGauge';
import { ScoreBreakdownCard } from './ScoreBreakdownCard';
import { KeywordsList } from './KeywordsList';
import { ReadabilityCard } from './ReadabilityCard';
import ExportMenu, { type ExportOption } from '@/components/shared/ExportMenu';
import { exportDescriptionSingleCSV } from '@/lib/export-csv';
import { exportDescriptionAnalyzerSingleTxt } from '@/lib/export-txt';
import { exportDescriptionSinglePdf } from '@/lib/export-pdf';
import { exportDescriptionSingleXlsx } from '@/lib/export-xlsx';
import { useLocale } from 'next-intl';

interface SingleDescriptionResultProps {
  result: SingleDescriptionResultType;
}

export function SingleDescriptionResult({ result }: SingleDescriptionResultProps) {
  const t = useTranslations('tools.descriptionAnalyzer');
  const tConnections = useTranslations('toolConnections');
  const tExport = useTranslations('insights.export');
  const locale = useLocale() as 'es' | 'en';

  // Export options for ExportMenu
  const exportOptions: ExportOption[] = [
    {
      id: 'csv-single',
      label: t('export.csv'),
      format: 'csv',
      action: () => exportDescriptionSingleCSV(result),
    },
    {
      id: 'txt-report',
      label: tExport('fullReport'),
      format: 'txt',
      action: () => exportDescriptionAnalyzerSingleTxt(result),
    },
    {
      id: 'pdf-report',
      label: tExport('fullReport'),
      format: 'pdf',
      action: async () => {
        await exportDescriptionSinglePdf(result, { locale });
      },
    },
    {
      id: 'xlsx-full',
      label: tExport('fullReport'),
      format: 'xlsx',
      action: async () => {
        await exportDescriptionSingleXlsx(result, locale);
      },
    },
  ];

  const handleCopyKeyword = async (keyword: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(keyword);
      return true;
    } catch {
      return false;
    }
  };

  const { formatFullNumber: formatNumber } = useLocaleFormat();

  const breakdownIcons = {
    length: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
      </svg>
    ),
    keywords: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
      </svg>
    ),
    links: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
      </svg>
    ),
    hashtags: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
      </svg>
    ),
    timestamps: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    cta: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
      </svg>
    ),
  };

  return (
    <div className="space-y-6">
      {/* Video Info Card */}
      <div className="bg-zinc-900/50 rounded-xl border border-zinc-800 p-6">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Thumbnail */}
          <div className="relative w-full md:w-64 aspect-video rounded-lg overflow-hidden bg-zinc-800 flex-shrink-0">
            {result.thumbnailUrl ? (
              <Image
                src={result.thumbnailUrl}
                alt={result.title}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-zinc-600">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
            )}
          </div>

          {/* Video Info */}
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-semibold text-white mb-2 line-clamp-2">
              {result.title}
            </h2>
            <p className="text-zinc-400 mb-4">{result.channelTitle}</p>

            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-lg font-bold text-white">{formatNumber(result.viewCount)}</div>
                <div className="text-xs text-zinc-500">{t('single.views')}</div>
              </div>
              <div>
                <div className="text-lg font-bold text-white">{formatNumber(result.likeCount)}</div>
                <div className="text-xs text-zinc-500">{t('single.likes')}</div>
              </div>
              <div>
                <div className="text-lg font-bold text-white">{result.wordCount}</div>
                <div className="text-xs text-zinc-500">{t('single.words')}</div>
              </div>
            </div>
          </div>

          {/* SEO Score */}
          <div className="flex flex-col items-center justify-center">
            <SEOScoreGauge score={result.seoScore.overall} size="lg" />
          </div>
        </div>
      </div>

      {/* Score Breakdown */}
      <div className="bg-zinc-900/50 rounded-xl border border-zinc-800 p-6">
        <h3 className="text-lg font-semibold text-white mb-4">{t('single.breakdownTitle')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <ScoreBreakdownCard
            component={result.seoScore.breakdown.length}
            icon={breakdownIcons.length}
          />
          <ScoreBreakdownCard
            component={result.seoScore.breakdown.keywords}
            icon={breakdownIcons.keywords}
          />
          <ScoreBreakdownCard
            component={result.seoScore.breakdown.links}
            icon={breakdownIcons.links}
          />
          <ScoreBreakdownCard
            component={result.seoScore.breakdown.hashtags}
            icon={breakdownIcons.hashtags}
          />
          <ScoreBreakdownCard
            component={result.seoScore.breakdown.timestamps}
            icon={breakdownIcons.timestamps}
          />
          <ScoreBreakdownCard
            component={result.seoScore.breakdown.cta}
            icon={breakdownIcons.cta}
          />
        </div>
      </div>

      {/* Keywords */}
      <KeywordsList keywords={result.keywords} onCopy={handleCopyKeyword} />

      {/* Readability */}
      <ReadabilityCard readability={result.readability} />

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
                {t(rec.key)}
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
          href={`/tools/tags-extractor?v=${result.videoId}`}
          className="px-4 py-2 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-400 rounded-lg transition-colors flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
          {tConnections('extractTags')}
        </Link>
        <Link
          href={`/tools/thumbnail-previewer?v=${result.videoId}`}
          className="px-4 py-2 bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/30 text-cyan-400 rounded-lg transition-colors flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          {tConnections('previewThumbnail')}
        </Link>
      </div>
    </div>
  );
}

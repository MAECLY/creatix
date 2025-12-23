'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import {
  analyzeImageColors,
  type ColorAnalysisResult,
  YOUTUBE_DARK_BG,
  YOUTUBE_LIGHT_BG,
} from '@/lib/colorAnalysis';
import ColorSwatch from './ColorSwatch';
import ExportMenu, { type ExportOption } from '@/components/shared/ExportMenu';
import { exportThumbnailAnalysisCSV } from '@/lib/export-csv';
import { exportThumbnailPreviewerTxt } from '@/lib/export-txt';
import { exportThumbnailPreviewerPdf } from '@/lib/export-pdf';
import { exportThumbnailPreviewerXlsx } from '@/lib/export-xlsx';
import { usePremium } from '@/contexts/PremiumContext';

interface ColorPaletteAnalyzerProps {
  thumbnailUrl: string | null;
  videoId?: string | null;
}

export default function ColorPaletteAnalyzer({ thumbnailUrl, videoId }: ColorPaletteAnalyzerProps) {
  const t = useTranslations('tools.thumbnailPreviewer.colorPalette');
  const tExport = useTranslations('premium.export');
  const locale = useLocale() as 'es' | 'en';
  const { tier } = usePremium();
  const pdfTier = tier === 'vip' ? 'vip' : 'pro';
  const [analysis, setAnalysis] = useState<ColorAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Prepare export options when analysis is available
  const getExportOptions = useCallback((): ExportOption[] => {
    if (!analysis) return [];

    const thumbnailData = {
      videoId: videoId || undefined,
      dominantColor: analysis.colors[0]?.hex || '#000000',
      paletteColors: analysis.colors.map(c => c.hex),
      darkThemeScore: analysis.darkThemeScore,
      lightThemeScore: analysis.lightThemeScore,
      overallScore: analysis.overallScore,
      recommendations: analysis.recommendations,
      textColorRecommendation: analysis.darkThemeScore > analysis.lightThemeScore ? 'light' as const : 'dark' as const,
      contrastRatio: Math.max(analysis.darkThemeScore, analysis.lightThemeScore) / 100,
    };

    return [
      {
        id: 'csv-thumbnail',
        label: t('dominantColors'),
        format: 'csv',
        action: () => exportThumbnailAnalysisCSV(thumbnailData),
      },
      {
        id: 'txt-report',
        label: tExport('fullReport'),
        format: 'txt',
        action: () => exportThumbnailPreviewerTxt(thumbnailData),
      },
      {
        id: 'pdf-thumbnail',
        label: tExport('pdfReport'),
        format: 'pdf',
        action: () => exportThumbnailPreviewerPdf(thumbnailData, { tier: pdfTier, locale }),
      },
      {
        id: 'xlsx-thumbnail',
        label: tExport('excelReport'),
        format: 'xlsx',
        action: () => exportThumbnailPreviewerXlsx(thumbnailData, { locale }),
      },
    ];
  }, [analysis, videoId, t, tExport, pdfTier, locale]);

  const analyzeColors = useCallback(async (url: string) => {
    setLoading(true);
    setError(null);

    try {
      const result = await analyzeImageColors(url);
      setAnalysis(result);
    } catch {
      setError('colorAnalysisFailed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (thumbnailUrl) {
      analyzeColors(thumbnailUrl);
    } else {
      setAnalysis(null);
    }
  }, [thumbnailUrl, analyzeColors]);

  if (!thumbnailUrl) {
    return (
      <div className="text-center py-12 text-zinc-500">
        {t('noThumbnail')}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-4">
        <svg
          className="animate-spin h-8 w-8 text-cyan-500"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        <p className="text-zinc-400">{t('analyzing')}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-400">{t(error)}</p>
        <button
          onClick={() => thumbnailUrl && analyzeColors(thumbnailUrl)}
          className="mt-4 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg transition-colors"
        >
          {t('retry')}
        </button>
      </div>
    );
  }

  if (!analysis) {
    return null;
  }

  const exportOptions = getExportOptions();

  return (
    <div className="space-y-8">
      {/* Export Button */}
      {exportOptions.length > 0 && (
        <div className="flex justify-end">
          <ExportMenu options={exportOptions} />
        </div>
      )}

      {/* Score Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <ScoreCard
          label={t('darkTheme')}
          score={analysis.darkThemeScore}
          bgColor={YOUTUBE_DARK_BG}
        />
        <ScoreCard
          label={t('lightTheme')}
          score={analysis.lightThemeScore}
          bgColor={YOUTUBE_LIGHT_BG}
        />
        <ScoreCard
          label={t('overallScore')}
          score={analysis.overallScore}
          isOverall
        />
      </div>

      {/* Color Palette */}
      <div>
        <h3 className="text-lg font-semibold text-zinc-200 mb-4">
          {t('dominantColors')}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {analysis.colors.map((color, index) => (
            <ColorSwatch key={`${color.hex}-${index}`} color={color} />
          ))}
        </div>
      </div>

      {/* Theme Previews */}
      <div>
        <h3 className="text-lg font-semibold text-zinc-200 mb-4">
          {t('themePreview')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Dark Theme Preview */}
          <ThemePreview
            theme="dark"
            bgColor={YOUTUBE_DARK_BG}
            thumbnailUrl={thumbnailUrl}
            score={analysis.darkThemeScore}
          />
          {/* Light Theme Preview */}
          <ThemePreview
            theme="light"
            bgColor={YOUTUBE_LIGHT_BG}
            thumbnailUrl={thumbnailUrl}
            score={analysis.lightThemeScore}
          />
        </div>
      </div>

      {/* Recommendations */}
      {analysis.recommendations.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-zinc-200 mb-4">
            {t('recommendationsTitle')}
          </h3>
          <div className="space-y-2">
            {analysis.recommendations.map((rec) => (
              <RecommendationItem key={rec} recommendation={rec} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Score Card Component
function ScoreCard({
  label,
  score,
  bgColor,
  isOverall = false,
}: {
  label: string;
  score: number;
  bgColor?: string;
  isOverall?: boolean;
}) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 50) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className={`p-4 rounded-lg border ${isOverall ? 'border-cyan-500 bg-zinc-800' : 'border-zinc-700 bg-zinc-800'}`}>
      <div className="flex items-center gap-3 mb-3">
        {bgColor && (
          <div
            className="w-6 h-6 rounded border border-zinc-600"
            style={{ backgroundColor: bgColor }}
          />
        )}
        <span className="text-sm text-zinc-400">{label}</span>
      </div>
      <div className="flex items-end gap-2">
        <span className={`text-3xl font-bold ${getScoreColor(score)}`}>
          {score}
        </span>
        <span className="text-zinc-500 text-sm mb-1">/100</span>
      </div>
      {/* Progress bar */}
      <div className="mt-3 h-2 bg-zinc-700 rounded-full overflow-hidden">
        <div
          className={`h-full ${getProgressColor(score)} transition-all duration-500`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

// Theme Preview Component
function ThemePreview({
  theme,
  bgColor,
  thumbnailUrl,
  score,
}: {
  theme: 'dark' | 'light';
  bgColor: string;
  thumbnailUrl: string;
  score: number;
}) {
  const t = useTranslations('tools.thumbnailPreviewer.colorPalette');
  const textColor = theme === 'dark' ? '#fff' : '#0f0f0f';
  const secondaryColor = theme === 'dark' ? '#aaa' : '#606060';

  return (
    <div
      className="p-4 rounded-lg border border-zinc-700"
      style={{ backgroundColor: bgColor }}
    >
      <div className="flex gap-3">
        {/* Thumbnail */}
        <div className="w-40 h-24 rounded overflow-hidden flex-shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={thumbnailUrl}
            alt="Thumbnail preview"
            className="w-full h-full object-cover"
          />
        </div>
        {/* Video Info */}
        <div className="flex-1 min-w-0">
          <p
            className="font-medium text-sm line-clamp-2"
            style={{ color: textColor }}
          >
            {t('sampleTitle')}
          </p>
          <p
            className="text-xs mt-1"
            style={{ color: secondaryColor }}
          >
            {t('sampleChannel')}
          </p>
          <p
            className="text-xs"
            style={{ color: secondaryColor }}
          >
            {t('sampleStats')}
          </p>
        </div>
      </div>
      {/* Score badge */}
      <div className="mt-3 flex items-center justify-between">
        <span
          className="text-xs"
          style={{ color: secondaryColor }}
        >
          {t(theme === 'dark' ? 'darkTheme' : 'lightTheme')}
        </span>
        <span className={`text-sm font-medium ${
          score >= 80 ? 'text-green-500' : score >= 50 ? 'text-yellow-500' : 'text-red-500'
        }`}>
          {score}/100
        </span>
      </div>
    </div>
  );
}

// Recommendation Item Component
function RecommendationItem({ recommendation }: { recommendation: string }) {
  const t = useTranslations('tools.thumbnailPreviewer.colorPalette.recommendations');

  const isPositive = recommendation === 'goodColorBalance';

  return (
    <div className={`flex items-start gap-3 p-3 rounded-lg ${
      isPositive ? 'bg-green-500/10 border border-green-500/20' : 'bg-yellow-500/10 border border-yellow-500/20'
    }`}>
      {isPositive ? (
        <svg className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
      ) : (
        <svg className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
      )}
      <p className={`text-sm ${isPositive ? 'text-green-400' : 'text-yellow-400'}`}>
        {t(recommendation)}
      </p>
    </div>
  );
}

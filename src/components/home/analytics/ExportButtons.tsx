'use client';

import { useTranslations, useLocale } from 'next-intl';
import ExportMenu, { type ExportOption } from '@/components/shared/ExportMenu';
import {
  exportChannelVideosCSV,
  exportChannelMonthlyCSV,
  exportChannelYearlyCSV,
} from '@/lib/export-csv';
import { exportChannelAnalyzerTxt } from '@/lib/export-txt';
import { exportChannelAnalyzerPdf } from '@/lib/export-pdf';
import { exportChannelAnalyzerXlsx } from '@/lib/export-xlsx';
import { captureChart } from '@/lib/export-pdf/core/chart-capture';
import type { AnalyticsData } from '@/lib/youtube';
import { usePremium } from '@/contexts/PremiumContext';

interface ExportButtonsProps {
  data: AnalyticsData;
  chartRefs?: {
    monthlyChart?: React.RefObject<HTMLDivElement | null>;
    yearlyChart?: React.RefObject<HTMLDivElement | null>;
  };
}

export default function ExportButtons({ data, chartRefs }: ExportButtonsProps) {
  const t = useTranslations('premium.export');
  const locale = useLocale() as 'es' | 'en';
  const { tier } = usePremium();

  // Get premium tier for PDF features
  const pdfTier = tier === 'vip' ? 'vip' : 'pro';

  const exportOptions: ExportOption[] = [
    // CSV Options
    {
      id: 'csv-videos',
      label: `${t('videos')} (${data.videos.length})`,
      format: 'csv',
      action: () => exportChannelVideosCSV(data),
    },
    {
      id: 'csv-monthly',
      label: t('monthlyStats'),
      format: 'csv',
      action: () => exportChannelMonthlyCSV(data),
    },
    {
      id: 'csv-yearly',
      label: t('yearlyStats'),
      format: 'csv',
      action: () => exportChannelYearlyCSV(data),
    },
    // TXT Report
    {
      id: 'txt-report',
      label: t('fullReport'),
      format: 'txt',
      action: () => exportChannelAnalyzerTxt(data),
    },
    // PDF Reports
    {
      id: 'pdf-report',
      label: t('fullReport'),
      format: 'pdf',
      action: async () => {
        await exportChannelAnalyzerPdf(data, {
          tier: pdfTier,
          locale,
          chartElements: {
            monthlyChart: chartRefs?.monthlyChart?.current ?? undefined,
            yearlyChart: chartRefs?.yearlyChart?.current ?? undefined,
          },
        });
      },
    },
    // XLSX Report
    {
      id: 'xlsx-full',
      label: t('fullReport'),
      format: 'xlsx',
      action: async () => {
        // Capture charts if available
        let chartImages: { monthlyChart?: string; yearlyChart?: string } | undefined;

        if (chartRefs?.monthlyChart?.current || chartRefs?.yearlyChart?.current) {
          chartImages = {};
          try {
            if (chartRefs?.monthlyChart?.current) {
              chartImages.monthlyChart = await captureChart(chartRefs.monthlyChart.current);
            }
            if (chartRefs?.yearlyChart?.current) {
              chartImages.yearlyChart = await captureChart(chartRefs.yearlyChart.current);
            }
          } catch (error) {
            console.warn('Failed to capture charts for XLSX:', error);
          }
        }

        await exportChannelAnalyzerXlsx(data, locale, chartImages);
      },
    },
  ];

  return <ExportMenu options={exportOptions} />;
}

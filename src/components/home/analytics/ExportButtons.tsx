'use client';

import { useTranslations } from 'next-intl';
import ExportMenu, { type ExportOption } from '@/components/shared/ExportMenu';
import {
  exportChannelVideosCSV,
  exportChannelMonthlyCSV,
  exportChannelYearlyCSV,
} from '@/lib/export-csv';
import { exportChannelAnalyzerTxt } from '@/lib/export-txt';
import { exportToPDF } from '@/lib/export';
import type { AnalyticsData } from '@/lib/youtube';

interface ExportButtonsProps {
  data: AnalyticsData;
}

export default function ExportButtons({ data }: ExportButtonsProps) {
  const t = useTranslations('premium.export');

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
    // PDF Report
    {
      id: 'pdf-report',
      label: t('fullReport'),
      format: 'pdf',
      action: () => exportToPDF(data),
    },
  ];

  return <ExportMenu options={exportOptions} />;
}

'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { usePremium } from '@/hooks/usePremium';
import { exportToCSV, exportToPDF } from '@/lib/export';
import type { AnalyticsData } from '@/lib/youtube';

interface ExportButtonsProps {
  data: AnalyticsData;
}

export default function ExportButtons({ data }: ExportButtonsProps) {
  const t = useTranslations('premium.export');
  const { canUseFeature, tier: _tier, isPremium: _isPremium } = usePremium();
  const [exporting, setExporting] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const canExportCsv = canUseFeature('canExportCsv');
  const canExportPdf = canUseFeature('canExportPdf');

  // Don't render if user has no export permissions
  if (!canExportCsv && !canExportPdf) {
    return null;
  }

  const handleCSV = (type: 'videos' | 'monthly' | 'yearly') => {
    exportToCSV(data, type);
    setShowDropdown(false);
  };

  const handlePDF = async () => {
    setExporting(true);
    try {
      await exportToPDF(data);
    } catch (error) {
      console.error('PDF export error:', error);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* CSV Export Dropdown */}
      {canExportCsv && (
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-xl text-zinc-300 text-sm font-medium transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            {t('csv')}
            <svg
              className={`w-4 h-4 transition-transform ${showDropdown ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-2 w-48 bg-zinc-800 border border-zinc-700 rounded-xl shadow-lg overflow-hidden z-10">
              <button
                onClick={() => handleCSV('videos')}
                className="w-full px-4 py-2 text-left text-sm text-zinc-300 hover:bg-zinc-700 transition-colors"
              >
                Videos ({data.videos.length})
              </button>
              <button
                onClick={() => handleCSV('monthly')}
                className="w-full px-4 py-2 text-left text-sm text-zinc-300 hover:bg-zinc-700 transition-colors"
              >
                Monthly Stats
              </button>
              <button
                onClick={() => handleCSV('yearly')}
                className="w-full px-4 py-2 text-left text-sm text-zinc-300 hover:bg-zinc-700 transition-colors"
              >
                Yearly Stats
              </button>
            </div>
          )}
        </div>
      )}

      {/* PDF Export Button */}
      {canExportPdf && (
        <button
          onClick={handlePDF}
          disabled={exporting}
          className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white text-sm font-medium rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {exporting ? (
            <>
              <svg
                className="w-4 h-4 animate-spin"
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
              {t('downloading')}
            </>
          ) : (
            <>
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                />
              </svg>
              {t('pdf')}
            </>
          )}
        </button>
      )}

      {/* Close dropdown when clicking outside */}
      {showDropdown && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setShowDropdown(false)}
        />
      )}
    </div>
  );
}

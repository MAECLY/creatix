'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { usePremium } from '@/contexts/PremiumContext';

export interface ExportOption {
  id: string;
  label: string;
  format: 'csv' | 'txt' | 'pdf' | 'xlsx';
  action: () => void | Promise<void>;
  /** Optional tier requirement for VIP-only PDF features */
  tier?: 'pro' | 'vip';
}

interface ExportMenuProps {
  options: ExportOption[];
  disabled?: boolean;
}

export default function ExportMenu({ options, disabled = false }: ExportMenuProps) {
  const t = useTranslations('premium.export');
  const { canUseFeature, loading } = usePremium();
  const [exporting, setExporting] = useState<string | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);

  const canExportCsv = canUseFeature('canExportCsv');
  const canExportTxt = canUseFeature('canExportTxt');
  const canExportPdf = canUseFeature('canExportPdf');
  const canExportXlsx = canUseFeature('canExportXlsx');

  // Filter options based on user's permissions
  const availableOptions = options.filter((opt) => {
    if (opt.format === 'csv') return canExportCsv;
    if (opt.format === 'txt') return canExportTxt;
    if (opt.format === 'pdf') return canExportPdf;
    if (opt.format === 'xlsx') return canExportXlsx;
    return false;
  });

  // Don't render if still loading premium status
  if (loading) {
    return null;
  }

  // Don't render if user has no export permissions or no available options
  if (availableOptions.length === 0) {
    return null;
  }

  const handleExport = async (option: ExportOption) => {
    setExporting(option.id);
    try {
      await option.action();
    } catch (error) {
      console.error(`Export error (${option.format}):`, error);
    } finally {
      setExporting(null);
      setShowDropdown(false);
    }
  };

  // Group options by format
  const csvOptions = availableOptions.filter((o) => o.format === 'csv');
  const txtOptions = availableOptions.filter((o) => o.format === 'txt');
  const pdfOptions = availableOptions.filter((o) => o.format === 'pdf');
  const xlsxOptions = availableOptions.filter((o) => o.format === 'xlsx');

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Combined Export Dropdown */}
      <div className="relative">
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          disabled={disabled || exporting !== null}
          className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-xl text-zinc-300 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {exporting ? (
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
          ) : (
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
          )}
          {exporting ? t('downloading') : t('export')}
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
          <div className="absolute right-0 mt-2 w-56 bg-zinc-800 border border-zinc-700 rounded-xl shadow-lg overflow-hidden z-50">
            {/* CSV Section */}
            {csvOptions.length > 0 && (
              <>
                <div className="px-4 py-2 bg-zinc-900/50 text-xs font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span>
                  CSV
                </div>
                {csvOptions.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => handleExport(option)}
                    disabled={exporting === option.id}
                    className="w-full px-4 py-2 text-left text-sm text-zinc-300 hover:bg-zinc-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    {exporting === option.id ? (
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    )}
                    {option.label}
                  </button>
                ))}
              </>
            )}

            {/* TXT Section */}
            {txtOptions.length > 0 && (
              <>
                <div className="px-4 py-2 bg-zinc-900/50 text-xs font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                  TXT {t('report')}
                </div>
                {txtOptions.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => handleExport(option)}
                    disabled={exporting === option.id}
                    className="w-full px-4 py-2 text-left text-sm text-zinc-300 hover:bg-zinc-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    {exporting === option.id ? (
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    )}
                    {option.label}
                  </button>
                ))}
              </>
            )}

            {/* PDF Section */}
            {pdfOptions.length > 0 && (
              <>
                <div className="px-4 py-2 bg-zinc-900/50 text-xs font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500"></span>
                  PDF
                </div>
                {pdfOptions.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => handleExport(option)}
                    disabled={exporting === option.id}
                    className="w-full px-4 py-2 text-left text-sm text-zinc-300 hover:bg-zinc-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    {exporting === option.id ? (
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                    )}
                    {option.label}
                  </button>
                ))}
              </>
            )}

            {/* XLSX Section */}
            {xlsxOptions.length > 0 && (
              <>
                <div className="px-4 py-2 bg-zinc-900/50 text-xs font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                  XLSX
                </div>
                {xlsxOptions.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => handleExport(option)}
                    disabled={exporting === option.id}
                    className="w-full px-4 py-2 text-left text-sm text-zinc-300 hover:bg-zinc-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    {exporting === option.id ? (
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    )}
                    {option.label}
                  </button>
                ))}
              </>
            )}
          </div>
        )}
      </div>

      {/* Close dropdown when clicking outside */}
      {showDropdown && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowDropdown(false)}
        />
      )}
    </div>
  );
}

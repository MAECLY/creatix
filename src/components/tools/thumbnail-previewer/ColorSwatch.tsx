'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import type { ExtractedColor } from '@/lib/colorAnalysis';

interface ColorSwatchProps {
  color: ExtractedColor;
  showContrast?: boolean;
}

export default function ColorSwatch({ color, showContrast = true }: ColorSwatchProps) {
  const t = useTranslations('tools.thumbnailPreviewer.colorPalette');
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(color.hex);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  }, [color.hex]);

  return (
    <button
      onClick={handleCopy}
      className="group relative bg-zinc-800 border border-zinc-700 rounded-lg p-3 hover:border-cyan-500 transition-all duration-200 text-left w-full"
    >
      {/* Color Preview */}
      <div
        className="w-full h-16 rounded-md mb-3 border border-zinc-600"
        style={{ backgroundColor: color.hex }}
      />

      {/* Color Info */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="font-mono text-sm text-zinc-200 uppercase">
            {color.hex}
          </span>
          <span className="text-xs text-zinc-500">
            {color.percentage}%
          </span>
        </div>

        {showContrast && (
          <div className="flex items-center gap-2 text-xs">
            {/* Dark theme indicator */}
            <div className="flex items-center gap-1">
              <div
                className="w-3 h-3 rounded-full border border-zinc-600"
                style={{ backgroundColor: '#0f0f0f' }}
              />
              {color.passesOnDark ? (
                <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-3 h-3 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              )}
            </div>

            {/* Light theme indicator */}
            <div className="flex items-center gap-1">
              <div
                className="w-3 h-3 rounded-full border border-zinc-600"
                style={{ backgroundColor: '#ffffff' }}
              />
              {color.passesOnLight ? (
                <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-3 h-3 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Copy tooltip */}
      <div className={`absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-zinc-900 text-xs text-zinc-200 rounded transition-all duration-200 whitespace-nowrap ${
        copied ? 'opacity-100 visible' : 'opacity-0 invisible group-hover:opacity-100 group-hover:visible'
      }`}>
        {copied ? t('copied') : t('clickToCopy')}
      </div>
    </button>
  );
}

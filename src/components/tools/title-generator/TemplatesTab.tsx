'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { TitleTemplate } from '@/types/titleGenerator';

interface TemplatesTabProps {
  templates: TitleTemplate[];
}

export function TemplatesTab({ templates }: TemplatesTabProps) {
  const t = useTranslations('tools.titleGenerator');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toLocaleString();
  };

  const handleCopy = async (template: string, id: string) => {
    try {
      await navigator.clipboard.writeText(template);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  if (templates.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 mx-auto mb-4 bg-zinc-800 rounded-full flex items-center justify-center">
          <svg className="w-8 h-8 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-white mb-2">{t('templates.noTemplates')}</h3>
        <p className="text-zinc-400 max-w-md mx-auto">{t('templates.noTemplatesDescription')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-zinc-400">{t('templates.description')}</p>

      <div className="grid gap-4">
        {templates.map((template) => (
          <div
            key={template.id}
            className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 overflow-hidden"
          >
            <div className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="text-lg font-mono text-white mb-2">
                    {template.template}
                  </p>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="text-zinc-400">
                      {template.count} {t('templates.videos')}
                    </span>
                    <span className="text-zinc-600">•</span>
                    <span className="text-zinc-400">
                      {formatNumber(template.avgViews)} {t('templates.avgViews')}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium ${
                        template.confidence === 'high'
                          ? 'bg-green-500/20 text-green-400'
                          : template.confidence === 'medium'
                          ? 'bg-yellow-500/20 text-yellow-400'
                          : 'bg-zinc-500/20 text-zinc-400'
                      }`}
                    >
                      {t(`templates.confidence.${template.confidence}`)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleCopy(template.template, template.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-700 hover:bg-zinc-600 rounded-lg text-sm text-zinc-300 hover:text-white transition-colors"
                >
                  {copiedId === template.id ? (
                    <>
                      <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {t('templates.copied')}
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      {t('templates.copy')}
                    </>
                  )}
                </button>
              </div>

              {/* Placeholders */}
              {template.placeholders.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {template.placeholders.map((placeholder) => (
                    <span
                      key={placeholder}
                      className="px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/30 rounded text-xs text-cyan-400"
                    >
                      [{placeholder}]
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Examples */}
            {template.examples.length > 0 && (
              <div className="border-t border-zinc-700/50">
                <button
                  onClick={() =>
                    setExpandedId(expandedId === template.id ? null : template.id)
                  }
                  className="w-full px-4 py-2 flex items-center justify-between text-sm text-zinc-400 hover:text-white hover:bg-zinc-700/30 transition-colors"
                >
                  <span>{t('templates.examples')}</span>
                  <svg
                    className={`w-4 h-4 transition-transform ${
                      expandedId === template.id ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {expandedId === template.id && (
                  <div className="px-4 pb-3 space-y-1">
                    {template.examples.map((example, i) => (
                      <p key={i} className="text-sm text-zinc-300 pl-4 border-l-2 border-zinc-700">
                        {example}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

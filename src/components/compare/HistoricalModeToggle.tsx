'use client';

import { useTranslations } from 'next-intl';
import { Calendar, BarChart3 } from 'lucide-react';

interface HistoricalModeToggleProps {
  isHistoricalMode: boolean;
  onToggle: (enabled: boolean) => void;
  disabled?: boolean;
}

export default function HistoricalModeToggle({
  isHistoricalMode,
  onToggle,
  disabled = false,
}: HistoricalModeToggleProps) {
  const t = useTranslations('premium.compare');

  return (
    <div className="flex items-center gap-2 bg-zinc-800/50 rounded-xl p-1 border border-zinc-700">
      <button
        onClick={() => onToggle(false)}
        disabled={disabled}
        className={`
          flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all
          ${!isHistoricalMode
            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
            : 'text-zinc-400 hover:text-zinc-300'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <BarChart3 className="w-4 h-4" />
        {t('historicalMode.current')}
      </button>
      <button
        onClick={() => onToggle(true)}
        disabled={disabled}
        className={`
          flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all
          ${isHistoricalMode
            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
            : 'text-zinc-400 hover:text-zinc-300'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <Calendar className="w-4 h-4" />
        {t('historicalMode.historical')}
      </button>
    </div>
  );
}

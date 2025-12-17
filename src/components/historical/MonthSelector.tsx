'use client';

import { useTranslations } from 'next-intl';
import { format, parse } from 'date-fns';
import { es, enUS } from 'date-fns/locale';
import { useLocale } from 'next-intl';
import { Check } from 'lucide-react';

interface MonthSelectorProps {
  availableMonths: string[];
  selectedMonths: string[];
  onToggle: (monthKey: string) => void;
  maxMonths: number;
}

export default function MonthSelector({
  availableMonths,
  selectedMonths,
  onToggle,
  maxMonths,
}: MonthSelectorProps) {
  const t = useTranslations('historical');
  const locale = useLocale();
  const dateLocale = locale === 'es' ? es : enUS;

  const formatMonth = (monthKey: string) => {
    const date = parse(monthKey, 'yyyy-MM', new Date());
    return format(date, 'MMMM yyyy', { locale: dateLocale });
  };

  const isDisabled = (monthKey: string) => {
    return selectedMonths.length >= maxMonths && !selectedMonths.includes(monthKey);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <label className="text-sm font-medium text-zinc-400">
          {t('selectMonths')}
        </label>
        <span className="text-xs text-zinc-500">
          {selectedMonths.length}/{maxMonths} {t('selected')}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
        {availableMonths.map((monthKey) => {
          const isSelected = selectedMonths.includes(monthKey);
          const disabled = isDisabled(monthKey);

          return (
            <button
              key={monthKey}
              onClick={() => !disabled && onToggle(monthKey)}
              disabled={disabled}
              className={`
                relative flex items-center justify-center p-3 rounded-xl border transition-all
                ${
                  isSelected
                    ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                    : disabled
                    ? 'bg-zinc-800/50 border-zinc-700 text-zinc-600 cursor-not-allowed'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:border-zinc-600 hover:bg-zinc-700/80'
                }
              `}
            >
              <span className="capitalize text-sm">{formatMonth(monthKey)}</span>
              {isSelected && (
                <Check className="absolute top-2 right-2 w-4 h-4 text-cyan-400" />
              )}
            </button>
          );
        })}
      </div>

      {selectedMonths.length < 2 && (
        <p className="mt-3 text-sm text-zinc-500">
          {t('selectAtLeast2')}
        </p>
      )}
    </div>
  );
}

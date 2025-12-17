'use client';

import { useState, useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { format, parse } from 'date-fns';
import { es, enUS } from 'date-fns/locale';
import { useLocale } from 'next-intl';
import { ChevronDown, Calendar, AlertCircle } from 'lucide-react';

interface MonthPickerProps {
  selectedMonth: string | null;
  availableMonths: string[];
  onSelect: (monthKey: string) => void;
  loading?: boolean;
  disabled?: boolean;
}

export default function MonthPicker({
  selectedMonth,
  availableMonths,
  onSelect,
  loading = false,
  disabled = false,
}: MonthPickerProps) {
  const t = useTranslations('premium.compare');
  const locale = useLocale();
  const dateLocale = locale === 'es' ? es : enUS;
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const formatMonth = (monthKey: string) => {
    const date = parse(monthKey, 'yyyy-MM', new Date());
    return format(date, 'MMMM yyyy', { locale: dateLocale });
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-zinc-800/50 rounded-xl border border-zinc-700 text-zinc-500">
        <Calendar className="w-4 h-4 animate-pulse" />
        <span>{t('historicalMode.loadingMonths')}</span>
      </div>
    );
  }

  if (availableMonths.length === 0) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 rounded-xl border border-amber-500/20 text-amber-400">
        <AlertCircle className="w-4 h-4" />
        <span className="text-sm">{t('historicalMode.noCommonMonths')}</span>
      </div>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          flex items-center justify-between gap-3 px-4 py-2 bg-zinc-800 rounded-xl border border-zinc-700
          min-w-[200px] transition-colors
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-zinc-700/80'}
        `}
      >
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-amber-400" />
          {selectedMonth ? (
            <span className="text-zinc-100 capitalize">{formatMonth(selectedMonth)}</span>
          ) : (
            <span className="text-zinc-500">{t('historicalMode.selectMonth')}</span>
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-zinc-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute z-20 w-full mt-2 bg-zinc-800 rounded-xl border border-zinc-700 shadow-xl overflow-hidden">
          <div className="max-h-48 overflow-y-auto">
            {availableMonths.map((monthKey) => (
              <button
                key={monthKey}
                onClick={() => {
                  onSelect(monthKey);
                  setIsOpen(false);
                }}
                className={`
                  w-full px-4 py-2 text-left hover:bg-zinc-700 transition-colors capitalize
                  ${selectedMonth === monthKey ? 'bg-zinc-700/50 text-amber-300' : 'text-zinc-300'}
                `}
              >
                {formatMonth(monthKey)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

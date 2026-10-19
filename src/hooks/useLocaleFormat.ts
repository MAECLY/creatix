'use client';

import { useMemo } from 'react';
import { useLocale } from 'next-intl';
import { dateFnsLocale, formatCompactNumber, formatFullNumber, formatTimeAgo } from '@/lib/i18n/format';

/** Formatters bound to the active next-intl locale. */
export function useLocaleFormat() {
  const locale = useLocale();
  return useMemo(
    () => ({
      locale,
      dateLocale: dateFnsLocale(locale),
      formatNumber: (value: number) => formatCompactNumber(value, locale),
      formatFullNumber: (value: number) => formatFullNumber(value, locale),
      formatTimeAgo: (date: Date, now?: Date) => formatTimeAgo(date, locale, now),
    }),
    [locale],
  );
}

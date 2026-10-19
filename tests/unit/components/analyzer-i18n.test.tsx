// @vitest-environment jsdom
import type { ReactNode } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, describe, expect, it, vi } from 'vitest';
import en from '@/messages/en.json';
import es from '@/messages/es.json';
import type { UploadScheduleAnalysis } from '@/lib/youtube';

vi.mock('@/i18n/routing', () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}));

import { YearDistributionPie, YearlyBarChart, ViewsTrendChart } from '@/components/home/analytics/Charts';
import { UploadScheduleCard } from '@/components/home/analytics/InsightCards';

afterEach(() => {
  cleanup();
});

const yearly = { '2025': { count: 3, totalViews: 300, avgViews: 100, totalDuration: 0, avgDuration: 0 } };

const schedule: UploadScheduleAnalysis = {
  bestDayOfWeek: 'Tuesday',
  bestHour: 15,
  avgViewsByDay: { Sunday: 1, Monday: 2, Tuesday: 9, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6 },
  avgViewsByHour: { 15: 9 },
  uploadsByDay: { Tuesday: 3 },
  uploadsByHour: { 15: 3 },
  consistency: 'high',
  recommendation: { key: 'bestUploadTime', params: { day: 'Tuesday', hour: 15 } },
};

function renderIn(locale: 'es' | 'en', ui: ReactNode) {
  return render(
    <NextIntlClientProvider locale={locale} messages={locale === 'es' ? es : en} timeZone="UTC">
      {ui}
    </NextIntlClientProvider>,
  );
}

describe('analyzer results are translated (P7 QA)', () => {
  it.each([
    ['es', 'Videos por año', 'Distribución por Año', 'Tendencia de vistas promedio'],
    ['en', 'Videos by year', 'Distribution by Year', 'Average views trend'],
  ] as const)('chart titles in %s', (locale, byYear, distribution, trend) => {
    renderIn(
      locale,
      <>
        <YearlyBarChart data={yearly} />
        <YearDistributionPie data={yearly} />
        <ViewsTrendChart data={{ '2025-01': { count: 1, totalViews: 1, avgViews: 1, totalDuration: 0, avgDuration: 0 } }} />
      </>,
    );
    expect(screen.getByRole('heading', { name: byYear })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: distribution })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: trend })).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/Distribucion por Ano|Videos por Ano/);
  });

  it('upload schedule shows the best day and consistency in Spanish', () => {
    renderIn('es', <UploadScheduleCard data={schedule} />);
    expect(screen.getByText('Martes')).toBeInTheDocument();
    expect(screen.getByText('Alta')).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/Tuesday|\bHigh\b/);
  });

  it('the top performer rating is translated in Spanish', () => {
    expect(es.insights.benchmark_top_performer).not.toBe(en.insights.benchmark_top_performer);
  });
});

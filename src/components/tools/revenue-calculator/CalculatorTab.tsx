'use client';

import { useTranslations } from 'next-intl';
import { RevenueSlider } from './RevenueSlider';
import { RevenueBreakdownCard } from './RevenueBreakdownCard';
import { CountrySelect } from './CountrySelect';
import type { RevenueCalculatorInput, RevenueEstimate } from '@/types/revenue';
import { COUNTRIES, NICHE_MULTIPLIERS } from '@/lib/revenue';

interface CalculatorTabProps {
  input: RevenueCalculatorInput;
  result: RevenueEstimate | null;
  onInputChange: (updates: Partial<RevenueCalculatorInput>) => void;
  onCalculate: () => void;
}

export function CalculatorTab({
  input,
  result,
  onInputChange,
  onCalculate,
}: CalculatorTabProps) {
  const t = useTranslations('tools.revenueCalculator');

  const formatViews = (views: number) => {
    if (views >= 1000000) {
      return `${(views / 1000000).toFixed(1)}M`;
    }
    if (views >= 1000) {
      return `${(views / 1000).toFixed(0)}K`;
    }
    return views.toString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleFormatMixChange = (
    format: 'shorts' | 'regular' | 'long',
    value: number
  ) => {
    const current = { ...input.formatMix };
    const oldValue = current[format];
    const diff = value - oldValue;

    // Adjust other values proportionally
    const others = Object.keys(current).filter((k) => k !== format) as Array<
      'shorts' | 'regular' | 'long'
    >;
    const othersTotal = others.reduce((sum, k) => sum + current[k], 0);

    if (othersTotal > 0) {
      others.forEach((k) => {
        const ratio = current[k] / othersTotal;
        current[k] = Math.max(0, Math.round(current[k] - diff * ratio));
      });
    }

    current[format] = value;

    // Ensure total is 100
    const total = current.shorts + current.regular + current.long;
    if (total !== 100) {
      const adjustment = 100 - total;
      // Add adjustment to the largest other value
      const largest = others.sort((a, b) => current[b] - current[a])[0];
      current[largest] = Math.max(0, current[largest] + adjustment);
    }

    onInputChange({ formatMix: current });
  };

  return (
    <div className="grid md:grid-cols-2 gap-8">
      {/* Input Section */}
      <div className="space-y-6">
        <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-5">
          <h3 className="text-lg font-semibold text-white mb-4">
            {t('calculator.inputs')}
          </h3>

          <div className="space-y-6">
            {/* Monthly Views */}
            <RevenueSlider
              label={t('calculator.monthlyViews')}
              value={input.monthlyViews}
              onChange={(value) => onInputChange({ monthlyViews: value })}
              min={1000}
              max={10000000}
              step={1000}
              formatValue={formatViews}
            />

            {/* Country */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                {t('calculator.country')}
              </label>
              <CountrySelect
                value={input.countryCode}
                onChange={(code) => onInputChange({ countryCode: code })}
                countries={COUNTRIES}
              />
            </div>

            {/* Niche */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                {t('calculator.niche')}
              </label>
              <select
                value={input.niche}
                onChange={(e) =>
                  onInputChange({
                    niche: e.target.value as RevenueCalculatorInput['niche'],
                  })
                }
                className="w-full px-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-cyan-500"
              >
                {NICHE_MULTIPLIERS.map((niche) => (
                  <option key={niche.id} value={niche.id}>
                    {t(`niches.${niche.labelKey}`)} ({niche.multiplier}x)
                  </option>
                ))}
              </select>
            </div>

            {/* Format Mix */}
            <div className="space-y-4">
              <label className="block text-sm font-medium text-zinc-300">
                {t('calculator.formatMix')}
              </label>

              <RevenueSlider
                label={t('formats.shorts')}
                value={input.formatMix.shorts}
                onChange={(v) => handleFormatMixChange('shorts', v)}
                min={0}
                max={100}
                step={5}
                suffix="%"
                description={t('calculator.shortsDesc')}
              />

              <RevenueSlider
                label={t('formats.regular')}
                value={input.formatMix.regular}
                onChange={(v) => handleFormatMixChange('regular', v)}
                min={0}
                max={100}
                step={5}
                suffix="%"
                description={t('calculator.regularDesc')}
              />

              <RevenueSlider
                label={t('formats.long')}
                value={input.formatMix.long}
                onChange={(v) => handleFormatMixChange('long', v)}
                min={0}
                max={100}
                step={5}
                suffix="%"
                description={t('calculator.longDesc')}
              />
            </div>

            {/* Seasonality Toggle */}
            <div className="flex items-center justify-between p-3 bg-zinc-900/50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-zinc-300">
                  {t('calculator.seasonality')}
                </p>
                <p className="text-xs text-zinc-500">
                  {t('calculator.seasonalityDesc')}
                </p>
              </div>
              <button
                onClick={() =>
                  onInputChange({ includeSeasonality: !input.includeSeasonality })
                }
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  input.includeSeasonality ? 'bg-cyan-500' : 'bg-zinc-600'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    input.includeSeasonality ? 'translate-x-6' : ''
                  }`}
                />
              </button>
            </div>

            {/* Calculate Button */}
            <button
              onClick={onCalculate}
              className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-medium rounded-lg transition-all"
            >
              {t('calculator.calculate')}
            </button>
          </div>
        </div>
      </div>

      {/* Results Section */}
      <div className="space-y-6">
        {result ? (
          <>
            {/* Revenue Estimate */}
            <div className="bg-gradient-to-br from-cyan-900/30 to-blue-900/30 rounded-xl border border-cyan-500/30 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">
                {t('calculator.estimatedRevenue')}
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-zinc-900/50 rounded-lg">
                  <p className="text-xs text-zinc-500 mb-1">
                    {t('calculator.monthly')}
                  </p>
                  <p className="text-3xl font-bold text-white">
                    {formatCurrency(result.monthlyRevenue.mid)}
                  </p>
                  <p className="text-xs text-zinc-400 mt-1">
                    {formatCurrency(result.monthlyRevenue.low)} -{' '}
                    {formatCurrency(result.monthlyRevenue.high)}
                  </p>
                </div>

                <div className="text-center p-4 bg-zinc-900/50 rounded-lg">
                  <p className="text-xs text-zinc-500 mb-1">
                    {t('calculator.yearly')}
                  </p>
                  <p className="text-3xl font-bold text-cyan-400">
                    {formatCurrency(result.yearlyRevenue.mid)}
                  </p>
                  <p className="text-xs text-zinc-400 mt-1">
                    {formatCurrency(result.yearlyRevenue.low)} -{' '}
                    {formatCurrency(result.yearlyRevenue.high)}
                  </p>
                </div>
              </div>
            </div>

            {/* Breakdown */}
            <RevenueBreakdownCard estimate={result} />
          </>
        ) : (
          <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-zinc-700 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-zinc-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              {t('calculator.noResult')}
            </h3>
            <p className="text-zinc-400 text-sm">
              {t('calculator.noResultDesc')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

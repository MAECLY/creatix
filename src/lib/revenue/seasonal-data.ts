import type { SeasonalMultiplier, Quarter, WhatIfScenario } from '@/types/revenue';

// Seasonal multipliers based on advertising spend patterns
// Q4 is highest due to holiday shopping, Q1 lowest post-holiday
export const SEASONAL_MULTIPLIERS: SeasonalMultiplier[] = [
  {
    quarter: 'Q1',
    months: ['January', 'February', 'March'],
    multiplier: 0.80,
  },
  {
    quarter: 'Q2',
    months: ['April', 'May', 'June'],
    multiplier: 0.93,
  },
  {
    quarter: 'Q3',
    months: ['July', 'August', 'September'],
    multiplier: 0.95,
  },
  {
    quarter: 'Q4',
    months: ['October', 'November', 'December'],
    multiplier: 1.27,
  },
];

// Get current quarter
export function getCurrentQuarter(): Quarter {
  const month = new Date().getMonth();
  if (month <= 2) return 'Q1';
  if (month <= 5) return 'Q2';
  if (month <= 8) return 'Q3';
  return 'Q4';
}

// Get seasonal multiplier for current date or specific quarter
export function getSeasonalMultiplier(quarter?: Quarter): number {
  const q = quarter ?? getCurrentQuarter();
  return SEASONAL_MULTIPLIERS.find((s) => s.quarter === q)?.multiplier ?? 1.0;
}

// Get average yearly multiplier (accounting for seasonality)
export function getYearlyAverageMultiplier(): number {
  const sum = SEASONAL_MULTIPLIERS.reduce((acc, s) => acc + s.multiplier, 0);
  return sum / 4;
}

// What-if scenarios for the calculator
export const WHAT_IF_SCENARIOS: WhatIfScenario[] = [
  {
    id: 'viral',
    labelKey: 'viralVideo',
    multiplier: 5.0,
    description: 'viralDesc',
  },
  {
    id: 'consistent',
    labelKey: 'consistentGrowth',
    multiplier: 1.5,
    description: 'consistentDesc',
  },
  {
    id: 'premium',
    labelKey: 'premiumContent',
    multiplier: 2.0,
    description: 'premiumDesc',
  },
  {
    id: 'shorts_focus',
    labelKey: 'shortsFocus',
    multiplier: 0.3,
    description: 'shortsDesc',
  },
];

// Monthly multipliers for more precise projections
export const MONTHLY_MULTIPLIERS: Record<number, number> = {
  0: 0.75,  // January - Post holiday slump
  1: 0.80,  // February
  2: 0.85,  // March - End of Q1
  3: 0.90,  // April
  4: 0.93,  // May
  5: 0.95,  // June - End of Q2
  6: 0.90,  // July - Summer slump
  7: 0.95,  // August - Back to school
  8: 1.00,  // September - Q4 prep
  9: 1.10,  // October - Q4 starts
  10: 1.30, // November - Black Friday
  11: 1.40, // December - Holiday peak
};

export function getMonthlyMultiplier(month?: number): number {
  const m = month ?? new Date().getMonth();
  return MONTHLY_MULTIPLIERS[m] ?? 1.0;
}

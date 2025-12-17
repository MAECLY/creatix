'use client';

import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { MonthlySnapshot, NumericSnapshotField } from '@/types/historical';

interface TrendIndicatorProps {
  label: string;
  snapshots: MonthlySnapshot[];
  /** Only numeric fields are allowed for trend calculations */
  field: NumericSnapshotField;
  suffix?: string;
}

export default function TrendIndicator({
  label,
  snapshots,
  field,
  suffix = '',
}: TrendIndicatorProps) {
  // Sort by month (oldest first)
  const sorted = [...snapshots].sort((a, b) =>
    a.month_key.localeCompare(b.month_key)
  );

  if (sorted.length < 2) {
    return (
      <div className="bg-zinc-800 rounded-xl p-4">
        <p className="text-xs text-zinc-500 mb-1">{label}</p>
        <div className="flex items-center gap-2">
          <Minus className="w-5 h-5 text-zinc-500" />
          <span className="text-zinc-400">N/A</span>
        </div>
      </div>
    );
  }

  const first = Number(sorted[0][field]) || 0;
  const last = Number(sorted[sorted.length - 1][field]) || 0;

  const change = first !== 0 ? ((last - first) / first) * 100 : 0;
  const isPositive = change > 0;
  const isNeutral = change === 0;

  const formatValue = (value: number) => {
    if (value >= 1_000_000) {
      return `${(value / 1_000_000).toFixed(1)}M`;
    }
    if (value >= 1_000) {
      return `${(value / 1_000).toFixed(1)}K`;
    }
    return value.toFixed(field === 'engagement_rate' ? 2 : 0);
  };

  return (
    <div className="bg-zinc-800 rounded-xl p-4">
      <p className="text-xs text-zinc-500 mb-1">{label}</p>
      <div className="flex items-center gap-2">
        {isNeutral ? (
          <Minus className="w-5 h-5 text-zinc-500" />
        ) : isPositive ? (
          <TrendingUp className="w-5 h-5 text-green-400" />
        ) : (
          <TrendingDown className="w-5 h-5 text-red-400" />
        )}
        <span
          className={`text-lg font-semibold ${
            isNeutral
              ? 'text-zinc-400'
              : isPositive
              ? 'text-green-400'
              : 'text-red-400'
          }`}
        >
          {isPositive ? '+' : ''}
          {change.toFixed(1)}%
        </span>
      </div>
      <p className="text-xs text-zinc-500 mt-1">
        {formatValue(first)}
        {suffix} → {formatValue(last)}
        {suffix}
      </p>
    </div>
  );
}

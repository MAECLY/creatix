'use client';

import { useTranslations } from 'next-intl';

interface SEOScoreGaugeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
}

export function SEOScoreGauge({ score, size = 'md' }: SEOScoreGaugeProps) {
  const t = useTranslations('tools.descriptionAnalyzer');

  // Determine color based on score
  const getColor = () => {
    if (score >= 70) return { stroke: '#22c55e', text: 'text-green-500', bg: 'bg-green-500/10' };
    if (score >= 50) return { stroke: '#eab308', text: 'text-yellow-500', bg: 'bg-yellow-500/10' };
    if (score >= 30) return { stroke: '#f97316', text: 'text-orange-500', bg: 'bg-orange-500/10' };
    return { stroke: '#ef4444', text: 'text-red-500', bg: 'bg-red-500/10' };
  };

  const getLabel = () => {
    if (score >= 80) return t('scoreExcellent');
    if (score >= 60) return t('scoreGood');
    if (score >= 40) return t('scoreNeedsWork');
    return t('scorePoor');
  };

  const color = getColor();
  const dimensions = {
    sm: { size: 80, stroke: 6, fontSize: 'text-xl' },
    md: { size: 120, stroke: 8, fontSize: 'text-3xl' },
    lg: { size: 160, stroke: 10, fontSize: 'text-4xl' },
  };

  const d = dimensions[size];
  const radius = (d.size - d.stroke) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className={`relative ${color.bg} rounded-full p-2`}>
        <svg width={d.size} height={d.size} className="-rotate-90">
          {/* Background circle */}
          <circle
            cx={d.size / 2}
            cy={d.size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={d.stroke}
            className="text-zinc-700"
          />
          {/* Progress circle */}
          <circle
            cx={d.size / 2}
            cy={d.size / 2}
            r={radius}
            fill="none"
            stroke={color.stroke}
            strokeWidth={d.stroke}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-500 ease-out"
          />
        </svg>
        {/* Score text */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`${d.fontSize} font-bold ${color.text}`}>{score}</span>
        </div>
      </div>
      <span className={`mt-2 text-sm font-medium ${color.text}`}>{getLabel()}</span>
    </div>
  );
}

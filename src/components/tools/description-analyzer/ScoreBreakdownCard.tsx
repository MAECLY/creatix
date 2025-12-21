'use client';

import { useTranslations } from 'next-intl';
import type { ScoreComponent } from '@/types/descriptionAnalyzer';

interface ScoreBreakdownCardProps {
  component: ScoreComponent;
  icon: React.ReactNode;
}

export function ScoreBreakdownCard({ component, icon }: ScoreBreakdownCardProps) {
  const t = useTranslations('tools.descriptionAnalyzer');
  const percentage = (component.score / component.maxScore) * 100;

  const getColor = () => {
    if (percentage >= 70) return { bar: 'bg-green-500', text: 'text-green-400' };
    if (percentage >= 50) return { bar: 'bg-yellow-500', text: 'text-yellow-400' };
    if (percentage >= 30) return { bar: 'bg-orange-500', text: 'text-orange-400' };
    return { bar: 'bg-red-500', text: 'text-red-400' };
  };

  const color = getColor();

  // Get translated label and feedback
  const label = t(`breakdown.${component.label.key}`);
  const feedback = t(component.feedback.key);

  return (
    <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700/50">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-zinc-400">{icon}</span>
          <span className="text-sm font-medium text-white">{label}</span>
        </div>
        <span className={`text-sm font-bold ${color.text}`}>
          {component.score}/{component.maxScore}
        </span>
      </div>
      <div className="h-2 bg-zinc-700 rounded-full overflow-hidden mb-2">
        <div
          className={`h-full ${color.bar} transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p className="text-xs text-zinc-500">{feedback}</p>
    </div>
  );
}

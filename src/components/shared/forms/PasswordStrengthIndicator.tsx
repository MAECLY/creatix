'use client';

import { useTranslations } from 'next-intl';
import { usePasswordStrength } from '@/hooks/usePasswordStrength';
export type { PasswordStrength } from '@/hooks/usePasswordStrength';
export { calculatePasswordStrength } from '@/hooks/usePasswordStrength';

interface PasswordStrengthIndicatorProps {
  password: string;
  showRequirements?: boolean;
}

export default function PasswordStrengthIndicator({
  password,
  showRequirements = true
}: PasswordStrengthIndicatorProps) {
  const t = useTranslations('profile.password');
  const strength = usePasswordStrength(password);

  if (!password) return null;

  const widthPercentage = ((strength.score + 1) / 6) * 100;

  return (
    <div className="space-y-2">
      {/* Strength bar */}
      <div className="space-y-1">
        <div className="h-1.5 bg-zinc-700 rounded-full overflow-hidden">
          <div
            className={`h-full ${strength.color} transition-all duration-300`}
            style={{ width: `${widthPercentage}%` }}
          />
        </div>
        <div className="flex justify-between items-center">
          <span className={`text-xs ${
            strength.score <= 1 ? 'text-red-400' :
            strength.score === 2 ? 'text-yellow-400' :
            'text-green-400'
          }`}>
            {t(`strength.${strength.label}`)}
          </span>
        </div>
      </div>

      {/* Requirements checklist */}
      {showRequirements && (
        <div className="space-y-1 text-xs">
          <p className="text-zinc-500 mb-1">{t('requirements.needTwo')}</p>
          <RequirementItem met={strength.requirements.minLength}>
            {t('requirements.minLength')}
          </RequirementItem>
          <RequirementItem met={strength.requirements.hasUppercase}>
            {t('requirements.uppercase')}
          </RequirementItem>
          <RequirementItem met={strength.requirements.hasNumber}>
            {t('requirements.number')}
          </RequirementItem>
          <RequirementItem met={strength.requirements.hasSpecial}>
            {t('requirements.special')}
          </RequirementItem>
        </div>
      )}
    </div>
  );
}

function RequirementItem({ met, children }: { met: boolean; children: React.ReactNode }) {
  return (
    <div className={`flex items-center gap-2 ${met ? 'text-green-400' : 'text-zinc-500'}`}>
      {met ? (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
          <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z" clipRule="evenodd" />
        </svg>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
          <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22Z" clipRule="evenodd" />
        </svg>
      )}
      <span>{children}</span>
    </div>
  );
}

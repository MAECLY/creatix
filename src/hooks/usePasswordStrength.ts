import { useMemo } from 'react';

export interface PasswordStrength {
  score: number; // 0-5
  label: 'veryWeak' | 'weak' | 'fair' | 'good' | 'strong';
  color: string;
  requirements: {
    minLength: boolean;
    hasUppercase: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
  meetsMinimum: boolean; // Meets moderate requirements (8 chars + 2 of 3)
}

export function calculatePasswordStrength(password: string): PasswordStrength {
  const requirements = {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
  };

  // Count how many of the 3 extra requirements are met (uppercase, number, special)
  const extraRequirementsMet = [
    requirements.hasUppercase,
    requirements.hasNumber,
    requirements.hasSpecial,
  ].filter(Boolean).length;

  // Moderate: min 8 chars + at least 2 of (uppercase, number, special)
  const meetsMinimum = requirements.minLength && extraRequirementsMet >= 2;

  // Calculate raw score
  let rawScore = 0;
  if (password.length >= 6) rawScore++;
  if (password.length >= 8) rawScore++;
  if (password.length >= 12) rawScore++;
  if (requirements.hasUppercase) rawScore++;
  if (requirements.hasNumber) rawScore++;
  if (requirements.hasSpecial) rawScore++;

  // Normalize to 0-5
  const score = Math.min(5, Math.floor(rawScore * 5 / 6));

  const strengthConfig: Record<number, { label: PasswordStrength['label']; color: string }> = {
    0: { label: 'veryWeak', color: 'bg-red-500' },
    1: { label: 'weak', color: 'bg-orange-500' },
    2: { label: 'fair', color: 'bg-yellow-500' },
    3: { label: 'good', color: 'bg-lime-500' },
    4: { label: 'strong', color: 'bg-green-500' },
    5: { label: 'strong', color: 'bg-green-500' },
  };

  const config = strengthConfig[score] || strengthConfig[0];

  return {
    score,
    label: config.label,
    color: config.color,
    requirements,
    meetsMinimum,
  };
}

export function usePasswordStrength(password: string): PasswordStrength {
  return useMemo(() => calculatePasswordStrength(password), [password]);
}

export default usePasswordStrength;

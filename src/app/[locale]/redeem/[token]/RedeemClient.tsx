'use client';

import { useEffect, useState } from 'react';
import { useRouter, Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';

interface TrialInfo {
  tier: string;
  duration_days: number;
  expires_at?: string;
}

interface RedeemResult {
  success: boolean;
  tier?: string;
  duration_days?: number;
  premium_until?: string;
  error?: string;
  message: string;
}

type Status = 'loading' | 'preview' | 'redeeming' | 'success' | 'error';

type ErrorCode =
  | 'invalid'
  | 'expired'
  | 'inactive'
  | 'already_used'
  | 'limit_reached'
  | 'email_mismatch'
  | 'generic';

const ADMIN_API = process.env.NEXT_PUBLIC_ADMIN_API_URL;

export default function RedeemClient({
  token,
  userId,
  userEmail,
}: {
  token: string;
  userId: string;
  userEmail: string;
}) {
  const t = useTranslations('redeem');
  const router = useRouter();
  const [status, setStatus] = useState<Status>('loading');
  const [trialInfo, setTrialInfo] = useState<TrialInfo | null>(null);
  const [result, setResult] = useState<RedeemResult | null>(null);
  const [errorCode, setErrorCode] = useState<ErrorCode>('generic');

  // Fetch trial info on mount
  useEffect(() => {
    async function fetchTrialInfo() {
      try {
        const res = await fetch(`${ADMIN_API}/api/public/redeem/${token}`);
        const data = await res.json();

        if (data.success) {
          setTrialInfo(data);
          setStatus('preview');
        } else {
          setErrorCode((data.error as ErrorCode) || 'generic');
          setStatus('error');
        }
      } catch {
        setErrorCode('generic');
        setStatus('error');
      }
    }

    fetchTrialInfo();
  }, [token]);

  async function handleRedeem() {
    setStatus('redeeming');
    try {
      const res = await fetch(`${ADMIN_API}/api/public/redeem/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, user_email: userEmail }),
      });

      const data = await res.json();
      setResult(data);

      if (data.success) {
        setStatus('success');
        // Redirect to profile/premium after 3 seconds
        setTimeout(() => {
          router.push('/profile/premium');
          router.refresh();
        }, 3000);
      } else {
        setErrorCode((data.error as ErrorCode) || 'generic');
        setStatus('error');
      }
    } catch {
      setErrorCode('generic');
      setStatus('error');
    }
  }

  // Render based on status
  if (status === 'loading') {
    return <LoadingState message={t('loading')} />;
  }

  if (status === 'error') {
    return <ErrorState message={t(`errors.${errorCode}`)} backLabel={t('backHome')} />;
  }

  if (status === 'success' && result) {
    return (
      <SuccessState
        tier={result.tier!}
        days={result.duration_days!}
        premiumUntil={result.premium_until!}
        successTitle={t('success.title')}
        successMessage={t('success.message', { tier: result.tier!, days: result.duration_days! })}
        premiumUntilLabel={t('success.premiumUntil', {
          date: new Date(result.premium_until!).toLocaleDateString(),
        })}
        redirectingLabel={t('success.redirecting')}
      />
    );
  }

  // Preview state
  return (
    <PreviewState
      trialInfo={trialInfo!}
      isRedeeming={status === 'redeeming'}
      onRedeem={handleRedeem}
      title={t('title')}
      tierLabel={t('tierLabel')}
      durationLabel={t('durationLabel')}
      daysLabel={t('days', { count: trialInfo?.duration_days || 0 })}
      activateLabel={status === 'redeeming' ? t('activating') : t('activate')}
      backLabel={t('backHome')}
    />
  );
}

/**
 * Loading state component
 */
function LoadingState({ message }: { message: string }) {
  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center p-4">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-zinc-800 mb-4">
          <svg
            className="w-8 h-8 text-cyan-400 animate-spin"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        </div>
        <p className="text-zinc-400">{message}</p>
      </div>
    </div>
  );
}

/**
 * Error state component
 */
function ErrorState({ message, backLabel }: { message: string; backLabel: string }) {
  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/20 mb-4">
          <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h1 className="text-xl font-bold text-white mb-2">Error</h1>
        <p className="text-zinc-400 mb-6">{message}</p>
        <Link
          href="/"
          className="inline-flex items-center justify-center px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg font-medium transition-colors"
        >
          {backLabel}
        </Link>
      </div>
    </div>
  );
}

/**
 * Success state component
 */
function SuccessState({
  tier,
  successTitle,
  successMessage,
  premiumUntilLabel,
  redirectingLabel,
}: {
  tier: string;
  days: number;
  premiumUntil: string;
  successTitle: string;
  successMessage: string;
  premiumUntilLabel: string;
  redirectingLabel: string;
}) {
  const tierColors: Record<string, string> = {
    supporter: 'from-cyan-400 to-cyan-500',
    pro: 'from-blue-400 to-blue-600',
    vip: 'from-purple-400 to-pink-500',
  };

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/20 mb-4">
          <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">{successTitle}</h1>
        <div className="mb-4">
          <span
            className={`inline-block px-3 py-1 text-sm font-bold text-white rounded-full bg-gradient-to-r ${tierColors[tier] || 'from-cyan-400 to-cyan-500'}`}
          >
            {tier.toUpperCase()}
          </span>
        </div>
        <p className="text-zinc-300 mb-2">{successMessage}</p>
        <p className="text-cyan-400 text-sm mb-6">{premiumUntilLabel}</p>
        <div className="flex items-center justify-center gap-2 text-zinc-400 text-sm">
          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          {redirectingLabel}
        </div>
      </div>
    </div>
  );
}

/**
 * Preview state component
 */
function PreviewState({
  trialInfo,
  isRedeeming,
  onRedeem,
  title,
  tierLabel,
  durationLabel,
  daysLabel,
  activateLabel,
  backLabel,
}: {
  trialInfo: TrialInfo;
  isRedeeming: boolean;
  onRedeem: () => void;
  title: string;
  tierLabel: string;
  durationLabel: string;
  daysLabel: string;
  activateLabel: string;
  backLabel: string;
}) {
  const tierColors: Record<string, string> = {
    supporter: 'from-cyan-400 to-cyan-500',
    pro: 'from-blue-400 to-blue-600',
    vip: 'from-purple-400 to-pink-500',
  };

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-cyan-500/20 to-blue-600/20 mb-4">
            <svg
              className="w-8 h-8 text-cyan-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">{title}</h1>
        </div>

        {/* Trial Info */}
        <div className="bg-zinc-800/50 rounded-xl p-6 mb-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">{tierLabel}</span>
            <span
              className={`px-3 py-1 text-sm font-bold text-white rounded-full bg-gradient-to-r ${tierColors[trialInfo.tier] || 'from-cyan-400 to-cyan-500'}`}
            >
              {trialInfo.tier.toUpperCase()}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">{durationLabel}</span>
            <span className="text-white font-medium">{daysLabel}</span>
          </div>
        </div>

        {/* Activate Button */}
        <button
          onClick={onRedeem}
          disabled={isRedeeming}
          className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:from-cyan-600 hover:to-blue-700 transition-all flex items-center justify-center gap-2"
        >
          {isRedeeming && (
            <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          )}
          {activateLabel}
        </button>

        {/* Back link */}
        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-sm text-zinc-400 hover:text-cyan-400 transition-colors"
          >
            {backLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}

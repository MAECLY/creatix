'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useTranslations, useLocale } from 'next-intl';
import { useProfileContext } from '../ProfileLayoutClient';
import FormCard from '@/components/shared/forms/FormCard';
import AvatarPicker from '@/components/profile/AvatarPicker';
import { useUserIdentities } from '@/hooks/useUserIdentities';

export default function SettingsContent() {
  const { user, profile, displayName } = useProfileContext();
  const t = useTranslations('profile');
  const locale = useLocale();
  const router = useRouter();
  const { getAvatarOptions, loading: identitiesLoading } = useUserIdentities();

  const tAuth = useTranslations('auth');

  // Profile form state
  const [fullName, setFullName] = useState(profile?.full_name || user.user_metadata?.full_name || '');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile?.avatar_url || user.user_metadata?.avatar_url || null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Change email state
  const [isChangingEmail, setIsChangingEmail] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [emailChangeLoading, setEmailChangeLoading] = useState(false);
  const [emailChangeSuccess, setEmailChangeSuccess] = useState<string | null>(null);
  const [emailChangeError, setEmailChangeError] = useState<string | null>(null);
  const emailChangePending = user.new_email && user.new_email !== user.email;

  // Get avatar options from linked accounts
  const avatarOptions = getAvatarOptions();

  // Secondary email state
  const [secondaryEmail, setSecondaryEmail] = useState(profile?.secondary_email || '');
  const [secondaryEmailVerified, setSecondaryEmailVerified] = useState(profile?.secondary_email_verified || false);
  const [verificationCode, setVerificationCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [verifyingCode, setVerifyingCode] = useState(false);
  const [secondaryEmailError, setSecondaryEmailError] = useState<string | null>(null);
  const [secondaryEmailSuccess, setSecondaryEmailSuccess] = useState<string | null>(null);
  const [rateLimitCountdown, setRateLimitCountdown] = useState(0);

  // Countdown timer for rate limit
  useEffect(() => {
    if (rateLimitCountdown <= 0) return;

    const timer = setInterval(() => {
      setRateLimitCountdown((prev) => {
        if (prev <= 1) {
          setSecondaryEmailError(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [rateLimitCountdown]);

  // Sync secondary email state with server props
  useEffect(() => {
    setSecondaryEmail(profile?.secondary_email || '');
    setSecondaryEmailVerified(profile?.secondary_email_verified || false);
  }, [profile?.secondary_email, profile?.secondary_email_verified]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    const supabase = createClient();

    const { error: updateError } = await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        full_name: fullName,
        avatar_url: avatarUrl || null,
        email: user.email,
        updated_at: new Date().toISOString(),
      });

    if (updateError) {
      setError(updateError.message);
      setLoading(false);
      return;
    }

    await supabase.auth.updateUser({
      data: {
        full_name: fullName,
        avatar_url: avatarUrl || null,
      },
    });

    setSuccess(true);
    setLoading(false);
    router.refresh();
  };

  const handleChangeEmail = async () => {
    if (!newEmail.trim() || newEmail === user.email) return;

    setEmailChangeLoading(true);
    setEmailChangeError(null);
    setEmailChangeSuccess(null);

    const supabase = createClient();

    const { error } = await supabase.auth.updateUser({
      email: newEmail,
    });

    if (error) {
      setEmailChangeError(tAuth('changeEmail.error'));
      setEmailChangeLoading(false);
      return;
    }

    setEmailChangeSuccess(tAuth('changeEmail.success'));
    setIsChangingEmail(false);
    setNewEmail('');
    setEmailChangeLoading(false);
    router.refresh();
  };

  const handleCancelEmailChange = async () => {
    // Cancel pending email change by setting email back to current
    const supabase = createClient();
    await supabase.auth.updateUser({ email: user.email });
    setEmailChangeSuccess(null);
    router.refresh();
  };

  const handleSendCode = async () => {
    if (!secondaryEmail.trim()) return;

    setSendingCode(true);
    setSecondaryEmailError(null);
    setSecondaryEmailSuccess(null);

    try {
      const response = await fetch('/api/verify-secondary-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: secondaryEmail, locale }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.error === 'email_already_used') {
          setSecondaryEmailError(t('emailAlreadyUsed'));
        } else if (data.error === 'rate_limit') {
          const seconds = (data.waitMinutes || 2) * 60;
          setRateLimitCountdown(seconds);
        } else {
          setSecondaryEmailError(data.error || 'Error sending code');
        }
        return;
      }

      setCodeSent(true);
      setRateLimitCountdown(120);
      setSecondaryEmailSuccess(t('codeSent', { email: secondaryEmail }));
    } catch {
      setSecondaryEmailError('Error sending code');
    } finally {
      setSendingCode(false);
    }
  };

  const handleVerifyCode = async () => {
    if (verificationCode.length !== 6) return;

    setVerifyingCode(true);
    setSecondaryEmailError(null);

    try {
      const response = await fetch('/api/verify-secondary-email', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: secondaryEmail, code: verificationCode }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.error === 'invalid_code') {
          setSecondaryEmailError(
            data.attemptsRemaining !== undefined
              ? t('attemptsRemaining', { count: data.attemptsRemaining })
              : t('invalidCode')
          );
        } else if (data.error === 'max_attempts_exceeded') {
          setSecondaryEmailError(t('maxAttemptsExceeded'));
          setCodeSent(false);
          setVerificationCode('');
        } else {
          setSecondaryEmailError(data.error || t('invalidCode'));
        }
        return;
      }

      setSecondaryEmailVerified(true);
      setSecondaryEmailSuccess(t('emailVerified'));
      setCodeSent(false);
      setVerificationCode('');
      router.refresh();
    } catch {
      setSecondaryEmailError('Error verifying code');
    } finally {
      setVerifyingCode(false);
    }
  };

  const handleRemoveSecondaryEmail = async () => {
    if (!confirm(t('removeConfirm'))) return;

    try {
      const response = await fetch('/api/verify-secondary-email', {
        method: 'DELETE',
      });

      if (response.ok) {
        setSecondaryEmail('');
        setSecondaryEmailVerified(false);
        setSecondaryEmailSuccess(null);
        router.refresh();
      }
    } catch {
      setSecondaryEmailError('Error removing email');
    }
  };

  return (
    <div className="space-y-6">
      {/* Account Settings Card */}
      <FormCard
        title={t('settings.title')}
        description={t('settings.description')}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-zinc-300 mb-2">
              {t('emailLabel')}
            </label>

            {/* Email change pending indicator */}
            {emailChangePending && (
              <div className="mb-2 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-yellow-400 text-sm font-medium">{tAuth('changeEmail.pending')}</p>
                    <p className="text-yellow-400/70 text-xs">{tAuth('changeEmail.pendingDescription')}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCancelEmailChange}
                    className="text-xs text-yellow-400 hover:text-yellow-300"
                  >
                    {tAuth('changeEmail.cancel')}
                  </button>
                </div>
              </div>
            )}

            {emailChangeSuccess && (
              <div className="mb-2 p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm">
                {emailChangeSuccess}
              </div>
            )}

            {emailChangeError && (
              <div className="mb-2 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                {emailChangeError}
              </div>
            )}

            {!isChangingEmail ? (
              <div className="flex gap-2">
                <input
                  id="email"
                  type="email"
                  value={user.email || ''}
                  disabled
                  className="flex-1 px-4 py-3 bg-zinc-700/50 border border-zinc-600 rounded-xl text-zinc-400 cursor-not-allowed"
                />
                <button
                  type="button"
                  onClick={() => setIsChangingEmail(true)}
                  className="px-4 py-3 bg-zinc-700 border border-zinc-600 rounded-xl text-zinc-300 hover:bg-zinc-600 transition-colors whitespace-nowrap"
                >
                  {tAuth('changeEmail.title')}
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    id="newEmail"
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder={tAuth('changeEmail.newEmail')}
                    className="flex-1 px-4 py-3 bg-zinc-700 border border-zinc-600 rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                  />
                  <button
                    type="button"
                    onClick={handleChangeEmail}
                    disabled={emailChangeLoading || !newEmail.trim() || newEmail === user.email}
                    className="px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium rounded-xl hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all whitespace-nowrap"
                  >
                    {emailChangeLoading ? tAuth('changeEmail.submitting') : tAuth('changeEmail.submit')}
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-zinc-500 text-xs">{tAuth('changeEmail.description')}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsChangingEmail(false);
                      setNewEmail('');
                      setEmailChangeError(null);
                    }}
                    className="text-xs text-zinc-400 hover:text-zinc-300"
                  >
                    {t('cancel')}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-zinc-300 mb-2">
              {t('fullNameLabel')}
            </label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-3 bg-zinc-700 border border-zinc-600 rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
              placeholder={t('fullNamePlaceholder')}
            />
          </div>

          <AvatarPicker
            options={avatarOptions}
            selectedUrl={avatarUrl}
            displayName={displayName}
            onSelect={setAvatarUrl}
            loading={identitiesLoading}
          />

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm">
              {t('successMessage')}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {loading ? t('saving') : t('saveChanges')}
          </button>
        </form>
      </FormCard>

      {/* Secondary Email Card */}
      <FormCard
        title={t('secondaryEmail')}
        description={t('secondaryEmailHint')}
      >
        {secondaryEmailVerified && (
          <div className="mb-4 flex items-center gap-2">
            <span className="flex items-center gap-1 px-2 py-1 bg-green-500/10 text-green-400 text-xs font-medium rounded-full">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {t('verified')}
            </span>
          </div>
        )}

        {secondaryEmailError && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
            {secondaryEmailError}
          </div>
        )}
        {secondaryEmailSuccess && (
          <div className="mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm">
            {secondaryEmailSuccess}
          </div>
        )}

        <div className="flex gap-2 mb-3">
          <input
            type="email"
            value={secondaryEmail}
            onChange={(e) => setSecondaryEmail(e.target.value)}
            disabled={secondaryEmailVerified || codeSent}
            className="flex-1 px-4 py-2.5 bg-zinc-700 border border-zinc-600 rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
            placeholder={t('secondaryEmailPlaceholder')}
          />
          {!secondaryEmailVerified && !codeSent && (
            <button
              onClick={handleSendCode}
              disabled={sendingCode || !secondaryEmail.trim() || rateLimitCountdown > 0}
              className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium rounded-xl hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all whitespace-nowrap min-w-[120px]"
            >
              {sendingCode ? t('sendingCode') : rateLimitCountdown > 0 ? (
                <span className="font-mono">
                  {Math.floor(rateLimitCountdown / 60)}:{(rateLimitCountdown % 60).toString().padStart(2, '0')}
                </span>
              ) : t('sendCode')}
            </button>
          )}
          {secondaryEmailVerified && (
            <button
              onClick={handleRemoveSecondaryEmail}
              className="px-4 py-2.5 bg-zinc-700 text-zinc-300 font-medium rounded-xl hover:bg-red-500/20 hover:text-red-400 transition-all whitespace-nowrap"
            >
              {t('removeSecondaryEmail')}
            </button>
          )}
        </div>

        {codeSent && !secondaryEmailVerified && (
          <div className="space-y-3">
            <p className="text-cyan-400 text-sm">{t('enterCode')}</p>
            <div className="flex gap-2">
              <input
                type="text"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="flex-1 px-4 py-2.5 bg-zinc-700 border border-zinc-600 rounded-xl text-zinc-200 text-center text-xl tracking-[0.5em] font-mono placeholder-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                placeholder="000000"
                maxLength={6}
              />
              <button
                onClick={handleVerifyCode}
                disabled={verifyingCode || verificationCode.length !== 6}
                className="px-4 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium rounded-xl hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all whitespace-nowrap"
              >
                {verifyingCode ? t('verifying') : t('verifyCode')}
              </button>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-zinc-500 text-xs">{t('codeExpires')}</p>
              <button
                onClick={() => {
                  setCodeSent(false);
                  setVerificationCode('');
                  setSecondaryEmailSuccess(null);
                }}
                disabled={rateLimitCountdown > 0}
                className="text-xs text-cyan-400 hover:text-cyan-300 disabled:text-zinc-500 disabled:cursor-not-allowed"
              >
                {rateLimitCountdown > 0 ? (
                  <span className="font-mono">
                    {locale === 'es' ? 'Reenviar en' : 'Resend in'} {Math.floor(rateLimitCountdown / 60)}:{(rateLimitCountdown % 60).toString().padStart(2, '0')}
                  </span>
                ) : (locale === 'es' ? 'Reenviar código' : 'Resend code')}
              </button>
            </div>
          </div>
        )}
      </FormCard>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { useAuth } from '@/contexts/AuthContext';
import { useProfileContext } from '../ProfileLayoutClient';
import FormCard from '@/components/shared/forms/FormCard';
import PasswordInput from '@/components/shared/forms/PasswordInput';
import { FormMessage } from '@/components/auth/AuthShell';
import { AuthApiError } from '@/lib/auth/api';
import { DISPLAY_NAME_MAX_LENGTH } from '@/lib/auth/constants';
import { authErrorKey } from '@/lib/auth/errors';

const inputClass =
  'w-full px-4 py-3 bg-zinc-700/50 border border-zinc-600 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20';
const secondaryButton =
  'px-4 py-2.5 bg-zinc-700 text-zinc-200 text-sm font-medium rounded-xl hover:bg-zinc-600 disabled:opacity-50 transition-colors';

type Status = { kind: 'error' | 'success'; text: string } | null;

/** Account settings: name, email + verification, password, sessions and account deletion. */
export default function SettingsContent() {
  const t = useTranslations('profile');
  const tAuth = useTranslations('auth');
  const { user } = useProfileContext();
  const { updateDisplayName, resendVerification, sendPasswordReset, signOut, deleteAccount } = useAuth();
  const router = useRouter();

  const providers = user.providerIds ?? [];
  const hasPassword = providers.includes('password');
  const hasGoogle = providers.includes('google.com');

  // --- Display name -------------------------------------------------------
  const [name, setName] = useState(user.displayName ?? '');
  const [nameStatus, setNameStatus] = useState<Status>(null);
  const [savingName, setSavingName] = useState(false);

  const saveName = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > DISPLAY_NAME_MAX_LENGTH) {
      setNameStatus({ kind: 'error', text: t('account.nameRequired') });
      return;
    }
    setSavingName(true);
    setNameStatus(null);
    try {
      await updateDisplayName(trimmed);
      setNameStatus({ kind: 'success', text: t('successMessage') });
      router.refresh();
    } catch {
      setNameStatus({ kind: 'error', text: t('account.saveError') });
    } finally {
      setSavingName(false);
    }
  };

  // --- Verification -------------------------------------------------------
  const [verifyStatus, setVerifyStatus] = useState<Status>(null);
  const resend = async () => {
    setVerifyStatus(null);
    try {
      await resendVerification();
      setVerifyStatus({ kind: 'success', text: tAuth('verifyEmail.resent') });
    } catch (err) {
      setVerifyStatus({
        kind: 'error',
        text: err instanceof AuthApiError && err.status === 429 ? tAuth('verifyEmail.rateLimited') : tAuth('verifyEmail.resendError'),
      });
    }
  };

  // --- Password reset email -----------------------------------------------
  const [resetStatus, setResetStatus] = useState<Status>(null);
  const [sendingReset, setSendingReset] = useState(false);
  const sendReset = async () => {
    if (!user.email) return;
    setSendingReset(true);
    setResetStatus(null);
    try {
      await sendPasswordReset(user.email);
      setResetStatus({ kind: 'success', text: t('security.sent') });
    } catch (err) {
      setResetStatus({
        kind: 'error',
        text: err instanceof AuthApiError && err.status === 429 ? tAuth('forgotPassword.rateLimited') : t('security.error'),
      });
    } finally {
      setSendingReset(false);
    }
  };

  // --- Sessions -----------------------------------------------------------
  const signOutEverywhere = async () => {
    await signOut();
    router.push('/');
    router.refresh();
  };

  // --- Delete account -----------------------------------------------------
  const [deletePassword, setDeletePassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteStatus, setDeleteStatus] = useState<Status>(null);
  const removeAccount = async (method: 'password' | 'google') => {
    if (!window.confirm(t('danger.confirmPrompt'))) return;
    setDeleting(true);
    setDeleteStatus(null);
    try {
      await deleteAccount(method === 'password' ? deletePassword : undefined);
      router.push('/');
      router.refresh();
    } catch (err) {
      const key = authErrorKey(err);
      setDeleteStatus({ kind: 'error', text: key === 'generic' ? t('danger.error') : tAuth(`errors.${key}`) });
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <FormCard title={t('account.title')} description={t('account.description')}>
        <form onSubmit={saveName} className="space-y-4">
          <div>
            <label htmlFor="displayName" className="block text-sm font-medium text-zinc-300 mb-2">
              {t('fullNameLabel')}
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="displayName"
                name="displayName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={DISPLAY_NAME_MAX_LENGTH}
                autoComplete="name"
                placeholder={t('fullNamePlaceholder')}
                className={inputClass}
              />
              <button type="submit" disabled={savingName} className={`${secondaryButton} sm:shrink-0`}>
                {savingName ? t('saving') : t('saveChanges')}
              </button>
            </div>
          </div>
          {nameStatus && <FormMessage kind={nameStatus.kind}>{nameStatus.text}</FormMessage>}
        </form>

        <dl className="space-y-4 mt-6">
          <div>
            <dt className="block text-sm font-medium text-zinc-300 mb-2">{t('emailLabel')}</dt>
            <dd className="flex flex-wrap items-center gap-3 px-4 py-3 bg-zinc-700/50 border border-zinc-600 rounded-xl text-zinc-300">
              <span className="break-all" data-testid="profile-email">
                {user.email}
              </span>
              <span
                data-testid="email-verified-status"
                className={`text-xs px-2 py-0.5 rounded-full ${
                  user.emailVerified ? 'bg-green-500/15 text-green-400' : 'bg-yellow-500/15 text-yellow-400'
                }`}
              >
                {user.emailVerified ? t('account.verified') : t('account.notVerified')}
              </span>
            </dd>
            {!user.emailVerified && (
              <div className="mt-3 space-y-2">
                <button type="button" onClick={resend} className={secondaryButton}>
                  {tAuth('verifyEmail.resend')}
                </button>
                {verifyStatus && <FormMessage kind={verifyStatus.kind}>{verifyStatus.text}</FormMessage>}
              </div>
            )}
          </div>
          {providers.length > 0 && (
            <div>
              <dt className="block text-sm font-medium text-zinc-300 mb-2">{t('account.providers')}</dt>
              <dd className="text-zinc-400 text-sm">
                {[hasPassword && t('account.providerPassword'), hasGoogle && t('account.providerGoogle')]
                  .filter(Boolean)
                  .join(' · ')}
              </dd>
            </div>
          )}
        </dl>
      </FormCard>

      <FormCard title={t('security.title')} description={hasPassword ? t('security.description') : t('security.googleOnly')}>
        <div className="space-y-3">
          <button type="button" onClick={sendReset} disabled={sendingReset || !user.email} className={secondaryButton}>
            {sendingReset ? t('security.sending') : t('security.sendReset')}
          </button>
          {resetStatus && <FormMessage kind={resetStatus.kind}>{resetStatus.text}</FormMessage>}
        </div>
      </FormCard>

      <FormCard title={t('sessions.title')} description={t('sessions.description')}>
        <button type="button" onClick={signOutEverywhere} className={secondaryButton}>
          {t('sessions.signOutEverywhere')}
        </button>
      </FormCard>

      <FormCard title={t('danger.title')} description={t('danger.description')} className="border-red-500/30">
        <div className="space-y-4">
          {hasPassword && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void removeAccount('password');
              }}
              className="space-y-3"
            >
              <PasswordInput
                id="deletePassword"
                name="deletePassword"
                label={t('danger.confirmWithPassword')}
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button
                type="submit"
                disabled={deleting || !deletePassword}
                className="px-4 py-2.5 bg-red-500/15 text-red-400 text-sm font-medium rounded-xl hover:bg-red-500/25 disabled:opacity-50 transition-colors"
              >
                {deleting ? t('danger.deleting') : t('danger.delete')}
              </button>
            </form>
          )}
          {!hasPassword && (
            <button
              type="button"
              onClick={() => void removeAccount('google')}
              disabled={deleting}
              className="px-4 py-2.5 bg-red-500/15 text-red-400 text-sm font-medium rounded-xl hover:bg-red-500/25 disabled:opacity-50 transition-colors"
            >
              {deleting ? t('danger.deleting') : t('danger.confirmWithGoogle')}
            </button>
          )}
          {deleteStatus && <FormMessage kind={deleteStatus.kind}>{deleteStatus.text}</FormMessage>}
        </div>
      </FormCard>
    </div>
  );
}

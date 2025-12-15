'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Link } from '@/i18n/routing';
import { createClient } from '@/lib/supabase/client';
import { User } from '@supabase/supabase-js';
import { format } from 'date-fns';
import { es, enUS } from 'date-fns/locale';
import { useSearchHistory } from '@/hooks/useSearchHistory';
import { usePremium, useAnalysisLimit } from '@/hooks/usePremium';
import { useTranslations, useLocale } from 'next-intl';
import SearchHistoryModal from '@/components/home/history/SearchHistoryModal';

interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
  secondary_email?: string | null;
  secondary_email_verified?: boolean;
}

interface ProfileContentProps {
  user: User;
  profile: Profile | null;
}

export default function ProfileContent({ user, profile }: ProfileContentProps) {
  const [fullName, setFullName] = useState(profile?.full_name || user.user_metadata?.full_name || '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || user.user_metadata?.avatar_url || '');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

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

  // Password creation state (for Google users)
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const isGoogleUser = user.app_metadata?.provider === 'google';
  const router = useRouter();
  const t = useTranslations('profile');
  const locale = useLocale();
  const dateLocale = locale === 'es' ? es : enUS;

  // Premium hooks
  const {
    isPremium,
    tier,
    premiumUntil,
    totalDonated,
    donationCount,
    features,
    daysRemaining,
    loading: premiumLoading,
    // Subscription fields
    hasActiveSubscription,
    subscriptionStartedAt,
    isSubscriber,
  } = usePremium();
  const { remaining, limit } = useAnalysisLimit();

  const {
    history,
    fetchHistory,
    toggleBookmark,
    deleteFromHistory,
    clearHistory,
  } = useSearchHistory();

  // Fetch history on mount
  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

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

  // Sync secondary email state with server props (fixes persistence on reload)
  useEffect(() => {
    setSecondaryEmail(profile?.secondary_email || '');
    setSecondaryEmailVerified(profile?.secondary_email_verified || false);
  }, [profile?.secondary_email, profile?.secondary_email_verified]);

  const handleSelectChannel = (url: string) => {
    setShowHistoryModal(false);
    router.push(`/?url=${encodeURIComponent(url)}`);
  };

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
        avatar_url: avatarUrl,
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
        avatar_url: avatarUrl,
      },
    });

    setSuccess(true);
    setLoading(false);
    router.refresh();
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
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
    if (!verificationCode.trim()) return;

    setVerifyingCode(true);
    setSecondaryEmailError(null);
    setSecondaryEmailSuccess(null);

    try {
      const response = await fetch('/api/verify-secondary-email', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: secondaryEmail, code: verificationCode }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.error === 'invalid_code') {
          setSecondaryEmailError(t('invalidCode') + (data.attemptsRemaining !== undefined ? ` (${t('attemptsRemaining', { count: data.attemptsRemaining })})` : ''));
        } else if (data.error === 'max_attempts_exceeded') {
          setSecondaryEmailError(t('maxAttemptsExceeded'));
          setCodeSent(false);
          setVerificationCode('');
        } else if (data.error === 'invalid_or_expired_code') {
          setSecondaryEmailError(t('invalidCode'));
          setCodeSent(false);
          setVerificationCode('');
        } else {
          setSecondaryEmailError(data.error || 'Error verifying code');
        }
        return;
      }

      setSecondaryEmailVerified(true);
      setCodeSent(false);
      setVerificationCode('');
      setSecondaryEmailSuccess(t('emailVerified'));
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
        setCodeSent(false);
        setVerificationCode('');
        setSecondaryEmailError(null);
        setSecondaryEmailSuccess(null);
        router.refresh();
      }
    } catch {
      setSecondaryEmailError('Error removing email');
    }
  };

  // Handle password creation for Google users
  const handleCreatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);

    if (newPassword.length < 6) {
      setPasswordError(t('passwordMinLength'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(t('passwordsNoMatch'));
      return;
    }

    setPasswordLoading(true);
    const supabase = createClient();

    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) {
      setPasswordError(error.message);
    } else {
      setPasswordSuccess(true);
      setNewPassword('');
      setConfirmPassword('');
    }
    setPasswordLoading(false);
  };

  const displayName = fullName || user.user_metadata?.full_name || user.email?.split('@')[0] || 'Usuario';
  const displayAvatar = avatarUrl || user.user_metadata?.avatar_url;
  const createdAt = profile?.created_at || user.created_at;

  // Tier badge component
  const TierBadge = () => (
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
      tier === 'vip' ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' :
      tier === 'pro' ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white' :
      tier === 'supporter' ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-white' :
      'bg-zinc-700 text-zinc-300'
    }`}>
      {tier === 'free' ? t('freeTier') : tier.charAt(0).toUpperCase() + tier.slice(1)}
    </span>
  );

  // Avatar component
  const Avatar = ({ size = 'lg' }: { size?: 'sm' | 'lg' }) => {
    const sizeClasses = size === 'lg' ? 'w-20 h-20 text-2xl' : 'w-16 h-16 text-xl';
    return displayAvatar ? (
      <img
        src={displayAvatar}
        alt={displayName}
        className={`${sizeClasses} rounded-full border-4 border-zinc-700`}
      />
    ) : (
      <div className={`${sizeClasses} rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold border-4 border-zinc-700`}>
        {displayName.charAt(0).toUpperCase()}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800">
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-10 bg-zinc-900/80 backdrop-blur-sm border-b border-zinc-800">
        <div className="flex items-center justify-between px-4 py-3">
          <Link href="/" className="text-zinc-400 hover:text-zinc-200 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            {t('title')}
          </h1>
          <div className="w-8" />
        </div>
      </header>

      <div className="flex">
        {/* SIDEBAR - Desktop only */}
        <aside className="hidden lg:flex lg:w-80 lg:flex-col lg:fixed lg:inset-y-0 bg-zinc-800/50 backdrop-blur-sm border-r border-zinc-700/50">
          <div className="flex flex-col h-full p-6">
            {/* Back button */}
            <Link href="/" className="text-zinc-400 hover:text-zinc-200 flex items-center gap-2 mb-6">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              {locale === 'es' ? 'Volver' : 'Back'}
            </Link>

            {/* Profile info */}
            <div className="text-center mb-6">
              <div className="flex justify-center mb-4">
                <Avatar size="lg" />
              </div>
              <h2 className="text-xl font-bold text-zinc-100 truncate">{displayName}</h2>
              <p className="text-zinc-400 text-sm truncate">{user.email}</p>

              {/* Tier badge */}
              <div className="mt-3">
                {premiumLoading ? (
                  <div className="h-6 w-20 mx-auto bg-zinc-700 animate-pulse rounded-full" />
                ) : (
                  <TierBadge />
                )}
              </div>

              {createdAt && (
                <p className="text-zinc-500 text-xs mt-3">
                  {t('memberSince', { date: format(new Date(createdAt), locale === 'es' ? "MMMM 'de' yyyy" : 'MMMM yyyy', { locale: dateLocale }) })}
                </p>
              )}
            </div>

            {/* Account Info - moved up */}
            <div className="bg-zinc-800/50 rounded-xl p-4 mb-4 border border-zinc-700/30">
              <h3 className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">{t('accountInfo')}</h3>
              <div className="space-y-1 text-xs">
                <p className="text-zinc-500 truncate">
                  <span className="text-zinc-400">ID:</span> {user.id.slice(0, 8)}...
                </p>
                <p className="text-zinc-500">
                  <span className="text-zinc-400">{t('provider')}:</span> {user.app_metadata?.provider || 'email'}
                </p>
                {user.last_sign_in_at && (
                  <p className="text-zinc-500">
                    <span className="text-zinc-400">{t('lastAccess')}:</span>{' '}
                    {format(new Date(user.last_sign_in_at), locale === 'es' ? "dd MMM" : "MMM dd", { locale: dateLocale })}
                  </p>
                )}
              </div>
            </div>

            {/* Quick Links */}
            <nav className="space-y-1 mb-6">
              <button
                onClick={() => setShowHistoryModal(true)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-300 hover:bg-zinc-700/50 hover:text-cyan-400 transition-all group"
              >
                <svg className="w-5 h-5 text-zinc-500 group-hover:text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{t('searchHistory')}</span>
                {history.length > 0 && (
                  <span className="ml-auto text-xs bg-zinc-700 px-2 py-0.5 rounded-full text-zinc-400">
                    {history.length}
                  </span>
                )}
              </button>

              <Link
                href="/support"
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-300 hover:bg-zinc-700/50 hover:text-cyan-400 transition-all group"
              >
                <svg className="w-5 h-5 text-zinc-500 group-hover:text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                <span>{t('supportLink')}</span>
              </Link>

              <Link
                href="/partners"
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-300 hover:bg-zinc-700/50 hover:text-purple-400 transition-all group"
              >
                <svg className="w-5 h-5 text-zinc-500 group-hover:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <span>{t('partnersLink')}</span>
              </Link>
            </nav>

            {/* Logout - with spacing from bottom for Ko-fi widget */}
            <button
              onClick={handleLogout}
              className="w-full px-4 py-3 bg-zinc-700/50 text-zinc-300 font-medium rounded-xl hover:bg-red-500/20 hover:text-red-400 transition-all mb-20"
            >
              {t('logout')}
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 lg:pl-80">
          <div className="max-w-4xl mx-auto px-4 py-6 lg:py-8 space-y-6">

            {/* Mobile Profile Card */}
            <div className="lg:hidden bg-zinc-800/50 rounded-2xl border border-zinc-700/50 p-6">
              <div className="flex items-center gap-4">
                <Avatar size="sm" />
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg font-bold text-zinc-100 truncate">{displayName}</h2>
                  <p className="text-zinc-400 text-sm truncate">{user.email}</p>
                </div>
                {premiumLoading ? (
                  <div className="h-6 w-16 bg-zinc-700 animate-pulse rounded-full" />
                ) : (
                  <TierBadge />
                )}
              </div>
            </div>

            {/* Premium Status Card */}
            <div className="bg-zinc-800/50 rounded-2xl border border-zinc-700/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-zinc-200">{t('premiumStatus')}</h3>
                <div className="hidden lg:block">
                  {premiumLoading ? (
                    <div className="h-6 w-20 bg-zinc-700 animate-pulse rounded-full" />
                  ) : (
                    <TierBadge />
                  )}
                </div>
              </div>

              {/* Premium info */}
              {isPremium && (
                <div className="mb-4 p-4 bg-gradient-to-r from-cyan-500/10 to-blue-600/10 rounded-xl border border-cyan-500/20">
                  {/* Subscription badge */}
                  {isSubscriber && (
                    <div className="flex items-center gap-2 mb-3">
                      <span className="flex items-center gap-1.5 px-2.5 py-1 bg-green-500/10 text-green-400 text-xs font-medium rounded-full border border-green-500/20">
                        <svg className="w-3 h-3 animate-pulse" fill="currentColor" viewBox="0 0 8 8">
                          <circle cx="4" cy="4" r="3" />
                        </svg>
                        {t('activeSubscription')}
                      </span>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-4 text-sm">
                    {daysRemaining !== null && (
                      <div>
                        <p className="text-zinc-400">{locale === 'es' ? 'Días restantes' : 'Days remaining'}</p>
                        <p className="text-2xl font-bold text-cyan-400">{daysRemaining}</p>
                      </div>
                    )}
                    {totalDonated > 0 && (
                      <div>
                        <p className="text-zinc-400">{t('totalDonated')}</p>
                        <p className="text-2xl font-bold text-zinc-200">${totalDonated}</p>
                      </div>
                    )}
                  </div>
                  {premiumUntil && (
                    <p className="text-zinc-500 text-sm mt-2">
                      {isSubscriber
                        ? (locale === 'es' ? 'Próxima renovación' : 'Next renewal') + ': ' + format(premiumUntil, locale === 'es' ? "d 'de' MMMM 'de' yyyy" : 'MMMM d, yyyy', { locale: dateLocale })
                        : t('expiresOn', { date: format(premiumUntil, locale === 'es' ? "d 'de' MMMM 'de' yyyy" : 'MMMM d, yyyy', { locale: dateLocale }) })}
                    </p>
                  )}
                  {isSubscriber && subscriptionStartedAt && (
                    <p className="text-zinc-500 text-sm mt-1">
                      {t('subscriberSince', { date: format(subscriptionStartedAt, locale === 'es' ? "MMMM 'de' yyyy" : 'MMMM yyyy', { locale: dateLocale }) })}
                    </p>
                  )}
                  <p className="text-green-400 text-sm mt-2">{t('thankYou')}</p>
                </div>
              )}

              {/* Features grid */}
              <div className="mb-4">
                <p className="text-zinc-400 text-sm mb-3">{t('featuresIncluded')}</p>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                  {/* Analysis per day */}
                  <div className="flex items-center gap-2 text-sm p-3 bg-zinc-700/30 rounded-lg">
                    <span className={features.analysisPerDay === -1 ? 'text-green-400 text-lg' : 'text-cyan-400 text-lg'}>
                      {features.analysisPerDay === -1 ? '∞' : features.analysisPerDay}
                    </span>
                    <span className="text-zinc-400">{t('analysisPerDay')}</span>
                  </div>

                  {/* Compare channels */}
                  <div className="flex items-center gap-2 text-sm p-3 bg-zinc-700/30 rounded-lg">
                    {features.maxChannelsToCompare > 0 ? (
                      <>
                        <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="text-zinc-400">{t('compareChannels', { count: features.maxChannelsToCompare })}</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        <span className="text-zinc-500">{t('noCompare')}</span>
                      </>
                    )}
                  </div>

                  {/* Export CSV */}
                  <div className="flex items-center gap-2 text-sm p-3 bg-zinc-700/30 rounded-lg">
                    <svg className={`w-4 h-4 ${features.canExportCsv ? 'text-green-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={features.canExportCsv ? "M5 13l4 4L19 7" : "M6 18L18 6M6 6l12 12"} />
                    </svg>
                    <span className={features.canExportCsv ? 'text-zinc-400' : 'text-zinc-500'}>{t('exportCsv')}</span>
                  </div>

                  {/* Export PDF */}
                  <div className="flex items-center gap-2 text-sm p-3 bg-zinc-700/30 rounded-lg">
                    <svg className={`w-4 h-4 ${features.canExportPdf ? 'text-green-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={features.canExportPdf ? "M5 13l4 4L19 7" : "M6 18L18 6M6 6l12 12"} />
                    </svg>
                    <span className={features.canExportPdf ? 'text-zinc-400' : 'text-zinc-500'}>{t('exportPdf')}</span>
                  </div>

                  {/* No Ads */}
                  <div className="flex items-center gap-2 text-sm p-3 bg-zinc-700/30 rounded-lg col-span-2 lg:col-span-1">
                    <svg className={`w-4 h-4 ${features.noAds ? 'text-green-400' : 'text-zinc-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={features.noAds ? "M5 13l4 4L19 7" : "M6 18L18 6M6 6l12 12"} />
                    </svg>
                    <span className={features.noAds ? 'text-zinc-400' : 'text-zinc-500'}>{features.noAds ? t('noAds') : t('withAds')}</span>
                  </div>
                </div>
              </div>

              {/* Analysis usage */}
              <div className="p-4 bg-zinc-700/30 rounded-xl mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-zinc-400 text-sm">{t('analysisToday')}</span>
                  <span className="text-zinc-200 text-sm font-medium">
                    {remaining === -1 ? (
                      <span className="text-green-400">{t('unlimited')}</span>
                    ) : remaining !== null ? (
                      `${remaining} ${t('of')} ${limit}`
                    ) : (
                      '...'
                    )}
                  </span>
                </div>
                {remaining !== -1 && remaining !== null && limit > 0 && (
                  <div className="w-full h-2 bg-zinc-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all"
                      style={{ width: `${Math.max(0, (remaining / limit) * 100)}%` }}
                    />
                  </div>
                )}
              </div>

              {/* CTA */}
              <Link
                href="/support"
                className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium transition-all ${
                  isPremium
                    ? 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'
                    : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-600 hover:to-blue-700'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                {isPremium ? t('viewPlans') : t('upgradePlan')}
              </Link>
            </div>

            {/* Secondary Email Card */}
            <div className="bg-zinc-800/50 rounded-2xl border border-zinc-700/50 p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold text-zinc-200">{t('secondaryEmail')}</h3>
                {secondaryEmailVerified && (
                  <span className="flex items-center gap-1 px-2 py-1 bg-green-500/10 text-green-400 text-xs font-medium rounded-full">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {t('verified')}
                  </span>
                )}
              </div>
              <p className="text-zinc-500 text-sm mb-4">{t('secondaryEmailHint')}</p>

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
            </div>

            {/* Account Settings Card */}
            <div className="bg-zinc-800/50 rounded-2xl border border-zinc-700/50 p-6">
              <h3 className="text-lg font-semibold text-zinc-200 mb-4">
                {locale === 'es' ? 'Configuración de cuenta' : 'Account Settings'}
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-zinc-300 mb-2">
                    {t('emailLabel')}
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={user.email || ''}
                    disabled
                    className="w-full px-4 py-3 bg-zinc-700/50 border border-zinc-600 rounded-xl text-zinc-400 cursor-not-allowed"
                  />
                  <p className="text-zinc-500 text-xs mt-1">{t('emailHint')}</p>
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

                <div>
                  <label htmlFor="avatarUrl" className="block text-sm font-medium text-zinc-300 mb-2">
                    {t('avatarLabel')}
                  </label>
                  <input
                    id="avatarUrl"
                    type="url"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    className="w-full px-4 py-3 bg-zinc-700 border border-zinc-600 rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                    placeholder={t('avatarPlaceholder')}
                  />
                </div>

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
            </div>

            {/* Create Password Card - Only for Google users */}
            {isGoogleUser && !passwordSuccess && (
              <div className="bg-zinc-800/50 rounded-2xl border border-zinc-700/50 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center">
                    <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-zinc-200">
                    {t('createPassword')}
                  </h3>
                </div>
                <p className="text-zinc-500 text-sm mb-4">
                  {t('createPasswordHint')}
                </p>

                <form onSubmit={handleCreatePassword} className="space-y-4">
                  <div>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-4 py-3 bg-zinc-700 border border-zinc-600 rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                      placeholder={t('newPassword')}
                      minLength={6}
                    />
                  </div>
                  <div>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-4 py-3 bg-zinc-700 border border-zinc-600 rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                      placeholder={t('confirmPassword')}
                      minLength={6}
                    />
                  </div>

                  {passwordError && (
                    <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                      {passwordError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={passwordLoading || !newPassword || !confirmPassword}
                    className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-cyan-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    {passwordLoading ? t('saving') : t('createPasswordButton')}
                  </button>
                </form>
              </div>
            )}

            {/* Password Created Success */}
            {isGoogleUser && passwordSuccess && (
              <div className="bg-zinc-800/50 rounded-2xl border border-green-500/30 p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-zinc-200">{t('createPassword')}</h3>
                    <p className="text-green-400 text-sm">{t('passwordCreated')}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Mobile Quick Links */}
            <div className="lg:hidden">
              <h3 className="text-sm font-medium text-zinc-400 mb-3">{t('quickLinks')}</h3>
              <div className="grid grid-cols-2 gap-4">
                <Link
                  href="/support"
                  className="flex flex-col items-center p-4 bg-zinc-800/50 rounded-xl border border-zinc-700/50 hover:bg-zinc-800 hover:border-cyan-500/30 transition-all group"
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 flex items-center justify-center mb-3">
                    <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </div>
                  <p className="font-medium text-zinc-200 text-sm group-hover:text-cyan-400">{t('supportLink')}</p>
                </Link>

                <Link
                  href="/partners"
                  className="flex flex-col items-center p-4 bg-zinc-800/50 rounded-xl border border-zinc-700/50 hover:bg-zinc-800 hover:border-purple-500/30 transition-all group"
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center mb-3">
                    <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <p className="font-medium text-zinc-200 text-sm group-hover:text-purple-400">{t('partnersLink')}</p>
                </Link>
              </div>
            </div>

            {/* Mobile Account Info */}
            <div className="lg:hidden bg-zinc-800/30 rounded-xl p-4 border border-zinc-700/30">
              <h3 className="text-sm font-medium text-zinc-400 mb-2">{t('accountInfo')}</h3>
              <div className="space-y-1 text-sm">
                <p className="text-zinc-500">
                  <span className="text-zinc-400">ID:</span> {user.id}
                </p>
                <p className="text-zinc-500">
                  <span className="text-zinc-400">{t('provider')}:</span> {user.app_metadata?.provider || 'email'}
                </p>
                {user.last_sign_in_at && (
                  <p className="text-zinc-500">
                    <span className="text-zinc-400">{t('lastAccess')}:</span>{' '}
                    {format(new Date(user.last_sign_in_at), locale === 'es' ? "dd MMM yyyy 'a las' HH:mm" : "MMM dd, yyyy 'at' HH:mm", { locale: dateLocale })}
                  </p>
                )}
              </div>
            </div>

            {/* Mobile Logout */}
            <div className="lg:hidden">
              <button
                onClick={handleLogout}
                className="w-full px-4 py-3 bg-zinc-700 text-zinc-300 font-medium rounded-xl hover:bg-red-500/20 hover:text-red-400 transition-all"
              >
                {t('logout')}
              </button>
            </div>
          </div>
        </main>
      </div>

      {/* Search History Modal */}
      <SearchHistoryModal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        history={history}
        onToggleBookmark={toggleBookmark}
        onDelete={deleteFromHistory}
        onClearAll={clearHistory}
        onSelectChannel={handleSelectChannel}
      />
    </div>
  );
}

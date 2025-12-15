'use client';

import { ReactNode, createContext, useContext, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { usePremium } from '@/hooks/usePremium';
import { useSearchHistory } from '@/hooks/useSearchHistory';
import SearchHistoryModal from '@/components/home/history/SearchHistoryModal';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import ProfileNav from '@/components/profile/ProfileNav';
import ProfileSidebar from '@/components/profile/ProfileSidebar';
import { type PremiumTier } from '@/lib/kofi';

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

interface ProfileContextType {
  user: User;
  profile: Profile | null;
  displayName: string;
  displayAvatar: string | null;
}

const ProfileContext = createContext<ProfileContextType | null>(null);

export function useProfileContext() {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfileContext must be used within ProfileLayoutClient');
  }
  return context;
}

// Tier badge component (moved outside to avoid re-creation during render)
function TierBadge({ tier, freeTierLabel }: { tier: PremiumTier; freeTierLabel: string }) {
  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
      tier === 'vip' ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' :
      tier === 'pro' ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white' :
      tier === 'supporter' ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-white' :
      'bg-zinc-700 text-zinc-300'
    }`}>
      {tier === 'free' ? freeTierLabel : tier.charAt(0).toUpperCase() + tier.slice(1)}
    </span>
  );
}

// Avatar component (moved outside to avoid re-creation during render)
function Avatar({
  size = 'lg',
  displayAvatar,
  displayName
}: {
  size?: 'sm' | 'lg';
  displayAvatar: string | null;
  displayName: string;
}) {
  const sizeClasses = size === 'lg' ? 'w-20 h-20 text-2xl' : 'w-16 h-16 text-xl';
  return displayAvatar ? (
    // eslint-disable-next-line @next/next/no-img-element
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
}

interface ProfileLayoutClientProps {
  user: User;
  profile: Profile | null;
  children: ReactNode;
}

export default function ProfileLayoutClient({ user, profile, children }: ProfileLayoutClientProps) {
  const t = useTranslations('profile');
  const router = useRouter();
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  const {
    tier,
    loading: premiumLoading,
  } = usePremium();

  const {
    history,
    toggleBookmark,
    deleteFromHistory,
    clearHistory,
  } = useSearchHistory();

  const displayName = profile?.full_name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'Usuario';
  const displayAvatar = profile?.avatar_url || user.user_metadata?.avatar_url || null;
  const createdAt = profile?.created_at || user.created_at;

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  const handleSelectChannel = (url: string) => {
    setShowHistoryModal(false);
    router.push(`/?url=${encodeURIComponent(url)}`);
  };

  // Create wrapper components that pass the current values
  const TierBadgeWrapper = () => (
    <TierBadge tier={tier} freeTierLabel={t('freeTier')} />
  );

  const AvatarWrapper = ({ size = 'lg' }: { size?: 'sm' | 'lg' }) => (
    <Avatar size={size} displayAvatar={displayAvatar} displayName={displayName} />
  );

  const contextValue: ProfileContextType = {
    user,
    profile,
    displayName,
    displayAvatar,
  };

  return (
    <ProfileContext.Provider value={contextValue}>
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
          {/* Mobile Navigation Tabs */}
          <ProfileNav />
        </header>

        <div className="flex">
          {/* SIDEBAR - Desktop only */}
          <ProfileSidebar
            user={user}
            displayName={displayName}
            displayAvatar={displayAvatar}
            createdAt={createdAt}
            tier={tier}
            premiumLoading={premiumLoading}
            historyCount={history.length}
            onShowHistory={() => setShowHistoryModal(true)}
            onLogout={handleLogout}
            TierBadge={TierBadgeWrapper}
            Avatar={AvatarWrapper}
          />

          {/* MAIN CONTENT */}
          <main className="flex-1 lg:pl-80">
            <div className="max-w-4xl mx-auto px-4 py-6 lg:py-8 space-y-6">
              {/* Mobile Profile Card */}
              <div className="lg:hidden bg-zinc-800/50 rounded-2xl border border-zinc-700/50 p-6">
                <div className="flex items-center gap-4">
                  <Avatar size="sm" displayAvatar={displayAvatar} displayName={displayName} />
                  <div className="flex-1 min-w-0">
                    <h2 className="text-lg font-bold text-zinc-100 truncate">{displayName}</h2>
                    <p className="text-zinc-400 text-sm truncate">{user.email}</p>
                  </div>
                  {premiumLoading ? (
                    <div className="h-6 w-16 bg-zinc-700 animate-pulse rounded-full" />
                  ) : (
                    <TierBadge tier={tier} freeTierLabel={t('freeTier')} />
                  )}
                </div>
              </div>

              {children}
            </div>
          </main>
        </div>

        {/* Search History Modal */}
        <SearchHistoryModal
          isOpen={showHistoryModal}
          onClose={() => setShowHistoryModal(false)}
          history={history}
          onSelectChannel={handleSelectChannel}
          onToggleBookmark={toggleBookmark}
          onDelete={deleteFromHistory}
          onClearAll={clearHistory}
        />
      </div>
    </ProfileContext.Provider>
  );
}

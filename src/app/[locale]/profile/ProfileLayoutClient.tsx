'use client';

import { ReactNode, createContext, useContext, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useSearchHistory } from '@/hooks/useSearchHistory';
import SearchHistoryModal from '@/components/home/history/SearchHistoryModal';
import ProfileNav from '@/components/profile/ProfileNav';
import ProfileSidebar from '@/components/profile/ProfileSidebar';
import type { AppUser } from '@/types/auth';

interface ProfileContextType {
  user: AppUser;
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

function Avatar({
  size = 'lg',
  displayAvatar,
  displayName,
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
  user: AppUser;
  children: ReactNode;
}

export default function ProfileLayoutClient({ user: serverUser, children }: ProfileLayoutClientProps) {
  const router = useRouter();
  const { user: liveUser, signOut } = useAuth();
  // The server render is authoritative; the client copy reflects later edits (name, verification).
  const user = liveUser && liveUser.uid === serverUser.uid ? { ...serverUser, ...liveUser } : serverUser;
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const { history, toggleBookmark, deleteFromHistory, clearHistory } = useSearchHistory();

  const displayName = user.displayName || user.email?.split('@')[0] || 'Creator';
  const displayAvatar = user.photoURL;

  const handleLogout = async () => {
    await signOut();
    router.push('/');
    router.refresh();
  };

  const handleSelectChannel = (url: string) => {
    setShowHistoryModal(false);
    router.push(`/tools/channel-analyzer?url=${encodeURIComponent(url)}`);
  };

  return (
    <ProfileContext.Provider value={{ user, displayName, displayAvatar }}>
      <div className="flex flex-col lg:flex-row gap-8">
        <ProfileSidebar
          user={user}
          displayName={displayName}
          historyCount={history.length}
          onShowHistory={() => setShowHistoryModal(true)}
          onLogout={handleLogout}
          avatar={<Avatar size="lg" displayAvatar={displayAvatar} displayName={displayName} />}
        />

        <div className="flex-1 space-y-6">
          {/* Mobile Profile Card */}
          <div className="lg:hidden bg-zinc-800/50 rounded-2xl border border-zinc-700/50 p-6">
            <div className="flex items-center gap-4">
              <Avatar size="sm" displayAvatar={displayAvatar} displayName={displayName} />
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold text-zinc-100 truncate">{displayName}</h2>
                <p className="text-zinc-400 text-sm truncate">{user.email}</p>
              </div>
            </div>
          </div>

          <div className="lg:hidden">
            <ProfileNav />
          </div>

          {children}
        </div>
      </div>

      <SearchHistoryModal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        history={history}
        onSelectChannel={handleSelectChannel}
        onToggleBookmark={toggleBookmark}
        onDelete={deleteFromHistory}
        onClearAll={clearHistory}
      />
    </ProfileContext.Provider>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { User } from '@supabase/supabase-js';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useSearchHistory } from '@/hooks/useSearchHistory';
import SearchHistoryModal from '@/components/SearchHistoryModal';

interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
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
  const router = useRouter();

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

    // Update profile in database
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

    // Update user metadata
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

  const displayName = fullName || user.user_metadata?.full_name || user.email?.split('@')[0] || 'Usuario';
  const displayAvatar = avatarUrl || user.user_metadata?.avatar_url;
  const createdAt = profile?.created_at || user.created_at;

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800">
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="text-zinc-400 hover:text-zinc-200 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Volver
          </Link>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
            Mi Perfil
          </h1>
          <div className="w-20" />
        </div>

        {/* Profile Card */}
        <div className="bg-zinc-800/50 rounded-2xl border border-zinc-700/50 overflow-hidden">
          {/* Header with avatar */}
          <div className="bg-gradient-to-r from-cyan-500/10 to-blue-600/10 p-8 text-center">
            <div className="relative inline-block">
              {displayAvatar ? (
                <img
                  src={displayAvatar}
                  alt={displayName}
                  className="w-24 h-24 rounded-full border-4 border-zinc-800"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-3xl font-bold border-4 border-zinc-800">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <h2 className="text-xl font-bold text-zinc-100 mt-4">{displayName}</h2>
            <p className="text-zinc-400">{user.email}</p>
            {createdAt && (
              <p className="text-zinc-500 text-sm mt-2">
                Miembro desde {format(new Date(createdAt), "MMMM 'de' yyyy", { locale: es })}
              </p>
            )}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-zinc-300 mb-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={user.email || ''}
                disabled
                className="w-full px-4 py-3 bg-zinc-700/50 border border-zinc-600 rounded-xl text-zinc-400 cursor-not-allowed"
              />
              <p className="text-zinc-500 text-xs mt-1">El email no se puede cambiar</p>
            </div>

            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-zinc-300 mb-2">
                Nombre completo
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3 bg-zinc-700 border border-zinc-600 rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                placeholder="Tu nombre"
              />
            </div>

            <div>
              <label htmlFor="avatarUrl" className="block text-sm font-medium text-zinc-300 mb-2">
                URL del avatar
              </label>
              <input
                id="avatarUrl"
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                className="w-full px-4 py-3 bg-zinc-700 border border-zinc-600 rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                placeholder="https://ejemplo.com/avatar.jpg"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                {error}
              </div>
            )}

            {success && (
              <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm">
                Perfil actualizado correctamente
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </form>

          {/* Logout */}
          <div className="px-8 pb-8">
            <button
              onClick={handleLogout}
              className="w-full px-4 py-3 bg-zinc-700 text-zinc-300 font-medium rounded-xl hover:bg-zinc-600 transition-colors"
            >
              Cerrar Sesion
            </button>
          </div>
        </div>

        {/* Search History Button */}
        <button
          onClick={() => setShowHistoryModal(true)}
          className="mt-6 w-full flex items-center justify-between px-6 py-4 bg-zinc-800/50 rounded-2xl border border-zinc-700/50 hover:bg-zinc-800 hover:border-zinc-600 transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 flex items-center justify-center">
              <svg
                className="w-6 h-6 text-cyan-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div className="text-left">
              <p className="font-medium text-zinc-200 group-hover:text-cyan-400 transition-colors">
                Historial de Busquedas
              </p>
              <p className="text-sm text-zinc-500">
                {history.length > 0
                  ? `${history.length} ${history.length === 1 ? 'canal analizado' : 'canales analizados'}`
                  : 'Sin busquedas recientes'}
              </p>
            </div>
          </div>
          <svg
            className="w-5 h-5 text-zinc-600 group-hover:text-cyan-400 transition-colors"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>

        {/* Account info */}
        <div className="mt-6 bg-zinc-800/30 rounded-xl p-4 border border-zinc-700/30">
          <h3 className="text-sm font-medium text-zinc-400 mb-2">Informacion de la cuenta</h3>
          <div className="space-y-1 text-sm">
            <p className="text-zinc-500">
              <span className="text-zinc-400">ID:</span> {user.id}
            </p>
            <p className="text-zinc-500">
              <span className="text-zinc-400">Proveedor:</span>{' '}
              {user.app_metadata?.provider || 'email'}
            </p>
            {user.last_sign_in_at && (
              <p className="text-zinc-500">
                <span className="text-zinc-400">Ultimo acceso:</span>{' '}
                {format(new Date(user.last_sign_in_at), "dd MMM yyyy 'a las' HH:mm", { locale: es })}
              </p>
            )}
          </div>
        </div>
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

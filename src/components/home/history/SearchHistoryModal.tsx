'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { SearchHistoryEntry } from '@/hooks/useSearchHistory';
import { formatNumber } from '@/lib/youtube';

interface SearchHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: SearchHistoryEntry[];
  onToggleBookmark: (id: string) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
  onClearAll: () => Promise<boolean>;
  onSelectChannel: (url: string) => void;
}

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'hace un momento';
  if (diffMins < 60) return `hace ${diffMins} min`;
  if (diffHours < 24) return `hace ${diffHours}h`;
  if (diffDays === 1) return 'ayer';
  if (diffDays < 7) return `hace ${diffDays} dias`;
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}

export default function SearchHistoryModal({
  isOpen,
  onClose,
  history,
  onToggleBookmark,
  onDelete,
  onClearAll,
  onSelectChannel,
}: SearchHistoryModalProps) {
  const [showBookmarkedOnly, setShowBookmarkedOnly] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- Animation delay pattern for modal visibility
      setIsVisible(true);
    } else {
      const timer = setTimeout(() => setIsVisible(false), 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isVisible && !isOpen) return null;

  const filteredHistory = showBookmarkedOnly
    ? history.filter((h) => h.is_bookmarked)
    : history;

  const handleClearAll = async () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }

    await onClearAll();
    setConfirmClear(false);
  };

  const handleSelectChannel = (url: string) => {
    onClose();
    onSelectChannel(url);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-200 ${
        isOpen ? 'opacity-100' : 'opacity-0'
      }`}
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className={`relative bg-zinc-900 rounded-2xl border border-zinc-700/50 shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden transition-all duration-200 ${
          isOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-700/50">
          <h2 className="text-xl font-bold text-zinc-100">
            Historial de Busquedas
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 px-6 py-3 border-b border-zinc-700/30 bg-zinc-800/30">
          <button
            onClick={() => setShowBookmarkedOnly(!showBookmarkedOnly)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all ${
              showBookmarkedOnly
                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50'
                : 'bg-zinc-700/50 text-zinc-400 hover:text-zinc-200 border border-transparent'
            }`}
          >
            <svg
              className="w-4 h-4"
              fill={showBookmarkedOnly ? 'currentColor' : 'none'}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
              />
            </svg>
            <span>Solo guardados</span>
          </button>

          <div className="flex-1" />

          {history.length > 0 && (
            <button
              onClick={handleClearAll}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all ${
                confirmClear
                  ? 'bg-red-500/20 text-red-400 border border-red-500/50'
                  : 'bg-zinc-700/50 text-zinc-400 hover:text-red-400 border border-transparent'
              }`}
              onBlur={() => setConfirmClear(false)}
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
              <span>{confirmClear ? 'Confirmar' : 'Limpiar todo'}</span>
            </button>
          )}
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(80vh-140px)]">
          {filteredHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 mb-4 rounded-full bg-zinc-800 flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-zinc-600"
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
              <p className="text-zinc-400 mb-1">
                {showBookmarkedOnly
                  ? 'No tienes canales guardados'
                  : 'No hay historial de busquedas'}
              </p>
              <p className="text-sm text-zinc-600">
                {showBookmarkedOnly
                  ? 'Guarda canales usando el icono de bookmark'
                  : 'Tus busquedas apareceran aqui'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-700/30">
              {filteredHistory.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-zinc-800/30 transition-colors group"
                >
                  {/* Channel Thumbnail */}
                  <button
                    onClick={() => handleSelectChannel(entry.search_url)}
                    className="flex-shrink-0"
                  >
                    {entry.channel_thumbnail_url ? (
                      <Image
                        src={entry.channel_thumbnail_url}
                        alt={entry.channel_title}
                        width={48}
                        height={48}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-zinc-700 flex items-center justify-center">
                        <svg
                          className="w-6 h-6 text-zinc-500"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                          />
                        </svg>
                      </div>
                    )}
                  </button>

                  {/* Channel Info */}
                  <button
                    onClick={() => handleSelectChannel(entry.search_url)}
                    className="flex-1 min-w-0 text-left"
                  >
                    <p className="font-medium text-zinc-200 truncate group-hover:text-cyan-400 transition-colors">
                      {entry.channel_title}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-zinc-500">
                      {entry.subscriber_count && (
                        <span>
                          {formatNumber(entry.subscriber_count)} subs
                        </span>
                      )}
                      <span>•</span>
                      <span>{formatTimeAgo(entry.searched_at)}</span>
                    </div>
                  </button>

                  {/* Actions */}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {/* Bookmark Button */}
                    <button
                      onClick={() => onToggleBookmark(entry.id)}
                      className={`p-2 rounded-lg transition-all ${
                        entry.is_bookmarked
                          ? 'text-cyan-400 hover:bg-cyan-500/20'
                          : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-700/50'
                      }`}
                      title={entry.is_bookmarked ? 'Quitar de guardados' : 'Guardar'}
                    >
                      <svg
                        className="w-5 h-5"
                        fill={entry.is_bookmarked ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        strokeWidth={2}
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                        />
                      </svg>
                    </button>

                    {/* Delete Button */}
                    <button
                      onClick={() => onDelete(entry.id)}
                      className="p-2 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                      title="Eliminar del historial"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

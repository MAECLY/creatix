'use client';

import { useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import type { ChannelData, SearchHistoryEntry } from '@/types/history';

export type { ChannelData, SearchHistoryEntry };

/**
 * Search history and bookmarks for the signed-in user, backed by
 * `/api/history` (history data seam). Every action is a no-op for anonymous
 * visitors.
 */
export function useSearchHistory() {
  const { user } = useAuth();
  const [history, setHistory] = useState<SearchHistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchHistory = useCallback(async (limit?: number) => {
    if (!user) return [];

    setLoading(true);
    try {
      const query = limit ? `?limit=${limit}` : '';
      const response = await fetch(`/api/history${query}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const { history: entries } = (await response.json()) as { history: SearchHistoryEntry[] };
      setHistory(entries);
      return entries;
    } catch (error) {
      console.error('Error fetching search history:', error);
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  const addToHistory = useCallback(async (channelData: ChannelData) => {
    if (!user) return null;

    try {
      const response = await fetch('/api/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(channelData),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const { entry } = (await response.json()) as { entry: SearchHistoryEntry };
      await fetchHistory();
      return entry;
    } catch (error) {
      console.error('Error adding to search history:', error);
      return null;
    }
  }, [user, fetchHistory]);

  const toggleBookmark = useCallback(async (id: string) => {
    if (!user) return false;

    try {
      const response = await fetch('/api/history', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const { entry } = (await response.json()) as { entry: SearchHistoryEntry };
      setHistory(prev => prev.map(h => (h.id === id ? entry : h)));
      return true;
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      return false;
    }
  }, [user]);

  const toggleBookmarkByChannelId = useCallback(async (channelId: string) => {
    const entry = history.find(h => h.channel_id === channelId);
    if (!user || !entry) return false;
    return toggleBookmark(entry.id);
  }, [user, history, toggleBookmark]);

  const deleteFromHistory = useCallback(async (id: string) => {
    if (!user) return false;

    try {
      const response = await fetch(`/api/history?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setHistory(prev => prev.filter(h => h.id !== id));
      return true;
    } catch (error) {
      console.error('Error deleting from search history:', error);
      return false;
    }
  }, [user]);

  const clearHistory = useCallback(async () => {
    if (!user) return false;

    try {
      const response = await fetch('/api/history', { method: 'DELETE' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setHistory([]);
      return true;
    } catch (error) {
      console.error('Error clearing search history:', error);
      return false;
    }
  }, [user]);

  const isBookmarked = useCallback((channelId: string) => {
    return history.find(h => h.channel_id === channelId)?.is_bookmarked ?? false;
  }, [history]);

  const getEntryByChannelId = useCallback((channelId: string) => {
    return history.find(h => h.channel_id === channelId) ?? null;
  }, [history]);

  return {
    history,
    loading,
    user,
    isAuthenticated: !!user,
    fetchHistory,
    addToHistory,
    toggleBookmark,
    toggleBookmarkByChannelId,
    deleteFromHistory,
    clearHistory,
    isBookmarked,
    getEntryByChannelId,
  };
}

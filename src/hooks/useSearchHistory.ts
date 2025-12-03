'use client';

import { useState, useCallback, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { User } from '@supabase/supabase-js';

export interface SearchHistoryEntry {
  id: string;
  user_id: string;
  channel_id: string;
  channel_title: string;
  channel_thumbnail_url: string | null;
  subscriber_count: number | null;
  video_count: number | null;
  search_url: string;
  searched_at: string;
  is_bookmarked: boolean;
}

export interface ChannelData {
  channel_id: string;
  channel_title: string;
  channel_thumbnail_url?: string;
  subscriber_count?: number;
  video_count?: number;
  search_url: string;
}

export function useSearchHistory() {
  const [history, setHistory] = useState<SearchHistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const supabase = createClient();

  // Get current user on mount
  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [supabase.auth]);

  const fetchHistory = useCallback(async (limit?: number) => {
    if (!user) return [];

    setLoading(true);
    try {
      let query = supabase
        .from('search_history')
        .select('*')
        .eq('user_id', user.id)
        .order('searched_at', { ascending: false });

      if (limit) {
        query = query.limit(limit);
      }

      const { data, error } = await query;

      if (error) throw error;

      setHistory(data || []);
      return data || [];
    } catch (error) {
      console.error('Error fetching search history:', error);
      return [];
    } finally {
      setLoading(false);
    }
  }, [user, supabase]);

  const addToHistory = useCallback(async (channelData: ChannelData) => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from('search_history')
        .upsert({
          user_id: user.id,
          channel_id: channelData.channel_id,
          channel_title: channelData.channel_title,
          channel_thumbnail_url: channelData.channel_thumbnail_url || null,
          subscriber_count: channelData.subscriber_count || null,
          video_count: channelData.video_count || null,
          search_url: channelData.search_url,
          searched_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id,channel_id',
        })
        .select()
        .single();

      if (error) throw error;

      // Refresh history
      await fetchHistory();
      return data;
    } catch (error) {
      console.error('Error adding to search history:', error);
      return null;
    }
  }, [user, supabase, fetchHistory]);

  const toggleBookmark = useCallback(async (id: string) => {
    if (!user) return false;

    try {
      // Find current bookmark status
      const entry = history.find(h => h.id === id);
      if (!entry) return false;

      const { error } = await supabase
        .from('search_history')
        .update({ is_bookmarked: !entry.is_bookmarked })
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;

      // Update local state
      setHistory(prev => prev.map(h =>
        h.id === id ? { ...h, is_bookmarked: !h.is_bookmarked } : h
      ));
      return true;
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      return false;
    }
  }, [user, supabase, history]);

  const toggleBookmarkByChannelId = useCallback(async (channelId: string) => {
    if (!user) return false;

    try {
      // Find entry by channel_id
      const entry = history.find(h => h.channel_id === channelId);
      if (!entry) return false;

      return await toggleBookmark(entry.id);
    } catch (error) {
      console.error('Error toggling bookmark by channel ID:', error);
      return false;
    }
  }, [user, history, toggleBookmark]);

  const deleteFromHistory = useCallback(async (id: string) => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('search_history')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;

      // Update local state
      setHistory(prev => prev.filter(h => h.id !== id));
      return true;
    } catch (error) {
      console.error('Error deleting from search history:', error);
      return false;
    }
  }, [user, supabase]);

  const clearHistory = useCallback(async () => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('search_history')
        .delete()
        .eq('user_id', user.id);

      if (error) throw error;

      setHistory([]);
      return true;
    } catch (error) {
      console.error('Error clearing search history:', error);
      return false;
    }
  }, [user, supabase]);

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

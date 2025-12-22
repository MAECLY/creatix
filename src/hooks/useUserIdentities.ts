'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { UserIdentity } from '@supabase/supabase-js';

export type OAuthProvider = 'google' | 'twitch';

export interface AvatarOption {
  type: 'initials' | 'google' | 'twitch';
  url: string | null;
  provider: string;
}

interface UseUserIdentitiesReturn {
  identities: UserIdentity[];
  loading: boolean;
  error: string | null;
  hasPassword: boolean;
  canUnlink: boolean;
  refresh: () => Promise<void>;
  linkProvider: (provider: OAuthProvider) => Promise<{ error: Error | null }>;
  unlinkProvider: (identity: UserIdentity) => Promise<{ error: Error | null }>;
  isProviderLinked: (provider: string) => boolean;
  getIdentityByProvider: (provider: string) => UserIdentity | undefined;
  getAvatarOptions: () => AvatarOption[];
}

export function useUserIdentities(): UseUserIdentitiesReturn {
  const [identities, setIdentities] = useState<UserIdentity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  const fetchIdentities = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase.auth.getUserIdentities();

      if (fetchError) {
        setError(fetchError.message);
        return;
      }

      setIdentities(data?.identities || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error fetching identities');
    } finally {
      setLoading(false);
    }
  }, [supabase.auth]);

  useEffect(() => {
    fetchIdentities();
  }, [fetchIdentities]);

  const linkProvider = useCallback(
    async (provider: OAuthProvider): Promise<{ error: Error | null }> => {
      try {
        const { error: linkError } = await supabase.auth.linkIdentity({
          provider,
          options: {
            redirectTo: `${window.location.origin}/auth/callback?redirectTo=/profile/accounts`,
          },
        });

        if (linkError) {
          return { error: linkError };
        }

        // The page will redirect, so we don't need to refresh here
        return { error: null };
      } catch (err) {
        return { error: err instanceof Error ? err : new Error('Error linking provider') };
      }
    },
    [supabase.auth]
  );

  const unlinkProvider = useCallback(
    async (identity: UserIdentity): Promise<{ error: Error | null }> => {
      try {
        const { error: unlinkError } = await supabase.auth.unlinkIdentity(identity);

        if (unlinkError) {
          return { error: unlinkError };
        }

        // Refresh identities after successful unlink
        await fetchIdentities();
        return { error: null };
      } catch (err) {
        return { error: err instanceof Error ? err : new Error('Error unlinking provider') };
      }
    },
    [supabase.auth, fetchIdentities]
  );

  const isProviderLinked = useCallback(
    (provider: string): boolean => {
      return identities.some((identity) => identity.provider === provider);
    },
    [identities]
  );

  const getIdentityByProvider = useCallback(
    (provider: string): UserIdentity | undefined => {
      return identities.find((identity) => identity.provider === provider);
    },
    [identities]
  );

  const getAvatarOptions = useCallback((): AvatarOption[] => {
    const options: AvatarOption[] = [
      // Initials option is always available
      { type: 'initials', url: null, provider: 'initials' },
    ];

    // Add Google avatar if linked
    const googleIdentity = identities.find((i) => i.provider === 'google');
    if (googleIdentity?.identity_data?.avatar_url) {
      options.push({
        type: 'google',
        url: googleIdentity.identity_data.avatar_url as string,
        provider: 'google',
      });
    }

    // Add Twitch avatar if linked
    const twitchIdentity = identities.find((i) => i.provider === 'twitch');
    if (twitchIdentity?.identity_data?.avatar_url) {
      options.push({
        type: 'twitch',
        url: twitchIdentity.identity_data.avatar_url as string,
        provider: 'twitch',
      });
    }

    return options;
  }, [identities]);

  // Check if user has email/password authentication
  const hasPassword = identities.some((identity) => identity.provider === 'email');

  // User can only unlink if they have more than 1 identity
  const canUnlink = identities.length > 1;

  return {
    identities,
    loading,
    error,
    hasPassword,
    canUnlink,
    refresh: fetchIdentities,
    linkProvider,
    unlinkProvider,
    isProviderLinked,
    getIdentityByProvider,
    getAvatarOptions,
  };
}

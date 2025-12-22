'use client';

import { createClient } from '@/lib/supabase/client';

interface TwitchButtonProps {
  redirectTo?: string;
}

export default function TwitchButton({ redirectTo }: TwitchButtonProps) {
  const handleTwitchLogin = async () => {
    const supabase = createClient();

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'twitch',
      options: {
        redirectTo: `${window.location.origin}/auth/callback${
          redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ''
        }`,
      },
    });

    if (error) {
      console.error('Error with Twitch login:', error.message);
    }
  };

  return (
    <button
      onClick={handleTwitchLogin}
      type="button"
      className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-[#9146FF] text-white rounded-xl font-medium hover:bg-[#7c3aed] transition-colors"
    >
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" />
      </svg>
      Continuar con Twitch
    </button>
  );
}

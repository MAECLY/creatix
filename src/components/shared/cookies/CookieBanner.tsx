'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { hasDismissedCookieNotice, dismissCookieNotice } from '@/lib/cookies';

/**
 * Informational cookie notice. Creatix only uses essential storage, so there
 * are no optional categories to accept or reject.
 */
export default function CookieBanner() {
  const t = useTranslations('cookieBanner');
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    if (!hasDismissedCookieNotice()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- Hydration-safe localStorage check
      setShowBanner(true);
    }
  }, []);

  const handleDismiss = () => {
    dismissCookieNotice();
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 p-4"
      role="region"
      aria-label={t('title')}
      data-testid="cookie-notice"
    >
      <div className="max-w-4xl mx-auto">
        <div className="bg-zinc-800/95 backdrop-blur-md border border-zinc-700 rounded-2xl p-6 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-zinc-100 mb-1">
                {t('title')}
              </h3>
              <p className="text-sm text-zinc-400">
                {t('description')}{' '}
                <Link href="/cookies" className="text-cyan-400 hover:text-cyan-300 underline">
                  {t('moreInfo')}
                </Link>
              </p>
            </div>

            <button
              type="button"
              onClick={handleDismiss}
              className="px-4 py-2.5 text-sm text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 rounded-xl transition-all"
            >
              {t('dismiss')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

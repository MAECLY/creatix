'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { hasConsented, acceptAllCookies, acceptEssentialOnly } from '@/lib/cookies';
import CookieSettings from './CookieSettings';

export default function CookieBanner() {
  const t = useTranslations('cookieBanner');
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    // Only show banner if user hasn't consented yet
    if (!hasConsented()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- Hydration-safe localStorage check
      setShowBanner(true);
    }
  }, []);

  const handleAcceptAll = () => {
    acceptAllCookies();
    setShowBanner(false);
  };

  const handleRejectAll = () => {
    acceptEssentialOnly();
    setShowBanner(false);
  };

  const handleOpenSettings = () => {
    setShowSettings(true);
  };

  const handleSettingsSave = () => {
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <>
      {/* Banner */}
      <div className="fixed bottom-0 left-0 right-0 z-50 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-zinc-800/95 backdrop-blur-md border border-zinc-700 rounded-2xl p-6 shadow-2xl">
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              {/* Text */}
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

              {/* Buttons */}
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <button
                  onClick={handleOpenSettings}
                  className="px-4 py-2.5 text-sm text-zinc-300 bg-zinc-700 hover:bg-zinc-600 rounded-xl transition-colors order-3 sm:order-1"
                >
                  {t('settings')}
                </button>
                <button
                  onClick={handleRejectAll}
                  className="px-4 py-2.5 text-sm text-zinc-300 bg-zinc-700 hover:bg-zinc-600 rounded-xl transition-colors order-2"
                >
                  {t('rejectAll')}
                </button>
                <button
                  onClick={handleAcceptAll}
                  className="px-4 py-2.5 text-sm text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 rounded-xl transition-all order-1 sm:order-3"
                >
                  {t('acceptAll')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      <CookieSettings
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onSave={handleSettingsSave}
      />
    </>
  );
}

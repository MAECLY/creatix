'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { getCookieConsent, setCookieConsent, type CookieConsent } from '@/lib/cookies';

interface CookieSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
}

export default function CookieSettings({ isOpen, onClose, onSave }: CookieSettingsProps) {
  const t = useTranslations('cookieBanner');

  const currentConsent = getCookieConsent();
  const [functional, setFunctional] = useState(currentConsent?.functional ?? false);
  const [analytics, setAnalytics] = useState(currentConsent?.analytics ?? false);
  const [advertising, setAdvertising] = useState(currentConsent?.advertising ?? false);

  if (!isOpen) return null;

  const handleSave = () => {
    setCookieConsent({
      essential: true,
      functional,
      analytics,
      advertising,
    });
    onSave();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-zinc-800 rounded-2xl border border-zinc-700 max-w-md w-full p-6 shadow-2xl">
        <h2 className="text-xl font-semibold text-zinc-100 mb-4">
          {t('settings')}
        </h2>

        <div className="space-y-4">
          {/* Essential - Always enabled */}
          <div className="flex items-start justify-between gap-4 p-4 bg-zinc-900/50 rounded-xl">
            <div className="flex-1">
              <h3 className="font-medium text-zinc-100">{t('essential')}</h3>
              <p className="text-sm text-zinc-400 mt-1">{t('essentialDesc')}</p>
            </div>
            <div className="relative">
              <input
                type="checkbox"
                checked={true}
                disabled
                className="sr-only"
              />
              <div className="w-11 h-6 bg-cyan-500/50 rounded-full cursor-not-allowed">
                <div className="absolute right-0.5 top-0.5 w-5 h-5 bg-cyan-400 rounded-full" />
              </div>
            </div>
          </div>

          {/* Functional */}
          <div className="flex items-start justify-between gap-4 p-4 bg-zinc-900/50 rounded-xl">
            <div className="flex-1">
              <h3 className="font-medium text-zinc-100">{t('functional')}</h3>
              <p className="text-sm text-zinc-400 mt-1">{t('functionalDesc')}</p>
            </div>
            <button
              onClick={() => setFunctional(!functional)}
              className="relative flex-shrink-0"
            >
              <div className={`w-11 h-6 rounded-full transition-colors ${
                functional ? 'bg-cyan-500' : 'bg-zinc-600'
              }`}>
                <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                  functional ? 'translate-x-5' : 'translate-x-0.5'
                }`} />
              </div>
            </button>
          </div>

          {/* Analytics */}
          <div className="flex items-start justify-between gap-4 p-4 bg-zinc-900/50 rounded-xl">
            <div className="flex-1">
              <h3 className="font-medium text-zinc-100">{t('analytics')}</h3>
              <p className="text-sm text-zinc-400 mt-1">{t('analyticsDesc')}</p>
            </div>
            <button
              onClick={() => setAnalytics(!analytics)}
              className="relative flex-shrink-0"
            >
              <div className={`w-11 h-6 rounded-full transition-colors ${
                analytics ? 'bg-cyan-500' : 'bg-zinc-600'
              }`}>
                <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                  analytics ? 'translate-x-5' : 'translate-x-0.5'
                }`} />
              </div>
            </button>
          </div>

          {/* Advertising */}
          <div className="flex items-start justify-between gap-4 p-4 bg-zinc-900/50 rounded-xl">
            <div className="flex-1">
              <h3 className="font-medium text-zinc-100">{t('advertising')}</h3>
              <p className="text-sm text-zinc-400 mt-1">{t('advertisingDesc')}</p>
            </div>
            <button
              onClick={() => setAdvertising(!advertising)}
              className="relative flex-shrink-0"
            >
              <div className={`w-11 h-6 rounded-full transition-colors ${
                advertising ? 'bg-cyan-500' : 'bg-zinc-600'
              }`}>
                <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                  advertising ? 'translate-x-5' : 'translate-x-0.5'
                }`} />
              </div>
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 text-zinc-300 bg-zinc-700 hover:bg-zinc-600 rounded-xl transition-colors"
          >
            {t('rejectAll')}
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2.5 text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 rounded-xl transition-all"
          >
            {t('save')}
          </button>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useTranslations } from 'next-intl';
import Header from '@/components/shared/layout/Header';
import Breadcrumbs from '@/components/shared/layout/Breadcrumbs';
import { FeedbackForm } from '@/components/feedback';

export default function FeedbackPageContent() {
  const t = useTranslations('feedback');

  return (
    <div className="min-h-screen bg-zinc-900">
      <Header />

      <main className="max-w-2xl mx-auto px-4 py-8">
        <Breadcrumbs />

        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center">
              <svg
                className="w-8 h-8 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                />
              </svg>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">{t('page.title')}</h1>
          <p className="text-zinc-400">{t('page.subtitle')}</p>
        </div>

        {/* Form Card */}
        <div className="bg-zinc-800/50 rounded-2xl p-6 sm:p-8 border border-zinc-700/50">
          <FeedbackForm source="page" />
        </div>
      </main>
    </div>
  );
}

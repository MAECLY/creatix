'use client';

import { useTranslations } from 'next-intl';
import { useProfileContext } from '../ProfileLayoutClient';
import FormCard from '@/components/shared/forms/FormCard';

/**
 * Read-only account summary.
 * TODO(P3): name / avatar editing, email change and password reset through
 * Firebase Auth.
 */
export default function SettingsContent() {
  const t = useTranslations('profile');
  const { user, displayName } = useProfileContext();

  return (
    <div className="space-y-6">
      <FormCard title={t('settings.title')} description={t('settings.description')}>
        <dl className="space-y-4">
          <div>
            <dt className="block text-sm font-medium text-zinc-300 mb-2">{t('emailLabel')}</dt>
            <dd className="px-4 py-3 bg-zinc-700/50 border border-zinc-600 rounded-xl text-zinc-400">
              {user.email}
            </dd>
          </div>
          <div>
            <dt className="block text-sm font-medium text-zinc-300 mb-2">{t('fullNameLabel')}</dt>
            <dd className="px-4 py-3 bg-zinc-700/50 border border-zinc-600 rounded-xl text-zinc-400">
              {displayName}
            </dd>
          </div>
        </dl>
      </FormCard>
    </div>
  );
}

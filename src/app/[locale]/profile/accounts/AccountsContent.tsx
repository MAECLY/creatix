'use client';

import { useTranslations } from 'next-intl';
import FormCard from '@/components/shared/forms/FormCard';
import LinkedAccountsSection from '@/components/profile/LinkedAccountsSection';

export default function AccountsContent() {
  const t = useTranslations('profile.accounts');

  return (
    <div className="space-y-6">
      <FormCard
        title={t('title')}
        description={t('description')}
      >
        <LinkedAccountsSection />
      </FormCard>
    </div>
  );
}

'use client';

import { useTranslations } from 'next-intl';
import FormCard from '@/components/shared/forms/FormCard';
import { FeedbackForm } from '@/components/feedback';

export default function FeedbackContent() {
  const t = useTranslations('feedback');

  return (
    <div className="space-y-6">
      <FormCard
        title={t('settings.title')}
        description={t('settings.description')}
      >
        <FeedbackForm source="profile" />
      </FormCard>
    </div>
  );
}

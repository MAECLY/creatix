'use client';

import { AdsterraSocialBar, AdWrapper } from '@/components/ads';

export default function AdSocialBarWrapper() {
  const adKey = process.env.NEXT_PUBLIC_ADSTERRA_SOCIAL_KEY || '';

  if (!adKey) return null;

  return (
    <AdWrapper>
      <AdsterraSocialBar adKey={adKey} />
    </AdWrapper>
  );
}

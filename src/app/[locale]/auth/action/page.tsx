import { Suspense } from 'react';
import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import ActionHandler from './ActionHandler';

type Props = { params: Promise<{ locale: string }> };

export const metadata: Metadata = {
  title: 'Creatix YT',
  robots: { index: false, follow: false },
  // The URL carries a single-use action code: never leak it to other sites.
  referrer: 'no-referrer',
};

export default async function AuthActionPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense fallback={null}>
      <ActionHandler />
    </Suspense>
  );
}

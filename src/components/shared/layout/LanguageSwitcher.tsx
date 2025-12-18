'use client';

import { useLocale } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/routing';
import { useTransition } from 'react';

export default function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const switchLocale = () => {
    const newLocale = locale === 'es' ? 'en' : 'es';
    startTransition(() => {
      router.replace(pathname, { locale: newLocale });
    });
  };

  return (
    <button
      onClick={switchLocale}
      disabled={isPending}
      className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-xs sm:text-sm font-medium text-zinc-300 hover:text-zinc-100 transition-all disabled:opacity-50"
      title={locale === 'es' ? 'Switch to English' : 'Cambiar a Español'}
    >
      <span className="text-sm sm:text-base">{locale === 'es' ? '🇺🇸' : '🇪🇸'}</span>
      <span>{locale === 'es' ? 'EN' : 'ES'}</span>
    </button>
  );
}

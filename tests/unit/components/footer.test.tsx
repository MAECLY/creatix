// @vitest-environment jsdom
import type { ReactNode } from 'react';
import { cleanup, render, screen, within } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, describe, expect, it, vi } from 'vitest';
import en from '@/messages/en.json';
import es from '@/messages/es.json';
import { SOURCE_REPO_URL } from '@/config/site';

vi.mock('@/i18n/routing', () => ({
  Link: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));
vi.mock('@/components/shared/layout/Logo', () => ({ default: () => <span>Creatix YT</span> }));
vi.mock('@/components/shared/layout/LanguageSwitcher', () => ({ default: () => null }));

import Footer from '@/components/shared/layout/Footer';

afterEach(() => {
  cleanup();
});

const cases = [
  { locale: 'en', messages: en, label: 'Open source · AGPL-3.0' },
  { locale: 'es', messages: es, label: 'Código abierto · AGPL-3.0' },
] as const;

describe('Footer', () => {
  it.each(cases)('links to the source repository (AGPL §13) in $locale', ({ locale, messages, label }) => {
    render(
      <NextIntlClientProvider locale={locale} messages={messages}>
        <Footer />
      </NextIntlClientProvider>,
    );

    const link = screen.getByTestId('footer-source-link');
    expect(link).toHaveAttribute('href', SOURCE_REPO_URL);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
    expect(link).toHaveTextContent(label);
    expect(screen.getByRole('link', { name: label })).toBe(link);
  });

  it.each(cases)('links every legal page in $locale', ({ locale, messages }) => {
    render(
      <NextIntlClientProvider locale={locale} messages={messages}>
        <Footer />
      </NextIntlClientProvider>,
    );

    const legal = within(screen.getByRole('navigation', { name: messages.footer.navLegal }));
    for (const path of ['/privacy', '/terms', '/cookies']) {
      expect(legal.getAllByRole('link').some((a) => a.getAttribute('href') === path), path).toBe(true);
    }
    expect(screen.getByRole('link', { name: messages.footer.openSource })).toHaveAttribute('href', '/open-source');
  });
});

describe('SOURCE_REPO_URL', () => {
  it('points at the public MAECLY repository', () => {
    expect(SOURCE_REPO_URL).toBe('https://github.com/MAECLY/creatix');
  });
});

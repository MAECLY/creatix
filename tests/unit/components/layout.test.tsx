// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const replace = vi.fn();
let currentLocale = 'es';

vi.mock('next-intl', () => ({
  useLocale: () => currentLocale,
}));

vi.mock('@/i18n/routing', () => ({
  useRouter: () => ({ replace }),
  usePathname: () => '/tools/thumbnail-previewer',
}));

import LanguageSwitcher from '@/components/shared/layout/LanguageSwitcher';
import StatsCard from '@/components/home/analytics/StatsCard';

beforeEach(() => {
  replace.mockReset();
});

afterEach(() => {
  cleanup();
});

describe('LanguageSwitcher', () => {
  it('offers English from Spanish and keeps the current path', () => {
    currentLocale = 'es';
    render(<LanguageSwitcher />);
    const button = screen.getByRole('button', { name: /EN/ });
    expect(button).toHaveAttribute('title', 'Switch to English');

    fireEvent.click(button);
    expect(replace).toHaveBeenCalledWith('/tools/thumbnail-previewer', { locale: 'en' });
  });

  it('offers Spanish from English', () => {
    currentLocale = 'en';
    render(<LanguageSwitcher />);
    const button = screen.getByRole('button', { name: /ES/ });
    expect(button).toHaveAttribute('title', 'Cambiar a Español');

    fireEvent.click(button);
    expect(replace).toHaveBeenCalledWith('/tools/thumbnail-previewer', { locale: 'es' });
  });
});

describe('StatsCard', () => {
  it('renders title, value and optional subtitle/icon', () => {
    render(<StatsCard title="Total views" value="1.5M" subtitle="all time" icon={<svg data-testid="icon" />} />);
    expect(screen.getByText('Total views')).toBeInTheDocument();
    expect(screen.getByText('1.5M')).toBeInTheDocument();
    expect(screen.getByText('all time')).toBeInTheDocument();
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('omits the subtitle when not provided', () => {
    const { container } = render(<StatsCard title="Videos" value={42} />);
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(container.querySelectorAll('p')).toHaveLength(2);
  });
});

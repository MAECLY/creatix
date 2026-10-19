// @vitest-environment jsdom
import type { ReactNode } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, describe, expect, it, vi } from 'vitest';
import en from '@/messages/en.json';
import es from '@/messages/es.json';

vi.mock('next/image', () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

import ChannelBanner from '@/components/home/analytics/ChannelBanner';
import VideoTable from '@/components/home/analytics/VideoTable';
import SearchResultMockup from '@/components/tools/thumbnail-previewer/SearchResultMockup';

afterEach(() => {
  cleanup();
});

const plain = (s: string | null | undefined) => (s ?? '').replace(/[  ]/g, ' ');

function renderIn(locale: 'es' | 'en', ui: ReactNode) {
  return render(
    <NextIntlClientProvider locale={locale} messages={locale === 'es' ? es : en} timeZone="UTC">
      {ui}
    </NextIntlClientProvider>,
  );
}

const channel = { id: 'UC1', title: 'Fixture', subscriberCount: 12345, videoCount: 2, viewCount: 1234567 };

describe('analyzer channel header', () => {
  it('renders English suffixes and English number format on /en', () => {
    renderIn('en', <ChannelBanner channel={channel} isAuthenticated isBookmarked={false} onToggleBookmark={async () => true} />);
    expect(plain(screen.getByTestId('channel-summary').textContent)).toBe('12.3K subscribers • 2 videos • 1.23M total views');
    expect(screen.getByText('Save')).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/suscriptores|vistas|Guardar/);
  });

  it('renders Spanish suffixes and Spanish number format on /es', () => {
    renderIn('es', <ChannelBanner channel={channel} isAuthenticated isBookmarked onToggleBookmark={async () => true} />);
    expect(plain(screen.getByTestId('channel-summary').textContent)).toBe('12,3 mil suscriptores • 2 videos • 1,23 M vistas totales');
    expect(screen.getByText('Guardado')).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/subscribers|total views/);
  });
});

describe('analyzer video table', () => {
  const videos = [
    { id: 'v1', title: 'First', publishedAt: '2026-03-15T12:00:00Z', viewCount: 1500, likeCount: 1, commentCount: 1, durationSeconds: 90, duration: 'PT1M30S', thumbnailUrl: '' },
  ] as unknown as Parameters<typeof VideoTable>[0]['videos'];

  it('is fully English on /en', () => {
    renderIn('en', <VideoTable videos={videos} />);
    expect(screen.getByText('All Videos (1)')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Search by title...')).toBeInTheDocument();
    expect(document.body.textContent).toContain('1.5K views');
    expect(document.body.textContent).toContain('Mar');
    expect(document.body.textContent).not.toMatch(/Vistas|Fecha|Titulo|Duracion|Todos los Videos/);
  });
});

describe('thumbnail previewer search mockup', () => {
  const metaTexts = () =>
    ['mockup-meta-mobile', 'mockup-meta-desktop', 'mockup-meta-feed'].map((id) => plain(screen.getByTestId(id).textContent));

  it.each([
    ['en', '1.2M views', '2 days ago', /\b(views views|ago ago)\b/],
    ['es', '1,2 M vistas', 'hace 2 días', /\b(vistas vistas|hace hace)\b/],
  ] as const)('default cards in %s add each suffix exactly once', (locale, views, ago, doubled) => {
    renderIn(locale, <SearchResultMockup thumbnailUrl="/t.jpg" comparisons={[]} onAddComparison={() => {}} onRemoveComparison={() => {}} />);
    for (const text of metaTexts()) {
      expect(text).toContain(`${views} • ${ago}`);
      expect(text).not.toMatch(doubled);
    }
  });

  it('custom values get the same suffix on every card', () => {
    renderIn('en', <SearchResultMockup thumbnailUrl="/t.jpg" comparisons={[]} onAddComparison={() => {}} onRemoveComparison={() => {}} />);
    fireEvent.change(screen.getByLabelText('Views (number)'), { target: { value: '45000' } });
    fireEvent.change(screen.getByLabelText('Uploaded (time ago)'), { target: { value: '3 weeks' } });
    for (const text of metaTexts()) expect(text).toContain('45K views • 3 weeks ago');

    // Typing the suffix by habit never doubles it.
    fireEvent.change(screen.getByLabelText('Views (number)'), { target: { value: '2M views' } });
    fireEvent.change(screen.getByLabelText('Uploaded (time ago)'), { target: { value: '1 hour ago' } });
    for (const text of metaTexts()) expect(text).toContain('2M views • 1 hour ago');
  });
});

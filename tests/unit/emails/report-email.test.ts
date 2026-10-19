import { describe, expect, it } from 'vitest';
import { renderReportEmail, type ReportEmailInput } from '@/emails/report';
import en from '@/messages/en.json';
import es from '@/messages/es.json';
import { renderUnsubscribePage } from '@/server/reports/unsubscribePage';

const base: ReportEmailInput = {
  locale: 'en',
  frequency: 'weekly',
  channel: { id: 'UCcreatixFixture000000001', title: 'Creatix <Fixture> & Co' },
  stats: { subscriberCount: 12345, viewCount: 67890, videoCount: 42 },
  deltas: { subscriberCount: 120, viewCount: -5, videoCount: 0 },
  previousAt: '2026-10-12T14:00:00.000Z',
  topVideos: [
    { id: 'vid2', title: 'Second <b>video</b>', viewCount: 2000 },
    { id: 'vid1', title: 'First video', viewCount: 1000 },
  ],
  analyzeUrl: 'https://creatix.example/en/tools/channel-analyzer?url=https%3A%2F%2Fwww.youtube.com%2Fchannel%2FUCcreatixFixture000000001',
  unsubscribeUrl: 'https://creatix.example/api/reports/unsubscribe?token=abc&lang=en',
  manageUrl: 'https://creatix.example/en/profile/reports',
};

describe('report email', () => {
  it('renders the English weekly report with stats, deltas, videos and links', () => {
    const email = renderReportEmail(base);
    expect(email.subject).toBe('Your weekly report for Creatix <Fixture> & Co');
    expect(email.html).toContain('<html lang="en">');
    expect(email.html).toContain('12,345');
    expect(email.html).toContain('+120');
    expect(email.html).toContain('−5');
    expect(email.html).toContain(en.emails.report.noChange);
    expect(email.html).toContain(en.emails.report.topVideosTitle);
    expect(email.html).toContain('https://www.youtube.com/watch?v=vid2');
    expect(email.html).toContain(en.emails.report.unsubscribe);
    expect(email.html).toContain('https://creatix.example/api/reports/unsubscribe?token=abc&amp;lang=en');
    expect(email.html).toContain('https://creatix.example/en/profile/reports');
    expect(email.html).toContain(en.emails.report.dataSource);
    expect(email.text).toContain('Subscribers: 12,345 (+120)');
    expect(email.text).toContain('https://creatix.example/api/reports/unsubscribe?token=abc&lang=en');
  });

  it('escapes every interpolated value', () => {
    const email = renderReportEmail(base);
    expect(email.html).not.toContain('<Fixture>');
    expect(email.html).toContain('Creatix &lt;Fixture&gt; &amp; Co');
    expect(email.html).not.toContain('<b>video</b>');
  });

  it('renders the Spanish monthly report with current values only when the snapshot was too old', () => {
    const email = renderReportEmail({ ...base, locale: 'es', frequency: 'monthly', deltas: null, noDeltaReason: 'retention' });
    expect(email.subject).toBe('Tu informe mensual de Creatix <Fixture> & Co');
    expect(email.html).toContain('<html lang="es">');
    expect(email.html).toContain('12.345');
    expect(email.html).toContain(es.emails.report.retentionNote);
    expect(email.html).toContain(es.emails.report.whyMonthly);
    expect(email.html).not.toContain('+120');
    expect(email.text).toContain(es.emails.report.retentionNote);
  });

  it('explains that changes start with the next report on the first one, and shows hidden subscribers', () => {
    const email = renderReportEmail({
      ...base,
      deltas: null,
      noDeltaReason: 'first',
      stats: { ...base.stats, subscriberCount: null },
      topVideos: [],
    });
    expect(email.html).toContain(en.emails.report.firstReport);
    expect(email.html).toContain(en.emails.report.hidden);
    expect(email.html).toContain(en.emails.report.topVideosEmpty);
  });
});

describe('unsubscribe page', () => {
  it('asks for confirmation with a POST form (GET changes nothing)', () => {
    const html = renderUnsubscribePage({ kind: 'confirm', channel: 'A <b>', token: 't'.repeat(43) }, 'es', 'https://x.example');
    expect(html).toContain('method="post"');
    expect(html).toContain(`token=${'t'.repeat(43)}`);
    expect(html).toContain(es.emails.unsubscribe.confirmButton);
    expect(html).toContain('A &lt;b&gt;');
    expect(html).toContain('noindex');
  });

  it('renders the done and invalid states in English', () => {
    expect(renderUnsubscribePage({ kind: 'done', channel: 'Chan' }, 'en', 'https://x.example')).toContain(en.emails.unsubscribe.doneTitle);
    expect(renderUnsubscribePage({ kind: 'invalid' }, 'en', 'https://x.example')).toContain(en.emails.unsubscribe.invalidTitle);
  });
});

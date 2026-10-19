import en from '@/messages/en.json';
import es from '@/messages/es.json';
import { escapeHtml, type EmailLocale, type RenderedEmail } from './auth';

/**
 * Branded scheduled report email (es/en), same look as the auth emails in
 * `./auth.ts`. Copy lives in `src/messages/{locale}.json` under
 * `emails.report`. Inline-styled HTML only; every interpolated value is
 * HTML-escaped.
 */

const MESSAGES = { es: es.emails, en: en.emails } as const;

export interface ReportStatsInput {
  subscriberCount: number | null;
  viewCount: number;
  videoCount: number;
}

export interface ReportEmailInput {
  locale: EmailLocale;
  frequency: 'weekly' | 'monthly';
  channel: { id: string; title: string };
  stats: ReportStatsInput;
  /** Changes since the previous report, `null` when there is no usable snapshot. */
  deltas: { subscriberCount: number | null; viewCount: number; videoCount: number } | null;
  /** Why there are no deltas: first report, or the previous snapshot was over 30 days old. */
  noDeltaReason?: 'first' | 'retention';
  /** ISO date of the previous report, shown with the deltas. */
  previousAt?: string | null;
  topVideos: Array<{ id: string; title: string; viewCount: number }>;
  analyzeUrl: string;
  unsubscribeUrl: string;
  manageUrl: string;
}

function interpolate(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}

function formatNumber(value: number, locale: EmailLocale): string {
  return new Intl.NumberFormat(locale === 'es' ? 'es-ES' : 'en-US').format(value);
}

function formatDelta(value: number | null, locale: EmailLocale, noChange: string): { text: string; color: string } {
  if (value === null) return { text: '', color: '#a1a1aa' };
  if (value === 0) return { text: noChange, color: '#a1a1aa' };
  const sign = value > 0 ? '+' : '−';
  return { text: `${sign}${formatNumber(Math.abs(value), locale)}`, color: value > 0 ? '#4ade80' : '#f87171' };
}

function formatDate(iso: string, locale: EmailLocale): string {
  return new Intl.DateTimeFormat(locale === 'es' ? 'es-ES' : 'en-US', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(iso));
}

export function renderReportEmail(input: ReportEmailInput): RenderedEmail {
  const { locale } = input;
  const m = MESSAGES[locale].report;
  const footer = MESSAGES[locale].footer;
  const weekly = input.frequency === 'weekly';
  const channel = input.channel.title;

  const subject = interpolate(weekly ? m.subjectWeekly : m.subjectMonthly, { channel });
  const heading = weekly ? m.headingWeekly : m.headingMonthly;
  const intro =
    input.deltas && input.previousAt
      ? interpolate(m.introDeltas, { channel, date: formatDate(input.previousAt, locale) })
      : interpolate(m.introCurrent, { channel });
  const note = input.deltas ? null : input.noDeltaReason === 'retention' ? m.retentionNote : m.firstReport;

  const rows = [
    {
      label: m.subscribers,
      value: input.stats.subscriberCount === null ? m.hidden : formatNumber(input.stats.subscriberCount, locale),
      delta: formatDelta(input.deltas ? input.deltas.subscriberCount : null, locale, m.noChange),
    },
    {
      label: m.views,
      value: formatNumber(input.stats.viewCount, locale),
      delta: formatDelta(input.deltas ? input.deltas.viewCount : null, locale, m.noChange),
    },
    {
      label: m.videos,
      value: formatNumber(input.stats.videoCount, locale),
      delta: formatDelta(input.deltas ? input.deltas.videoCount : null, locale, m.noChange),
    },
  ];

  const statCells = rows
    .map(
      (row) => `<td width="33%" style="padding:12px 8px;text-align:center;background-color:#27272a;border-radius:12px;">
<p style="margin:0 0 4px;font-size:12px;color:#a1a1aa;text-transform:uppercase;letter-spacing:0.4px;">${escapeHtml(row.label)}</p>
<p style="margin:0;font-size:20px;font-weight:700;color:#fafafa;">${escapeHtml(row.value)}</p>
${row.delta.text ? `<p style="margin:4px 0 0;font-size:13px;font-weight:600;color:${row.delta.color};">${escapeHtml(row.delta.text)}</p>` : ''}
</td>`,
    )
    .join('<td width="8" style="width:8px;"></td>');

  const videosHtml = input.topVideos.length
    ? input.topVideos
        .map((video) => {
          const url = escapeHtml(`https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}`);
          return `<tr><td style="padding:10px 0;border-bottom:1px solid #27272a;">
<a href="${url}" style="font-size:14px;color:#22d3ee;text-decoration:none;">${escapeHtml(video.title)}</a>
<p style="margin:2px 0 0;font-size:12px;color:#a1a1aa;">${escapeHtml(interpolate(m.videoViews, { views: formatNumber(video.viewCount, locale) }))}</p>
</td></tr>`;
        })
        .join('')
    : `<tr><td style="padding:8px 0;font-size:13px;color:#a1a1aa;">${escapeHtml(m.topVideosEmpty)}</td></tr>`;

  const analyze = escapeHtml(input.analyzeUrl);
  const unsubscribe = escapeHtml(input.unsubscribeUrl);
  const manage = escapeHtml(input.manageUrl);
  const why = weekly ? m.whyWeekly : m.whyMonthly;

  const html = `<!DOCTYPE html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="dark light">
<title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#09090b;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(interpolate(m.preheader, { channel }))}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#09090b;padding:32px 16px;">
<tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;">
<tr><td style="background:linear-gradient(135deg,#0891b2 0%,#3b82f6 50%,#8b5cf6 100%);border-radius:16px 16px 0 0;padding:28px 32px;text-align:center;">
<p style="margin:0;font-size:22px;font-weight:700;color:#ffffff;letter-spacing:0.3px;">Creatix YT</p>
<p style="margin:6px 0 0;font-size:14px;color:rgba(255,255,255,0.85);">${escapeHtml(heading)}</p>
</td></tr>
<tr><td style="background-color:#18181b;padding:32px;border:1px solid #27272a;border-top:none;">
<h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#fafafa;">${escapeHtml(channel)}</h1>
<p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#e4e4e7;">${escapeHtml(intro)}</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 16px;"><tr>${statCells}</tr></table>
${note ? `<p style="margin:0 0 20px;font-size:13px;line-height:1.5;color:#a1a1aa;">${escapeHtml(note)}</p>` : ''}
<h2 style="margin:24px 0 4px;font-size:16px;font-weight:700;color:#fafafa;">${escapeHtml(m.topVideosTitle)}</h2>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0">${videosHtml}</table>
<table role="presentation" cellspacing="0" cellpadding="0" style="margin:28px 0 16px;"><tr><td style="border-radius:12px;background:linear-gradient(90deg,#06b6d4,#2563eb);">
<a href="${analyze}" style="display:inline-block;padding:14px 28px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:12px;">${escapeHtml(m.button)}</a>
</td></tr></table>
<p style="margin:0 0 6px;font-size:13px;color:#a1a1aa;">${escapeHtml(m.fallback)}</p>
<p style="margin:0 0 24px;font-size:12px;word-break:break-all;"><a href="${analyze}" style="color:#22d3ee;">${analyze}</a></p>
<p style="margin:0 0 8px;font-size:12px;line-height:1.5;color:#71717a;">${escapeHtml(m.dataSource)}</p>
<p style="margin:0 0 8px;font-size:12px;line-height:1.5;color:#71717a;">${escapeHtml(why)}</p>
<p style="margin:0;font-size:12px;"><a href="${unsubscribe}" style="color:#a1a1aa;">${escapeHtml(m.unsubscribe)}</a> · <a href="${manage}" style="color:#a1a1aa;">${escapeHtml(m.manage)}</a></p>
</td></tr>
<tr><td style="background-color:#18181b;border-radius:0 0 16px 16px;padding:20px 32px;text-align:center;border:1px solid #27272a;border-top:none;">
<p style="margin:0;font-size:12px;color:#71717a;">${escapeHtml(footer)}</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  const statLine = (row: (typeof rows)[number]) => `${row.label}: ${row.value}${row.delta.text ? ` (${row.delta.text})` : ''}`;
  const text = [
    `${heading}: ${channel}`,
    '',
    intro,
    '',
    ...rows.map(statLine),
    ...(note ? ['', note] : []),
    '',
    `${m.topVideosTitle}:`,
    ...(input.topVideos.length
      ? input.topVideos.map(
          (v) =>
            `- ${v.title} (${interpolate(m.videoViews, { views: formatNumber(v.viewCount, locale) })}): https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}`,
        )
      : [m.topVideosEmpty]),
    '',
    `${m.button}: ${input.analyzeUrl}`,
    '',
    m.dataSource,
    why,
    `${m.unsubscribe}: ${input.unsubscribeUrl}`,
    `${m.manage}: ${input.manageUrl}`,
    '',
    `-- ${footer}`,
  ].join('\n');

  return { subject, html, text };
}

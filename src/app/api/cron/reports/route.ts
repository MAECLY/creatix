import { checkCronAuth } from '@/server/cron';
import { runReportCron } from '@/server/reports/cron';

/**
 * GET /api/cron/reports — daily Vercel Cron job (`vercel.json`), protected by
 * `Authorization: Bearer ${CRON_SECRET}`. Sends the due report emails up to
 * the remaining report budget and defers the rest to the next day. See
 * `src/server/reports/cron.ts`.
 */

export const dynamic = 'force-dynamic';
export const maxDuration = 120;

export async function GET(request: Request) {
  const denied = checkCronAuth(request);
  if (denied) return denied;

  try {
    const summary = await runReportCron();
    console.info('[cron:reports]', JSON.stringify(summary));
    return Response.json({ ok: true, ...summary }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('[cron:reports] failed:', error instanceof Error ? error.message : error);
    return Response.json({ ok: false, error: 'reports_failed' }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}

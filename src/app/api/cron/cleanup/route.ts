import { checkCronAuth } from '@/server/cron';
import { runCleanup } from '@/server/reports/cleanup';

/**
 * GET /api/cron/cleanup — daily Vercel Cron job (`vercel.json`), protected by
 * `Authorization: Bearer ${CRON_SECRET}`. Deletes expired `usage` and
 * `channelHandleCache` documents and report snapshots older than 30 days
 * (Spark has no TTL policies). See `src/server/reports/cleanup.ts`.
 */

export const dynamic = 'force-dynamic';
export const maxDuration = 120;

export async function GET(request: Request) {
  const denied = checkCronAuth(request);
  if (denied) return denied;

  const summary = await runCleanup();
  console.info('[cron:cleanup]', JSON.stringify(summary));
  const ok = summary.errors.length === 0;
  return Response.json({ ok, ...summary }, { status: ok ? 200 : 500, headers: { 'Cache-Control': 'no-store' } });
}

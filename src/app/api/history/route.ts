import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/server/auth/session';
import { history } from '@/server/data';
import type { ChannelData } from '@/types/history';

/**
 * Signed-in user's search history and bookmarks.
 *
 *   GET    /api/history?limit=N          list (newest first)
 *   POST   /api/history   {channel...}   add or refresh a channel
 *   PATCH  /api/history   {id}           toggle bookmark
 *   DELETE /api/history?id=X             delete one entry
 *   DELETE /api/history                  clear all
 */

const unauthorized = () => NextResponse.json({ error: 'unauthorized' }, { status: 401 });

function parseChannel(body: unknown): ChannelData | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  const str = (v: unknown, max: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null);
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

  const channelId = str(b.channel_id, 64);
  const title = str(b.channel_title, 200);
  const searchUrl = str(b.search_url, 500);
  if (!channelId || !title || !searchUrl) return null;

  return {
    channel_id: channelId,
    channel_title: title,
    channel_thumbnail_url: str(b.channel_thumbnail_url, 500),
    subscriber_count: num(b.subscriber_count),
    video_count: num(b.video_count),
    search_url: searchUrl,
  };
}

export async function GET(request: NextRequest) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();

  const limitParam = Number(request.nextUrl.searchParams.get('limit'));
  const limit = Number.isInteger(limitParam) && limitParam > 0 ? Math.min(limitParam, 100) : undefined;
  return NextResponse.json({ history: await history.list(user.uid, { limit }) });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();

  const channel = parseChannel(await request.json().catch(() => null));
  if (!channel) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });

  return NextResponse.json({ entry: await history.upsert(user.uid, channel) });
}

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();

  const body = (await request.json().catch(() => null)) as { id?: unknown } | null;
  if (typeof body?.id !== 'string') return NextResponse.json({ error: 'invalid_body' }, { status: 400 });

  const entry = await history.toggleBookmark(user.uid, body.id);
  return entry ? NextResponse.json({ entry }) : NextResponse.json({ error: 'not_found' }, { status: 404 });
}

export async function DELETE(request: NextRequest) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();

  const id = request.nextUrl.searchParams.get('id');
  if (id) {
    const deleted = await history.delete(user.uid, id);
    return deleted ? NextResponse.json({ success: true }) : NextResponse.json({ error: 'not_found' }, { status: 404 });
  }

  await history.clear(user.uid);
  return NextResponse.json({ success: true });
}

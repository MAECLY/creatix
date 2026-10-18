import { NextRequest, NextResponse } from 'next/server';
import { checkCsrf } from '@/server/auth/csrf';
import { getCurrentUser } from '@/server/auth/session';
import { history } from '@/server/data';
import { historyListLimit, isValidHistoryId } from '@/server/data/history';
import type { ChannelData } from '@/types/history';

/**
 * Signed-in user's search history and bookmarks (`users/{uid}/history`).
 *
 *   GET    /api/history?limit=N          newest 50 plus every bookmark, newest first
 *   POST   /api/history   {channel...}   add or refresh a channel
 *   PATCH  /api/history   {id}           toggle bookmark
 *   DELETE /api/history?id=X             delete one entry
 *   DELETE /api/history                  clear all
 *
 * Every mutation passes the CSRF guard (same origin, JSON, double-submit
 * token) and verifies the session cookie without the cache. The uid always
 * comes from the cookie, so one user can never reach another user's entries.
 */

const NO_STORE = { 'Cache-Control': 'no-store' } as const;
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: NO_STORE });
const unauthorized = () => json({ error: 'unauthorized' }, 401);

function parseChannel(body: unknown): ChannelData | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  const str = (v: unknown, max: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null);

  const channelId = str(b.channel_id, 64);
  const title = str(b.channel_title, 200);
  const searchUrl = str(b.search_url, 500);
  if (!channelId || !isValidHistoryId(channelId) || !title || !searchUrl) return null;

  const thumbnail = str(b.channel_thumbnail_url, 500);
  return {
    channel_id: channelId,
    channel_title: title,
    // Only https thumbnails are kept; anything else is dropped.
    channel_thumbnail_url: thumbnail && /^https:\/\//i.test(thumbnail) ? thumbnail : null,
    search_url: searchUrl,
  };
}

/** CSRF guard first (cheap, no Firebase call), then a fresh session check. */
async function authorizeMutation(request: NextRequest) {
  const csrfError = checkCsrf(request);
  if (csrfError) return { error: csrfError, user: null } as const;
  const user = await getCurrentUser(request);
  if (!user) return { error: unauthorized(), user: null } as const;
  return { error: null, user } as const;
}

function storeError(action: string, error: unknown) {
  console.error(`[history] ${action} failed:`, (error as Error)?.message ?? error);
  return json({ error: 'history_unavailable' }, 503);
}

export async function GET(request: NextRequest) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();

  const limitParam = Number(request.nextUrl.searchParams.get('limit'));
  try {
    return json({ history: await history.list(user.uid, { limit: historyListLimit(limitParam) }) });
  } catch (error) {
    return storeError('list', error);
  }
}

export async function POST(request: NextRequest) {
  const { error, user } = await authorizeMutation(request);
  if (error) return error;

  const channel = parseChannel(await request.json().catch(() => null));
  if (!channel) return json({ error: 'invalid_body' }, 400);

  try {
    return json({ entry: await history.upsert(user.uid, channel) });
  } catch (err) {
    return storeError('upsert', err);
  }
}

export async function PATCH(request: NextRequest) {
  const { error, user } = await authorizeMutation(request);
  if (error) return error;

  const body = (await request.json().catch(() => null)) as { id?: unknown } | null;
  if (typeof body?.id !== 'string' || !isValidHistoryId(body.id)) return json({ error: 'invalid_body' }, 400);

  try {
    const entry = await history.toggleBookmark(user.uid, body.id);
    return entry ? json({ entry }) : json({ error: 'not_found' }, 404);
  } catch (err) {
    return storeError('bookmark', err);
  }
}

export async function DELETE(request: NextRequest) {
  const { error, user } = await authorizeMutation(request);
  if (error) return error;

  const id = request.nextUrl.searchParams.get('id');
  try {
    if (id !== null) {
      if (!isValidHistoryId(id)) return json({ error: 'not_found' }, 404);
      const deleted = await history.delete(user.uid, id);
      return deleted ? json({ success: true }) : json({ error: 'not_found' }, 404);
    }
    await history.clear(user.uid);
    return json({ success: true });
  } catch (err) {
    return storeError('delete', err);
  }
}

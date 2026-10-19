import { NextResponse } from 'next/server';

/**
 * Shared error answers for the YouTube JSON routes, so they never leak raw
 * JavaScript exceptions (`t.match is not a function`) or upstream YouTube
 * messages to the client. Every answer has a readable `error` (shown by the
 * tools as is) and a stable `code`.
 */

/** Messages our own code throws for a missing channel; safe to show. */
const NOT_FOUND_MESSAGES = new Set(['Channel not found', 'Could not find uploads playlist']);

export const INVALID_BODY_MESSAGE = 'Invalid request body';
export const YOUTUBE_UNAVAILABLE_MESSAGE = 'YouTube request failed. Try again later.';

/** Parses a JSON object body; `null` for malformed JSON, `null`, arrays or primitives. */
export async function readJsonObject(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    return body && typeof body === 'object' && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** 400 `invalid_body`. `extra` adds fields some clients expect (e.g. `success: false`). */
export function invalidBody(extra: Record<string, unknown> = {}): NextResponse {
  return NextResponse.json({ ...extra, error: INVALID_BODY_MESSAGE, code: 'invalid_body' }, { status: 400 });
}

/**
 * Maps a thrown error to a fixed answer: 404 `not_found` for our own
 * "channel not found" errors, otherwise 502 `youtube_unavailable`. The real
 * message is only logged server side.
 */
export function youtubeErrorResponse(
  error: unknown,
  logLabel: string,
  extra: Record<string, unknown> = {},
): NextResponse {
  const message = error instanceof Error ? error.message : String(error);
  if (NOT_FOUND_MESSAGES.has(message)) {
    return NextResponse.json({ ...extra, error: message, code: 'not_found' }, { status: 404 });
  }
  console.error(`${logLabel}:`, message);
  return NextResponse.json(
    { ...extra, error: YOUTUBE_UNAVAILABLE_MESSAGE, code: 'youtube_unavailable' },
    { status: 502 },
  );
}

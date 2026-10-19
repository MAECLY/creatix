import { getDailyAnalysisLimit, getDailyApiLimit } from '@/config/limits';
import { getCurrentUser } from '@/server/auth/session';
import {
  DataBackendMisconfiguredError,
  resolveDataBackend,
  usage,
  type UsageBucket,
  type UsageSubject,
} from '@/server/data';
import type { Env } from '@/server/firebase/env';
import { getClientIp } from '@/server/request';

/**
 * Who a request is counted against: the signed-in uid, otherwise the client
 * IP. `null` when neither is known (local development), which is not limited.
 */
export async function resolveUsageSubject(
  headers: Headers,
): Promise<{ subject: UsageSubject | null; isAuthenticated: boolean }> {
  const user = await getCurrentUser(headers);
  if (user) return { subject: { kind: 'uid', id: user.uid }, isAuthenticated: true };
  const ip = getClientIp(headers);
  return { subject: ip ? { kind: 'ip', id: ip } : null, isAuthenticated: false };
}

export function getDailyLimit(bucket: UsageBucket, isAuthenticated: boolean): number {
  return bucket === 'analysis' ? getDailyAnalysisLimit(isAuthenticated) : getDailyApiLimit(isAuthenticated);
}

export interface DailyLimitCheck {
  /** A 429 response to return as is, or `null` when the request may proceed. */
  response: Response | null;
  /** Gives the unit back; call it when the request ends up failing. */
  release: () => Promise<void>;
}

const noop = async () => {};

/** 503 answered when the usage store cannot count the request. */
export function serviceUnavailable(): Response {
  return Response.json(
    { error: 'service_unavailable', message: 'Service temporarily unavailable. Try again in a few minutes.' },
    { status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '60' } },
  );
}

/**
 * Whether a usage store failure may let the request through. Only local
 * development on the per-process memory store fails open; on Vercel, in a
 * production build, or with Firestore (emulator included) the limit fails
 * closed, so a broken or unreachable store cannot unlock the shared YouTube
 * quota. A `DataBackendMisconfiguredError` always fails closed.
 */
export function usageFailsOpen(error: unknown, env: Env = process.env): boolean {
  if (error instanceof DataBackendMisconfiguredError) return false;
  if (env.VERCEL || env.NODE_ENV === 'production') return false;
  return resolveDataBackend(env) === 'memory';
}

/**
 * Counts one request against the subject's daily `bucket` allowance. The
 * limit protects the shared YouTube API quota: when the usage store fails the
 * request is refused with 503 `service_unavailable` (see `usageFailsOpen`).
 */
export async function enforceDailyLimit(request: Request, bucket: UsageBucket): Promise<DailyLimitCheck> {
  const { subject, isAuthenticated } = await resolveUsageSubject(request.headers);
  if (!subject) return { response: null, release: noop };

  const limit = getDailyLimit(bucket, isAuthenticated);
  try {
    const result = await usage.checkAndIncrement(subject, limit, bucket);
    if (!result.allowed) {
      const message = isAuthenticated
        ? 'Daily limit reached. Try again tomorrow.'
        : 'Daily limit reached. Sign in to get more requests per day.';
      return {
        response: Response.json(
          { error: isAuthenticated ? 'daily_limit_reached' : 'limit_reached', message, limit },
          { status: 429 },
        ),
        release: noop,
      };
    }
  } catch (error) {
    if (usageFailsOpen(error)) {
      console.warn('[usage] checkAndIncrement failed (local memory store, not limited):', error);
      return { response: null, release: noop };
    }
    console.error('[usage] checkAndIncrement failed; refusing the request:', error instanceof Error ? error.message : error);
    return { response: serviceUnavailable(), release: noop };
  }

  return {
    response: null,
    release: async () => {
      try {
        await usage.release(subject, bucket);
      } catch (error) {
        console.error('[usage] release failed:', error);
      }
    },
  };
}

/**
 * Wraps a JSON route handler with the daily `bucket` limit. A handler that
 * throws or answers with an error status (other than 429) gets its unit back,
 * so bad input or YouTube errors do not use up the allowance.
 */
export function withDailyLimit<R extends Request>(
  bucket: UsageBucket,
  handler: (request: R) => Promise<Response>,
) {
  return async (request: R): Promise<Response> => {
    const { response, release } = await enforceDailyLimit(request, bucket);
    if (response) return response;
    try {
      const result = await handler(request);
      if (result.status >= 400) await release();
      return result;
    } catch (error) {
      await release();
      throw error;
    }
  };
}

/**
 * Maps the machine-readable error codes our API routes answer with to keys of
 * the `errors` messages namespace, so the UI shows a translated message
 * instead of the server's English `message`.
 *
 * - 503 `service_unavailable`: the usage store could not count the request
 *   (fail closed, see `src/server/usageLimit.ts`)
 * - 429 `daily_limit_reached`: a signed-in user is over the daily limit
 */
export type ApiErrorMessageKey = 'serviceUnavailable' | 'dailyLimitReached';

export function apiErrorMessageKey(status: number, body: unknown): ApiErrorMessageKey | null {
  const code = body && typeof body === 'object' ? (body as { error?: unknown }).error : undefined;
  if (status === 503 && code === 'service_unavailable') return 'serviceUnavailable';
  if (status === 429 && code === 'daily_limit_reached') return 'dailyLimitReached';
  return null;
}

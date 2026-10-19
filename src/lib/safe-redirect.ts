const BASE = 'http://creatix.invalid';

/**
 * Returns `value` when it is a same-origin relative path (e.g. `/tools?x=1`),
 * otherwise `fallback`. Used for `?redirectTo=` after sign-in so the query
 * string cannot send users to another site (open redirect).
 *
 * Rejected: absolute URLs and schemes (`https://evil`, `javascript:`),
 * protocol-relative paths (`//evil`, `/\evil`), any backslash, and control or
 * whitespace characters that browsers strip (`/\t/evil` becomes `//evil`).
 *
 * The normalized output is checked too: dot segments can collapse into a
 * protocol-relative path (`/.//evil`, `/a/..//evil` and `/%2e//evil` all
 * normalize to `//evil`), which the browser would treat as another host.
 */
export function safeRedirectPath(value: string | null | undefined, fallback = '/'): string {
  if (typeof value !== 'string' || value.length === 0) return fallback;
  if (!value.startsWith('/') || value.startsWith('//')) return fallback;
  if (/[\\\s\u0000-\u001f\u007f]/.test(value)) return fallback;

  try {
    const url = new URL(value, BASE);
    if (url.origin !== BASE) return fallback;
    const result = `${url.pathname}${url.search}${url.hash}`;
    if (!result.startsWith('/') || result.startsWith('//') || result.includes('\\')) return fallback;
    return result;
  } catch {
    return fallback;
  }
}

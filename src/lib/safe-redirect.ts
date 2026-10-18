const BASE = 'http://creatix.invalid';

/**
 * Returns `value` when it is a same-origin relative path (e.g. `/tools?x=1`),
 * otherwise `fallback`. Used for `?redirectTo=` after sign-in so the query
 * string cannot send users to another site (open redirect).
 *
 * Rejected: absolute URLs and schemes (`https://evil`, `javascript:`),
 * protocol-relative paths (`//evil`, `/\evil`), any backslash, and control or
 * whitespace characters that browsers strip (`/\t/evil` becomes `//evil`).
 */
export function safeRedirectPath(value: string | null | undefined, fallback = '/'): string {
  if (typeof value !== 'string' || value.length === 0) return fallback;
  if (!value.startsWith('/') || value.startsWith('//')) return fallback;
  // eslint-disable-next-line no-control-regex
  if (/[\\\s\u0000-\u001f\u007f]/.test(value)) return fallback;

  try {
    const url = new URL(value, BASE);
    if (url.origin !== BASE) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

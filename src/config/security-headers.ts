/**
 * Security headers sent on every page and API response (`next.config.ts`).
 *
 * - No framing at all (clickjacking): `X-Frame-Options` for old browsers and
 *   CSP `frame-ancestors` for current ones. A full CSP can come later.
 * - No MIME sniffing, a privacy-friendly referrer, and no powerful features.
 *
 * HSTS is added by Vercel.
 */
export const SECURITY_HEADERS: ReadonlyArray<{ key: string; value: string }> = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
];

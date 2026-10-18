/** Best-effort client IP for rate limiting. Returns `null` when unknown. */
export function getClientIp(headers: Headers): string | null {
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || headers.get('x-real-ip') || headers.get('cf-connecting-ip') || null;
}

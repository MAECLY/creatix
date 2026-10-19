// Cookie notice state.
//
// Creatix only uses essential storage (sign-in session, language, this notice
// and small UI hints), so there is nothing optional to consent to. The banner
// is an informational notice and this module only remembers that it was
// dismissed. If an optional cookie is ever added, it must be gated on a real
// opt-in choice before it is set, and the cookie policy must list it.

export interface CookieNoticeState {
  /** Always true: only essential storage is used. */
  essential: true;
  /** When the notice was dismissed (ms since epoch). */
  timestamp: number;
}

/** localStorage key, listed in the cookie policy. */
export const COOKIE_NOTICE_KEY = 'cookie-consent';

/**
 * Read the stored notice state. Older entries that still carry the removed
 * optional categories are accepted and normalised.
 */
export function getCookieNotice(): CookieNoticeState | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(COOKIE_NOTICE_KEY);
    if (!stored) return null;

    const parsed = JSON.parse(stored) as { timestamp?: unknown } | null;
    if (!parsed || typeof parsed !== 'object') return null;

    return {
      essential: true,
      timestamp: typeof parsed.timestamp === 'number' ? parsed.timestamp : 0,
    };
  } catch {
    return null;
  }
}

/** Whether the visitor has already dismissed the cookie notice. */
export function hasDismissedCookieNotice(): boolean {
  return getCookieNotice() !== null;
}

/** Remember that the visitor dismissed the cookie notice. */
export function dismissCookieNotice(): void {
  if (typeof window === 'undefined') return;

  const state: CookieNoticeState = { essential: true, timestamp: Date.now() };
  try {
    localStorage.setItem(COOKIE_NOTICE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be blocked (private mode, site data disabled); the notice
    // simply shows again next time.
  }
}

/** Forget the dismissal (for testing or on request). */
export function clearCookieNotice(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(COOKIE_NOTICE_KEY);
  } catch {
    // Ignore blocked storage.
  }
}

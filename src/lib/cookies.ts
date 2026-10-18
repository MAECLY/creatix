// Cookie consent management utilities

export type CookieCategory = 'essential' | 'functional' | 'analytics' | 'advertising';

export interface CookieConsent {
  essential: boolean; // Always true, cannot be disabled
  functional: boolean;
  analytics: boolean;
  advertising: boolean; // Kept for stored-consent compatibility; no ad cookies are set
  timestamp: number;
}

const CONSENT_KEY = 'cookie-consent';

const _DEFAULT_CONSENT: CookieConsent = {
  essential: true,
  functional: false,
  analytics: false,
  advertising: false,
  timestamp: 0,
};

/**
 * Get the current cookie consent preferences from localStorage
 */
export function getCookieConsent(): CookieConsent | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(CONSENT_KEY);
    if (!stored) return null;

    const consent = JSON.parse(stored) as CookieConsent;
    // Ensure essential is always true
    consent.essential = true;
    return consent;
  } catch {
    return null;
  }
}

/**
 * Save cookie consent preferences to localStorage
 */
export function setCookieConsent(consent: Partial<CookieConsent>): void {
  if (typeof window === 'undefined') return;

  const fullConsent: CookieConsent = {
    essential: true, // Always true
    functional: consent.functional ?? false,
    analytics: consent.analytics ?? false,
    advertising: consent.advertising ?? false,
    timestamp: Date.now(),
  };

  localStorage.setItem(CONSENT_KEY, JSON.stringify(fullConsent));
}

/**
 * Check if the user has given any consent (accepted or rejected)
 */
export function hasConsented(): boolean {
  return getCookieConsent() !== null;
}

/**
 * Accept all cookies
 */
export function acceptAllCookies(): void {
  setCookieConsent({
    essential: true,
    functional: true,
    analytics: true,
    advertising: true,
  });
}

/**
 * Accept only essential cookies
 */
export function acceptEssentialOnly(): void {
  setCookieConsent({
    essential: true,
    functional: false,
    analytics: false,
    advertising: false,
  });
}

/**
 * Check if a specific cookie category is allowed
 */
export function isCategoryAllowed(category: CookieCategory): boolean {
  if (category === 'essential') return true;

  const consent = getCookieConsent();
  if (!consent) return false;

  return consent[category] ?? false;
}

/**
 * Clear cookie consent (for testing or user request)
 */
export function clearCookieConsent(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(CONSENT_KEY);
}

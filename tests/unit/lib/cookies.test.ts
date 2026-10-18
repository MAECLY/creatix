// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import {
  acceptAllCookies,
  acceptEssentialOnly,
  clearCookieConsent,
  getCookieConsent,
  hasConsented,
  isCategoryAllowed,
  setCookieConsent,
} from '@/lib/cookies';

beforeEach(() => {
  localStorage.clear();
});

describe('cookie consent', () => {
  it('starts with no consent and only essential cookies allowed', () => {
    expect(getCookieConsent()).toBeNull();
    expect(hasConsented()).toBe(false);
    expect(isCategoryAllowed('essential')).toBe(true);
    expect(isCategoryAllowed('analytics')).toBe(false);
  });

  it('accepts all categories', () => {
    acceptAllCookies();
    expect(hasConsented()).toBe(true);
    expect(isCategoryAllowed('functional')).toBe(true);
    expect(isCategoryAllowed('analytics')).toBe(true);
    expect(isCategoryAllowed('advertising')).toBe(true);
    expect(getCookieConsent()?.timestamp).toBeGreaterThan(0);
  });

  it('accepts essential only', () => {
    acceptEssentialOnly();
    expect(hasConsented()).toBe(true);
    expect(isCategoryAllowed('analytics')).toBe(false);
    expect(isCategoryAllowed('essential')).toBe(true);
  });

  it('stores granular choices and forces essential on', () => {
    setCookieConsent({ analytics: true });
    expect(getCookieConsent()).toMatchObject({ essential: true, functional: false, analytics: true, advertising: false });

    localStorage.setItem('cookie-consent', JSON.stringify({ essential: false, analytics: false }));
    expect(getCookieConsent()?.essential).toBe(true);
  });

  it('survives corrupted storage and can be cleared', () => {
    localStorage.setItem('cookie-consent', '{not json');
    expect(getCookieConsent()).toBeNull();

    acceptAllCookies();
    clearCookieConsent();
    expect(hasConsented()).toBe(false);
  });
});

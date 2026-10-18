// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import {
  COOKIE_NOTICE_KEY,
  clearCookieNotice,
  dismissCookieNotice,
  getCookieNotice,
  hasDismissedCookieNotice,
} from '@/lib/cookies';

beforeEach(() => {
  localStorage.clear();
});

describe('cookie notice', () => {
  it('starts undismissed', () => {
    expect(getCookieNotice()).toBeNull();
    expect(hasDismissedCookieNotice()).toBe(false);
  });

  it('remembers the dismissal with a timestamp and no optional categories', () => {
    dismissCookieNotice();
    expect(hasDismissedCookieNotice()).toBe(true);
    expect(getCookieNotice()).toMatchObject({ essential: true });
    expect(getCookieNotice()?.timestamp).toBeGreaterThan(0);
    expect(JSON.parse(localStorage.getItem(COOKIE_NOTICE_KEY) ?? '{}')).not.toHaveProperty('analytics');
  });

  it('normalises entries written by the old consent banner', () => {
    localStorage.setItem(
      COOKIE_NOTICE_KEY,
      JSON.stringify({ essential: false, functional: true, analytics: true, advertising: true, timestamp: 42 }),
    );
    expect(getCookieNotice()).toEqual({ essential: true, timestamp: 42 });
  });

  it('survives corrupted storage and can be cleared', () => {
    localStorage.setItem(COOKIE_NOTICE_KEY, '{not json');
    expect(getCookieNotice()).toBeNull();
    localStorage.setItem(COOKIE_NOTICE_KEY, 'null');
    expect(getCookieNotice()).toBeNull();

    dismissCookieNotice();
    clearCookieNotice();
    expect(hasDismissedCookieNotice()).toBe(false);
  });
});

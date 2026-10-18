import { describe, expect, it, vi } from 'vitest';
import { checkCsrf, createCsrfToken, hasValidCsrfToken, isJsonRequest, isSameOrigin } from '@/server/auth/csrf';

const TOKEN = 'a'.repeat(43);

function post(headers: Record<string, string>, url = 'http://localhost:3000/api/auth/session') {
  return new Request(url, { method: 'POST', headers });
}

describe('isSameOrigin', () => {
  it('accepts the request origin', () => {
    expect(isSameOrigin(post({ origin: 'http://localhost:3000' }))).toBe(true);
  });

  it('accepts the forwarded host (Vercel) and APP_URL', () => {
    vi.stubEnv('APP_URL', 'https://creatix-yt.maecly.com');
    expect(
      isSameOrigin(post({ origin: 'https://preview.vercel.app', host: 'preview.vercel.app', 'x-forwarded-proto': 'https' }, 'http://internal/api')),
    ).toBe(true);
    expect(isSameOrigin(post({ origin: 'https://creatix-yt.maecly.com' }))).toBe(true);
  });

  it('rejects other origins, null and garbage', () => {
    expect(isSameOrigin(post({ origin: 'https://evil.example' }))).toBe(false);
    expect(isSameOrigin(post({ origin: 'null' }))).toBe(false);
    expect(isSameOrigin(post({ origin: 'http://localhost:3000.evil.example' }))).toBe(false);
  });

  it('falls back to Sec-Fetch-Site when Origin is missing', () => {
    expect(isSameOrigin(post({ 'sec-fetch-site': 'same-origin' }))).toBe(true);
    expect(isSameOrigin(post({ 'sec-fetch-site': 'cross-site' }))).toBe(false);
    expect(isSameOrigin(post({}))).toBe(false);
  });
});

describe('double-submit token', () => {
  it('creates 43-char url-safe tokens', () => {
    const token = createCsrfToken();
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(createCsrfToken()).not.toBe(token);
  });

  it('requires the header to match the cookie', () => {
    expect(hasValidCsrfToken(post({ 'x-csrf-token': TOKEN, cookie: `creatix_csrf=${TOKEN}` }))).toBe(true);
    expect(hasValidCsrfToken(post({ 'x-csrf-token': TOKEN }))).toBe(false);
    expect(hasValidCsrfToken(post({ cookie: `creatix_csrf=${TOKEN}` }))).toBe(false);
    expect(hasValidCsrfToken(post({ 'x-csrf-token': 'b'.repeat(43), cookie: `creatix_csrf=${TOKEN}` }))).toBe(false);
    expect(hasValidCsrfToken(post({ 'x-csrf-token': 'short', cookie: `creatix_csrf=${TOKEN}` }))).toBe(false);
  });
});

describe('checkCsrf', () => {
  it('passes a same-origin request with a matching token', () => {
    expect(
      checkCsrf(
        post({
          origin: 'http://localhost:3000',
          'content-type': 'application/json; charset=utf-8',
          'x-csrf-token': TOKEN,
          cookie: `creatix_csrf=${TOKEN}`,
        }),
      ),
    ).toBeNull();
  });

  it('requires Content-Type application/json (415), which HTML forms cannot send', async () => {
    for (const type of [undefined, 'text/plain', 'application/x-www-form-urlencoded', 'multipart/form-data', 'application/jsonp']) {
      const headers: Record<string, string> = { origin: 'http://localhost:3000', 'x-csrf-token': TOKEN, cookie: `creatix_csrf=${TOKEN}` };
      if (type) headers['content-type'] = type;
      const res = checkCsrf(post(headers));
      expect(res?.status).toBe(415);
      expect(await res?.json()).toEqual({ error: 'unsupported_media_type' });
    }
    expect(isJsonRequest(post({ 'content-type': 'Application/JSON' }))).toBe(true);
  });

  it('rejects cross-origin requests even with a token', async () => {
    const res = checkCsrf(post({ origin: 'https://evil.example', 'x-csrf-token': TOKEN, cookie: `creatix_csrf=${TOKEN}` }));
    expect(res?.status).toBe(403);
    expect(await res?.json()).toEqual({ error: 'cross_origin' });
  });

  it('rejects same-origin requests without the token', async () => {
    const res = checkCsrf(post({ origin: 'http://localhost:3000', 'content-type': 'application/json' }));
    expect(res?.status).toBe(403);
    expect(await res?.json()).toEqual({ error: 'invalid_csrf' });
  });
});

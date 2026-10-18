import { CSRF_HEADER, SESSION_HINT_COOKIE } from './constants';
import type { AppUser } from '@/types/auth';

/** Error from one of our `/api/auth/*` routes; `code` is the route's `error` field. */
export class AuthApiError extends Error {
  constructor(
    public readonly code: string,
    public readonly status: number,
  ) {
    super(code);
    this.name = 'AuthApiError';
  }
}

let csrfToken: Promise<string> | null = null;

async function fetchCsrfToken(): Promise<string> {
  const res = await fetch('/api/auth/csrf', { credentials: 'same-origin', cache: 'no-store' });
  if (!res.ok) throw new AuthApiError('csrf_unavailable', res.status);
  const { csrfToken: token } = (await res.json()) as { csrfToken: string };
  return token;
}

function getCsrfToken(): Promise<string> {
  csrfToken ??= fetchCsrfToken().catch((error) => {
    csrfToken = null;
    throw error;
  });
  return csrfToken;
}

/** POST JSON to an auth route with the CSRF header. Retries once with a fresh token. */
export async function authPost<T = unknown>(path: string, body: unknown = {}, retry = true): Promise<T> {
  const token = await getCsrfToken();
  const res = await fetch(path, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json', [CSRF_HEADER]: token },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (res.status === 403 && data.error === 'invalid_csrf' && retry) {
    csrfToken = null;
    return authPost<T>(path, body, false);
  }
  if (!res.ok) throw new AuthApiError(data.error ?? 'request_failed', res.status);
  return data;
}

export async function fetchSessionUser(): Promise<AppUser | null> {
  const res = await fetch('/api/auth/session', { credentials: 'same-origin', cache: 'no-store' });
  if (!res.ok) return null;
  const { user } = (await res.json()) as { user: AppUser | null };
  return user;
}

/** Whether the readable companion cookie says a session might exist. */
export function hasSessionHint(): boolean {
  if (typeof document === 'undefined') return false;
  return document.cookie.split(';').some((part) => part.trim() === `${SESSION_HINT_COOKIE}=1`);
}

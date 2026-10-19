import { createHash, randomBytes } from 'node:crypto';

/**
 * One-click unsubscribe tokens.
 *
 * Every report email carries a fresh random token (32 bytes, base64url). Only
 * its SHA-256 hash is stored, in the subscription's `unsubscribeTokenHashes`
 * (the newest `UNSUBSCRIBE_TOKEN_HISTORY` of them), so the links in the last
 * few emails keep working and a database leak reveals no usable link. The
 * token is the capability: the unsubscribe route needs no login.
 */

export const UNSUBSCRIBE_TOKEN_HISTORY = 6;

const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;

export function createUnsubscribeToken(): string {
  return randomBytes(32).toString('base64url');
}

export function isUnsubscribeTokenFormat(value: unknown): value is string {
  return typeof value === 'string' && TOKEN_RE.test(value);
}

export function hashUnsubscribeToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/** Newest first, deduplicated, at most `UNSUBSCRIBE_TOKEN_HISTORY` entries. */
export function pushTokenHash(existing: readonly string[] | undefined, hash: string): string[] {
  return [hash, ...(existing ?? []).filter((h) => h !== hash)].slice(0, UNSUBSCRIBE_TOKEN_HISTORY);
}

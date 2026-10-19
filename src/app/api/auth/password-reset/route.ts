import { after } from 'next/server';
import {
  PASSWORD_RESET_DAILY_LIMIT_PER_EMAIL,
  PASSWORD_RESET_DAILY_LIMIT_PER_IP,
  PASSWORD_RESET_GLOBAL_DAILY_LIMIT,
  PASSWORD_RESET_LOOKUP_GLOBAL_DAILY_LIMIT,
} from '@/config/limits';
import { renderPasswordResetEmail, toEmailLocale } from '@/emails/auth';
import { actionCodeSettings, toActionUrl } from '@/server/auth/actionLinks';
import { checkCsrf } from '@/server/auth/csrf';
import {
  authUnavailable,
  firebaseErrorCode,
  hashEmail,
  json,
  normalizeEmail,
  readJson,
} from '@/server/auth/routeUtils';
import { usage } from '@/server/data';
import { sendEmail } from '@/server/email/send';
import { getAdminAuth, isAdminConfigured } from '@/server/firebase/admin';
import { getClientIp } from '@/server/request';

/**
 * POST /api/auth/password-reset {email, locale}
 *
 * Sends a branded reset email through Resend. The answer is the same
 * (`200 {ok:true}`) whether or not an account exists, so the endpoint cannot
 * be used to discover addresses. Rate limited per IP and per address
 * (`passwordReset` bucket), counted before the account lookup. Without a
 * trusted client IP (see `getClientIp`) the request is refused with the same
 * generic 429, so the per-IP limit cannot be skipped.
 *
 * The account lookup and the Resend call run in `after()`, once the response
 * has been sent, so response timing does not reveal whether the address is
 * registered either. The global daily cap counts real sends only: it is
 * checked there, after the account lookup returned a link, and given back when
 * the email is definitely not sent. Requests for unknown addresses never use
 * it, so they cannot block password recovery for everyone. A much larger
 * global ceiling (`PASSWORD_RESET_LOOKUP_GLOBAL_DAILY_LIMIT`, 2,000/day) is
 * checked before every account lookup as a hard backstop on Firebase Auth
 * calls. It is far above real use because it also stops lookups for real
 * accounts; the per-IP limit (IPv6 counted per /64, see `getClientIp`) and the
 * per-address limit are what stop a flood from one client.
 */

const USER_MISSING = new Set(['auth/user-not-found', 'auth/email-not-found']);
const GLOBAL_RESETS = { kind: 'global', id: 'password-reset' } as const;
const GLOBAL_LOOKUPS = { kind: 'global', id: 'password-reset-lookup' } as const;

export async function POST(request: Request) {
  const csrfError = checkCsrf(request);
  if (csrfError) return csrfError;

  const body = await readJson(request);
  const email = normalizeEmail(body?.email);
  if (!email) return json({ error: 'invalid_email' }, 400);
  const locale = toEmailLocale(body?.locale);

  if (!isAdminConfigured()) return authUnavailable();

  const ip = getClientIp(request.headers);
  if (!ip) return json({ error: 'rate_limited' }, 429);

  try {
    const byIp = await usage.checkAndIncrement({ kind: 'ip', id: ip }, PASSWORD_RESET_DAILY_LIMIT_PER_IP, 'passwordReset');
    if (!byIp.allowed) return json({ error: 'rate_limited' }, 429);
    const byEmail = await usage.checkAndIncrement(
      { kind: 'email', id: hashEmail(email) },
      PASSWORD_RESET_DAILY_LIMIT_PER_EMAIL,
      'passwordReset',
    );
    if (!byEmail.allowed) return json({ error: 'rate_limited' }, 429);
  } catch (error) {
    // Fail closed: without counters we cannot rate limit an email sender.
    console.error('[auth] password reset counters unavailable:', error instanceof Error ? error.message : error);
    return json({ error: 'rate_limited' }, 429);
  }

  after(() => sendPasswordReset(email, locale));

  return json({ ok: true });
}

async function sendPasswordReset(email: string, locale: ReturnType<typeof toEmailLocale>): Promise<void> {
  // Global ceiling on account lookups, before touching Firebase Auth: bounds
  // the lookups made for addresses that may not exist (they never reach the
  // send cap below). Fails closed like every other reset counter.
  try {
    const lookups = await usage.checkAndIncrement(
      GLOBAL_LOOKUPS,
      PASSWORD_RESET_LOOKUP_GLOBAL_DAILY_LIMIT,
      'passwordReset',
    );
    if (!lookups.allowed) {
      console.warn(`[auth] global password reset lookup ceiling reached (${PASSWORD_RESET_LOOKUP_GLOBAL_DAILY_LIMIT}/day)`);
      return;
    }
  } catch (error) {
    console.error('[auth] password reset lookup counter unavailable:', error instanceof Error ? error.message : error);
    return;
  }

  let link: string | null = null;
  try {
    link = await getAdminAuth().generatePasswordResetLink(email, actionCodeSettings(locale));
  } catch (error) {
    const code = firebaseErrorCode(error);
    if (!code || !USER_MISSING.has(code)) {
      console.error('[auth] generatePasswordResetLink failed:', code ?? error);
    }
  }
  if (!link) return;

  // Global cap on real sends, counted only once the account is known to exist.
  try {
    const global = await usage.checkAndIncrement(GLOBAL_RESETS, PASSWORD_RESET_GLOBAL_DAILY_LIMIT, 'passwordReset');
    if (!global.allowed) {
      console.warn(`[auth] global password reset cap reached (${PASSWORD_RESET_GLOBAL_DAILY_LIMIT}/day)`);
      return;
    }
  } catch (error) {
    // Fail closed: without the global counter the email is not sent.
    console.error('[auth] password reset global counter unavailable:', error instanceof Error ? error.message : error);
    return;
  }

  // The send unit is given back only on a definite non-delivery (a guard
  // refused it, or Resend answered with an error). A thrown call or a timeout
  // may still have delivered the email, so it keeps counting.
  let definitelyNotSent = false;
  try {
    const rendered = renderPasswordResetEmail({ locale, link: toActionUrl(link, locale) });
    const result = await sendEmail({ to: email, ...rendered });
    if (!result.ok) {
      definitelyNotSent = result.definite;
      console.error('[auth] password reset email not sent:', result.reason);
    }
  } catch (error) {
    console.error('[auth] password reset email failed:', error);
  }
  if (definitelyNotSent) await usage.release(GLOBAL_RESETS, 'passwordReset').catch(() => {});
}

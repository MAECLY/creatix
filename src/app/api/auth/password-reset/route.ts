import { after } from 'next/server';
import { PASSWORD_RESET_DAILY_LIMIT_PER_EMAIL, PASSWORD_RESET_DAILY_LIMIT_PER_IP } from '@/config/limits';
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
 * (`passwordReset` bucket), counted before the account lookup.
 *
 * The account lookup and the Resend call run in `after()`, once the response
 * has been sent, so response timing does not reveal whether the address is
 * registered either.
 */

const USER_MISSING = new Set(['auth/user-not-found', 'auth/email-not-found']);

export async function POST(request: Request) {
  const csrfError = checkCsrf(request);
  if (csrfError) return csrfError;

  const body = await readJson(request);
  const email = normalizeEmail(body?.email);
  if (!email) return json({ error: 'invalid_email' }, 400);
  const locale = toEmailLocale(body?.locale);

  if (!isAdminConfigured()) return authUnavailable();

  const ip = getClientIp(request.headers);
  if (ip) {
    const byIp = await usage.checkAndIncrement({ kind: 'ip', id: ip }, PASSWORD_RESET_DAILY_LIMIT_PER_IP, 'passwordReset');
    if (!byIp.allowed) return json({ error: 'rate_limited' }, 429);
  }
  const byEmail = await usage.checkAndIncrement(
    { kind: 'email', id: hashEmail(email) },
    PASSWORD_RESET_DAILY_LIMIT_PER_EMAIL,
    'passwordReset',
  );
  if (!byEmail.allowed) return json({ error: 'rate_limited' }, 429);

  after(() => sendPasswordReset(email, locale));

  return json({ ok: true });
}

async function sendPasswordReset(email: string, locale: ReturnType<typeof toEmailLocale>): Promise<void> {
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

  try {
    const rendered = renderPasswordResetEmail({ locale, link: toActionUrl(link, locale) });
    const result = await sendEmail({ to: email, ...rendered });
    if (!result.ok) console.error('[auth] password reset email not sent:', result.reason);
  } catch (error) {
    console.error('[auth] password reset email failed:', error);
  }
}

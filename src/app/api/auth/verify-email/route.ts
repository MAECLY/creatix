import { VERIFY_EMAIL_DAILY_LIMIT_PER_UID } from '@/config/limits';
import { renderVerifyEmail, toEmailLocale } from '@/emails/auth';
import { actionCodeSettings, toActionUrl } from '@/server/auth/actionLinks';
import { checkCsrf } from '@/server/auth/csrf';
import { authUnavailable, firebaseErrorCode, json, readJson } from '@/server/auth/routeUtils';
import { getCurrentUserFresh } from '@/server/auth/session';
import { usage } from '@/server/data';
import { sendEmail } from '@/server/email/send';
import { getAdminAuth, isAdminConfigured } from '@/server/firebase/admin';

/**
 * POST /api/auth/verify-email {locale} -> sends the signed-in user a branded
 * verification email through Resend (`verifyEmail` bucket, per uid).
 */
export async function POST(request: Request) {
  const csrfError = checkCsrf(request);
  if (csrfError) return csrfError;
  if (!isAdminConfigured()) return authUnavailable();

  const user = await getCurrentUserFresh(request);
  if (!user) return json({ error: 'unauthorized' }, 401);
  if (!user.email) return json({ error: 'no_email' }, 400);
  if (user.emailVerified) return json({ ok: true, alreadyVerified: true });

  const body = await readJson(request);
  const locale = toEmailLocale(body?.locale);

  const limit = await usage.checkAndIncrement({ kind: 'uid', id: user.uid }, VERIFY_EMAIL_DAILY_LIMIT_PER_UID, 'verifyEmail');
  if (!limit.allowed) return json({ error: 'rate_limited' }, 429);

  let link: string;
  try {
    link = await getAdminAuth().generateEmailVerificationLink(user.email, actionCodeSettings(locale));
  } catch (error) {
    console.error('[auth] generateEmailVerificationLink failed:', firebaseErrorCode(error) ?? error);
    await usage.release({ kind: 'uid', id: user.uid }, 'verifyEmail');
    return json({ error: 'send_failed' }, 502);
  }

  const rendered = renderVerifyEmail({ locale, link: toActionUrl(link, locale), displayName: user.displayName });
  const result = await sendEmail({ to: user.email, ...rendered });
  if (!result.ok) {
    await usage.release({ kind: 'uid', id: user.uid }, 'verifyEmail');
    return json({ error: result.reason === 'quota' ? 'email_quota' : 'send_failed' }, 503);
  }
  return json({ ok: true });
}

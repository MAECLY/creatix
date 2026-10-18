import type { ActionCodeSettings } from 'firebase-admin/auth';
import { getAppUrl } from '@/lib/app-url';

/**
 * Email action links (verify email, reset password) point to our own handler
 * `/{locale}/auth/action` instead of the Firebase-hosted page.
 *
 * `generateEmailVerificationLink` / `generatePasswordResetLink` return a
 * Firebase URL (`https://<authDomain>/__/auth/action?mode=...&oobCode=...`).
 * We keep only `mode` and `oobCode` and rebuild the link on `APP_URL`, so the
 * code is consumed by our page (client SDK `applyActionCode` /
 * `confirmPasswordReset`) and never by the Firebase page.
 */

export type ActionLocale = 'es' | 'en';

export function actionHandlerUrl(locale: ActionLocale): string {
  return `${getAppUrl()}/${locale}/auth/action`;
}

/** `url` must be on an authorized domain of the Firebase project (APP_URL hosts are). */
export function actionCodeSettings(locale: ActionLocale): ActionCodeSettings {
  return { url: actionHandlerUrl(locale), handleCodeInApp: false };
}

export function toActionUrl(firebaseLink: string, locale: ActionLocale): string {
  const source = new URL(firebaseLink);
  const mode = source.searchParams.get('mode');
  const oobCode = source.searchParams.get('oobCode');
  if (!mode || !oobCode) throw new Error('Unexpected Firebase action link');

  const url = new URL(actionHandlerUrl(locale));
  url.searchParams.set('mode', mode);
  url.searchParams.set('oobCode', oobCode);
  return url.toString();
}

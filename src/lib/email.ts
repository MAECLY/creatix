import { Resend } from 'resend';

// Lazy initialization of Resend client
let resend: Resend | null = null;

function getResendClient(): Resend {
  if (!resend) {
    resend = new Resend(process.env.RESEND_API_KEY);
  }
  return resend;
}

// Email sender configuration
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'YouTube Analytics <onboarding@resend.dev>';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;

// Feature category labels for emails
const CATEGORY_LABELS: Record<string, { en: string; es: string }> = {
  channel_analytics: { en: 'Channel Analytics', es: 'Analíticas de Canal' },
  video_analysis: { en: 'Video Analysis', es: 'Análisis de Videos' },
  thumbnail_tools: { en: 'Thumbnail Tools', es: 'Herramientas de Miniaturas' },
  title_tags_tools: { en: 'Title & Tags Tools', es: 'Herramientas de Títulos y Tags' },
  revenue_monetization: { en: 'Revenue & Monetization', es: 'Ingresos y Monetización' },
  competitor_analysis: { en: 'Competitor Analysis', es: 'Análisis de Competencia' },
  other: { en: 'Other', es: 'Otro' },
};

/**
 * Generate a 6-digit verification code
 */
export function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Send a verification code to an email address
 */
export async function sendVerificationCode(
  email: string,
  code: string,
  locale: string = 'es'
): Promise<{ success: boolean; error?: string }> {
  const isSpanish = locale === 'es';

  const subject = isSpanish
    ? 'Tu código de verificación - YouTube Analytics'
    : 'Your verification code - YouTube Analytics';


  const html = isSpanish
    ? `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Código de Verificación</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif; background-color: #09090b;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #09090b; padding: 40px 20px;">
            <tr>
              <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 480px; margin: 0 auto;">

                  <!-- Header con gradiente -->
                  <tr>
                    <td style="background: linear-gradient(135deg, #0891b2 0%, #3b82f6 50%, #8b5cf6 100%); border-radius: 20px 20px 0 0; padding: 32px 32px 24px; text-align: center;">
                      <!-- Logo/Icon -->
                      <div style="width: 64px; height: 64px; background-color: rgba(255,255,255,0.15); border-radius: 16px; margin: 0 auto 16px; line-height: 64px;">
                        <span style="font-size: 32px;">📊</span>
                      </div>
                      <h1 style="margin: 0; font-size: 28px; font-weight: 700; color: #ffffff; letter-spacing: -0.5px;">
                        YouTube Analytics
                      </h1>
                      <p style="margin: 8px 0 0; font-size: 14px; color: rgba(255,255,255,0.8);">
                        Verificación de Email Secundario
                      </p>
                    </td>
                  </tr>

                  <!-- Contenido principal -->
                  <tr>
                    <td style="background-color: #18181b; padding: 32px; border-left: 1px solid #27272a; border-right: 1px solid #27272a;">
                      <p style="margin: 0 0 8px; font-size: 16px; color: #a1a1aa;">
                        Hola,
                      </p>
                      <p style="margin: 0 0 24px; font-size: 16px; color: #fafafa; line-height: 1.6;">
                        Has solicitado vincular un email secundario a tu cuenta. Usa el siguiente código para completar la verificación:
                      </p>

                      <!-- Código centrado - fácil de copiar -->
                      <table role="presentation" cellspacing="0" cellpadding="0" width="100%" style="margin: 0 0 24px;">
                        <tr>
                          <td align="center">
                            <table role="presentation" cellspacing="0" cellpadding="0" style="background-color: #3f3f46; border: 2px solid #22d3ee; border-radius: 12px;">
                              <tr>
                                <td style="padding: 20px 40px; text-align: center;">
                                  <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #22d3ee; font-family: 'Courier New', monospace;">${code}</span>
                                </td>
                              </tr>
                            </table>
                          </td>
                        </tr>
                      </table>

                      <!-- Info de expiración -->
                      <div style="background-color: #27272a; border-radius: 12px; padding: 16px; margin-bottom: 24px; border-left: 4px solid #22d3ee;">
                        <p style="margin: 0; font-size: 14px; color: #a1a1aa;">
                          ⏱️ Este código expira en <strong style="color: #22d3ee;">10 minutos</strong>
                        </p>
                      </div>

                      <!-- Separador -->
                      <div style="height: 1px; background: linear-gradient(to right, transparent, #3f3f46, transparent); margin: 24px 0;"></div>

                      <!-- Nota de seguridad -->
                      <p style="margin: 0; font-size: 13px; color: #71717a; line-height: 1.5;">
                        🔒 Si no solicitaste este código, puedes ignorar este email de forma segura. Tu cuenta permanece protegida.
                      </p>
                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td style="background-color: #18181b; border-radius: 0 0 20px 20px; padding: 24px 32px; text-align: center; border: 1px solid #27272a; border-top: none;">
                      <p style="margin: 0 0 8px; font-size: 12px; color: #52525b;">
                        Este email fue enviado por YouTube Analytics
                      </p>
                      <p style="margin: 0; font-size: 12px; color: #3f3f46;">
                        © ${new Date().getFullYear()} YouTube Analytics. Todos los derechos reservados.
                      </p>
                    </td>
                  </tr>

                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `
    : `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Verification Code</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif; background-color: #09090b;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #09090b; padding: 40px 20px;">
            <tr>
              <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 480px; margin: 0 auto;">

                  <!-- Header with gradient -->
                  <tr>
                    <td style="background: linear-gradient(135deg, #0891b2 0%, #3b82f6 50%, #8b5cf6 100%); border-radius: 20px 20px 0 0; padding: 32px 32px 24px; text-align: center;">
                      <!-- Logo/Icon -->
                      <div style="width: 64px; height: 64px; background-color: rgba(255,255,255,0.15); border-radius: 16px; margin: 0 auto 16px; line-height: 64px;">
                        <span style="font-size: 32px;">📊</span>
                      </div>
                      <h1 style="margin: 0; font-size: 28px; font-weight: 700; color: #ffffff; letter-spacing: -0.5px;">
                        YouTube Analytics
                      </h1>
                      <p style="margin: 8px 0 0; font-size: 14px; color: rgba(255,255,255,0.8);">
                        Secondary Email Verification
                      </p>
                    </td>
                  </tr>

                  <!-- Main content -->
                  <tr>
                    <td style="background-color: #18181b; padding: 32px; border-left: 1px solid #27272a; border-right: 1px solid #27272a;">
                      <p style="margin: 0 0 8px; font-size: 16px; color: #a1a1aa;">
                        Hello,
                      </p>
                      <p style="margin: 0 0 24px; font-size: 16px; color: #fafafa; line-height: 1.6;">
                        You've requested to link a secondary email to your account. Use the following code to complete the verification:
                      </p>

                      <!-- Code centered - easy to copy -->
                      <table role="presentation" cellspacing="0" cellpadding="0" width="100%" style="margin: 0 0 24px;">
                        <tr>
                          <td align="center">
                            <table role="presentation" cellspacing="0" cellpadding="0" style="background-color: #3f3f46; border: 2px solid #22d3ee; border-radius: 12px;">
                              <tr>
                                <td style="padding: 20px 40px; text-align: center;">
                                  <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #22d3ee; font-family: 'Courier New', monospace;">${code}</span>
                                </td>
                              </tr>
                            </table>
                          </td>
                        </tr>
                      </table>

                      <!-- Expiration info -->
                      <div style="background-color: #27272a; border-radius: 12px; padding: 16px; margin-bottom: 24px; border-left: 4px solid #22d3ee;">
                        <p style="margin: 0; font-size: 14px; color: #a1a1aa;">
                          ⏱️ This code expires in <strong style="color: #22d3ee;">10 minutes</strong>
                        </p>
                      </div>

                      <!-- Separator -->
                      <div style="height: 1px; background: linear-gradient(to right, transparent, #3f3f46, transparent); margin: 24px 0;"></div>

                      <!-- Security note -->
                      <p style="margin: 0; font-size: 13px; color: #71717a; line-height: 1.5;">
                        🔒 If you didn't request this code, you can safely ignore this email. Your account remains protected.
                      </p>
                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td style="background-color: #18181b; border-radius: 0 0 20px 20px; padding: 24px 32px; text-align: center; border: 1px solid #27272a; border-top: none;">
                      <p style="margin: 0 0 8px; font-size: 12px; color: #52525b;">
                        This email was sent by YouTube Analytics
                      </p>
                      <p style="margin: 0; font-size: 12px; color: #3f3f46;">
                        © ${new Date().getFullYear()} YouTube Analytics. All rights reserved.
                      </p>
                    </td>
                  </tr>

                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `;

  try {
    const { error } = await getResendClient().emails.send({
      from: FROM_EMAIL,
      to: email,
      subject,
      html,
    });

    if (error) {
      console.error('Resend error:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('Email send error:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to send email',
    };
  }
}

/**
 * Send feedback notification to admin
 */
export async function sendFeedbackNotification(feedback: {
  category: string;
  features: string;
  goals: string;
  email: string;
  channelUrl?: string;
  locale?: string;
}): Promise<{ success: boolean; error?: string }> {
  if (!ADMIN_EMAIL) {
    console.warn('ADMIN_EMAIL not configured, skipping feedback notification');
    return { success: true };
  }

  const categoryLabel = CATEGORY_LABELS[feedback.category]?.en || feedback.category;
  const timestamp = new Date().toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const subject = `New Feature Feedback: ${categoryLabel}`;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Feedback</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif; background-color: #09090b;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #09090b; padding: 40px 20px;">
          <tr>
            <td align="center">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto;">

                <!-- Header -->
                <tr>
                  <td style="background: linear-gradient(135deg, #0891b2 0%, #3b82f6 50%, #8b5cf6 100%); border-radius: 20px 20px 0 0; padding: 32px 32px 24px; text-align: center;">
                    <div style="width: 64px; height: 64px; background-color: rgba(255,255,255,0.15); border-radius: 16px; margin: 0 auto 16px; line-height: 64px;">
                      <span style="font-size: 32px;">💡</span>
                    </div>
                    <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #ffffff;">
                      New Feature Request
                    </h1>
                    <p style="margin: 8px 0 0; font-size: 14px; color: rgba(255,255,255,0.8);">
                      ${categoryLabel}
                    </p>
                  </td>
                </tr>

                <!-- Main content -->
                <tr>
                  <td style="background-color: #18181b; padding: 32px; border-left: 1px solid #27272a; border-right: 1px solid #27272a;">

                    <!-- Requested Features -->
                    <div style="margin-bottom: 24px;">
                      <h3 style="margin: 0 0 12px; font-size: 14px; font-weight: 600; color: #22d3ee; text-transform: uppercase; letter-spacing: 0.5px;">
                        Requested Features
                      </h3>
                      <div style="background-color: #27272a; border-radius: 12px; padding: 16px; border-left: 4px solid #22d3ee;">
                        <p style="margin: 0; font-size: 15px; color: #fafafa; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(feedback.features)}</p>
                      </div>
                    </div>

                    <!-- Channel Goals -->
                    <div style="margin-bottom: 24px;">
                      <h3 style="margin: 0 0 12px; font-size: 14px; font-weight: 600; color: #a78bfa; text-transform: uppercase; letter-spacing: 0.5px;">
                        Channel Goals
                      </h3>
                      <div style="background-color: #27272a; border-radius: 12px; padding: 16px; border-left: 4px solid #a78bfa;">
                        <p style="margin: 0; font-size: 15px; color: #fafafa; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(feedback.goals)}</p>
                      </div>
                    </div>

                    ${feedback.channelUrl ? `
                    <!-- Channel URL -->
                    <div style="margin-bottom: 24px;">
                      <h3 style="margin: 0 0 12px; font-size: 14px; font-weight: 600; color: #f472b6; text-transform: uppercase; letter-spacing: 0.5px;">
                        Channel
                      </h3>
                      <a href="${escapeHtml(feedback.channelUrl)}" style="color: #22d3ee; font-size: 14px; word-break: break-all;">
                        ${escapeHtml(feedback.channelUrl)}
                      </a>
                    </div>
                    ` : ''}

                    <!-- Separator -->
                    <div style="height: 1px; background: linear-gradient(to right, transparent, #3f3f46, transparent); margin: 24px 0;"></div>

                    <!-- User Info -->
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="padding: 8px 0;">
                          <span style="font-size: 13px; color: #71717a;">From:</span>
                          <span style="font-size: 13px; color: #fafafa; margin-left: 8px;">${escapeHtml(feedback.email)}</span>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0;">
                          <span style="font-size: 13px; color: #71717a;">Locale:</span>
                          <span style="font-size: 13px; color: #fafafa; margin-left: 8px;">${feedback.locale || 'es'}</span>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0;">
                          <span style="font-size: 13px; color: #71717a;">Submitted:</span>
                          <span style="font-size: 13px; color: #fafafa; margin-left: 8px;">${timestamp}</span>
                        </td>
                      </tr>
                    </table>

                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color: #18181b; border-radius: 0 0 20px 20px; padding: 24px 32px; text-align: center; border: 1px solid #27272a; border-top: none;">
                    <p style="margin: 0; font-size: 12px; color: #52525b;">
                      YouTube Analytics - Feature Feedback Notification
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;

  try {
    const { error } = await getResendClient().emails.send({
      from: FROM_EMAIL,
      to: ADMIN_EMAIL,
      subject,
      html,
    });

    if (error) {
      console.error('Feedback notification error:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('Feedback notification send error:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to send notification',
    };
  }
}

/**
 * Escape HTML to prevent XSS in email content
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (char) => map[char]);
}

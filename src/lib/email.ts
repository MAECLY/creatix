import { isSafeYouTubeLink } from '@/lib/validation';
import { parseRecipient, sendEmail } from '@/server/email/send';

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
  // Read at call time (wrapping quotes tolerated); an invalid value would make Resend answer `validation_error`.
  const ADMIN_EMAIL = parseRecipient(process.env.ADMIN_EMAIL);
  if (!ADMIN_EMAIL) {
    console.warn(
      process.env.ADMIN_EMAIL
        ? 'ADMIN_EMAIL is not a valid address, skipping feedback notification'
        : 'ADMIN_EMAIL not configured, skipping feedback notification',
    );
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
                      ${isSafeYouTubeLink(feedback.channelUrl) ? `<a href="${escapeHtml(feedback.channelUrl)}" style="color: #22d3ee; font-size: 14px; word-break: break-all;">
                        ${escapeHtml(feedback.channelUrl)}
                      </a>` : `<span style="color: #a1a1aa; font-size: 14px; word-break: break-all;">${escapeHtml(feedback.channelUrl)}</span>`}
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
                          <span style="font-size: 13px; color: #fafafa; margin-left: 8px;">${feedback.locale === 'en' ? 'en' : 'es'}</span>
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
                      Creatix YT - Feature Feedback Notification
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

  const text = [
    `New feature feedback: ${categoryLabel}`,
    '',
    `Requested features:\n${feedback.features}`,
    '',
    `Channel goals:\n${feedback.goals}`,
    feedback.channelUrl ? `\nChannel: ${feedback.channelUrl}` : '',
    '',
    `From: ${feedback.email}`,
    `Locale: ${feedback.locale === 'en' ? 'en' : 'es'}`,
    `Submitted: ${timestamp}`,
  ].join('\n');

  // Low-value email: its own daily sub-cap inside the Resend guard (src/server/email/send.ts).
  const result = await sendEmail({ to: ADMIN_EMAIL, subject, html, text }, 'notification');
  if (!result.ok) {
    return { success: false, error: result.error ?? result.reason };
  }
  return { success: true };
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

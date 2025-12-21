/**
 * Supabase Edge Function: Send Scheduled Reports
 *
 * This function is triggered by a cron job (daily at 8:00 AM UTC)
 * It fetches pending reports and sends them via Resend email service.
 *
 * Setup in Supabase Dashboard:
 * 1. Go to Database > Extensions > Enable pg_cron
 * 2. Create a cron job:
 *    SELECT cron.schedule(
 *      'send-scheduled-reports',
 *      '0 8 * * *',  -- Daily at 8:00 AM UTC
 *      $$SELECT net.http_post(
 *        url := 'https://<project-ref>.supabase.co/functions/v1/send-scheduled-reports',
 *        headers := '{"Authorization": "Bearer <service-role-key>"}'::jsonb
 *      )$$
 *    );
 */

import { createClient } from 'jsr:@supabase/supabase-js@2';

// Types
interface PendingReport {
  report_id: string;
  user_id: string;
  user_email: string;
  channel_id: string;
  channel_title: string;
  channel_thumbnail: string | null;
  frequency: 'weekly' | 'monthly';
}

interface ChannelAnalytics {
  channelTitle: string;
  subscriberCount: number;
  viewCount: number;
  videoCount: number;
  recentVideos: Array<{
    title: string;
    viewCount: number;
    publishedAt: string;
  }>;
  totalViewsLast30Days: number;
  avgViewsPerVideo: number;
}

// Deno global types
declare const Deno: {
  env: {
    get(key: string): string | undefined;
  };
  serve(handler: (req: Request) => Promise<Response>): void;
};

// Environment variables
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
const YOUTUBE_API_KEY = Deno.env.get('YOUTUBE_API_KEY');

// Create Supabase client with service role
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

/**
 * Fetch channel analytics from YouTube API
 */
async function fetchChannelAnalytics(channelId: string): Promise<ChannelAnalytics | null> {
  if (!YOUTUBE_API_KEY) {
    console.error('YOUTUBE_API_KEY not configured');
    return null;
  }

  try {
    // Fetch channel info
    const channelUrl = new URL('https://www.googleapis.com/youtube/v3/channels');
    channelUrl.searchParams.set('part', 'snippet,statistics');
    channelUrl.searchParams.set('id', channelId);
    channelUrl.searchParams.set('key', YOUTUBE_API_KEY);

    const channelResponse = await fetch(channelUrl.toString());
    if (!channelResponse.ok) {
      console.error('Failed to fetch channel:', await channelResponse.text());
      return null;
    }

    const channelData = await channelResponse.json();
    const channel = channelData.items?.[0];
    if (!channel) {
      console.error('Channel not found:', channelId);
      return null;
    }

    // Fetch recent videos
    const uploadsPlaylistId = channel.contentDetails?.relatedPlaylists?.uploads;
    let recentVideos: ChannelAnalytics['recentVideos'] = [];
    let totalViewsLast30Days = 0;

    if (uploadsPlaylistId) {
      const videosUrl = new URL('https://www.googleapis.com/youtube/v3/playlistItems');
      videosUrl.searchParams.set('part', 'snippet');
      videosUrl.searchParams.set('playlistId', uploadsPlaylistId);
      videosUrl.searchParams.set('maxResults', '10');
      videosUrl.searchParams.set('key', YOUTUBE_API_KEY);

      const videosResponse = await fetch(videosUrl.toString());
      if (videosResponse.ok) {
        const videosData = await videosResponse.json();
        const videoIds = videosData.items?.map((item: { snippet: { resourceId: { videoId: string } } }) =>
          item.snippet.resourceId.videoId
        ).join(',');

        if (videoIds) {
          const statsUrl = new URL('https://www.googleapis.com/youtube/v3/videos');
          statsUrl.searchParams.set('part', 'statistics,snippet');
          statsUrl.searchParams.set('id', videoIds);
          statsUrl.searchParams.set('key', YOUTUBE_API_KEY);

          const statsResponse = await fetch(statsUrl.toString());
          if (statsResponse.ok) {
            const statsData = await statsResponse.json();
            const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;

            recentVideos = statsData.items?.map((video: {
              snippet: { title: string; publishedAt: string };
              statistics: { viewCount: string };
            }) => {
              const viewCount = parseInt(video.statistics.viewCount) || 0;
              const publishedAt = new Date(video.snippet.publishedAt);

              if (publishedAt.getTime() > thirtyDaysAgo) {
                totalViewsLast30Days += viewCount;
              }

              return {
                title: video.snippet.title,
                viewCount,
                publishedAt: video.snippet.publishedAt,
              };
            }) || [];
          }
        }
      }
    }

    const videoCount = parseInt(channel.statistics.videoCount) || 0;
    const viewCount = parseInt(channel.statistics.viewCount) || 0;

    return {
      channelTitle: channel.snippet.title,
      subscriberCount: parseInt(channel.statistics.subscriberCount) || 0,
      viewCount,
      videoCount,
      recentVideos,
      totalViewsLast30Days,
      avgViewsPerVideo: videoCount > 0 ? Math.round(viewCount / videoCount) : 0,
    };
  } catch (error) {
    console.error('Error fetching channel analytics:', error);
    return null;
  }
}

/**
 * Format number with K/M suffix
 */
function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

/**
 * Generate HTML email content
 */
function generateEmailHtml(
  report: PendingReport,
  analytics: ChannelAnalytics
): string {
  const periodLabel = report.frequency === 'weekly' ? 'Weekly' : 'Monthly';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${periodLabel} Channel Report</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #18181b; color: #fafafa; margin: 0; padding: 20px;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #27272a; border-radius: 16px; overflow: hidden;">

    <!-- Header -->
    <div style="background: linear-gradient(135deg, #a855f7 0%, #ec4899 100%); padding: 32px; text-align: center;">
      <h1 style="margin: 0; font-size: 24px; color: white;">${periodLabel} Channel Report</h1>
      <p style="margin: 8px 0 0; color: rgba(255,255,255,0.8); font-size: 14px;">${analytics.channelTitle}</p>
    </div>

    <!-- Stats -->
    <div style="padding: 24px;">
      <div style="display: flex; gap: 16px; margin-bottom: 24px;">
        <div style="flex: 1; background-color: #3f3f46; border-radius: 12px; padding: 16px; text-align: center;">
          <p style="margin: 0; font-size: 24px; font-weight: bold; color: #22c55e;">${formatNumber(analytics.subscriberCount)}</p>
          <p style="margin: 4px 0 0; font-size: 12px; color: #a1a1aa;">Subscribers</p>
        </div>
        <div style="flex: 1; background-color: #3f3f46; border-radius: 12px; padding: 16px; text-align: center;">
          <p style="margin: 0; font-size: 24px; font-weight: bold; color: #06b6d4;">${formatNumber(analytics.viewCount)}</p>
          <p style="margin: 4px 0 0; font-size: 12px; color: #a1a1aa;">Total Views</p>
        </div>
        <div style="flex: 1; background-color: #3f3f46; border-radius: 12px; padding: 16px; text-align: center;">
          <p style="margin: 0; font-size: 24px; font-weight: bold; color: #8b5cf6;">${analytics.videoCount}</p>
          <p style="margin: 4px 0 0; font-size: 12px; color: #a1a1aa;">Videos</p>
        </div>
      </div>

      <!-- Period Stats -->
      <div style="background-color: #3f3f46; border-radius: 12px; padding: 16px; margin-bottom: 24px;">
        <h3 style="margin: 0 0 12px; font-size: 14px; color: #a1a1aa;">Last 30 Days</h3>
        <p style="margin: 0; font-size: 20px; font-weight: bold; color: #fafafa;">
          ${formatNumber(analytics.totalViewsLast30Days)} views
        </p>
        <p style="margin: 4px 0 0; font-size: 12px; color: #71717a;">
          Average ${formatNumber(analytics.avgViewsPerVideo)} views per video
        </p>
      </div>

      <!-- Recent Videos -->
      ${analytics.recentVideos.length > 0 ? `
      <h3 style="margin: 0 0 12px; font-size: 14px; color: #a1a1aa;">Recent Videos</h3>
      <div style="space-y: 8px;">
        ${analytics.recentVideos.slice(0, 5).map(video => `
        <div style="background-color: #3f3f46; border-radius: 8px; padding: 12px; margin-bottom: 8px;">
          <p style="margin: 0; font-size: 14px; color: #fafafa; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${video.title}</p>
          <p style="margin: 4px 0 0; font-size: 12px; color: #71717a;">${formatNumber(video.viewCount)} views</p>
        </div>
        `).join('')}
      </div>
      ` : ''}

      <!-- CTA -->
      <div style="text-align: center; margin-top: 24px;">
        <a href="https://tubelytics.pro/?channel=https://youtube.com/channel/${report.channel_id}"
           style="display: inline-block; background: linear-gradient(135deg, #a855f7 0%, #ec4899 100%); color: white; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold;">
          View Full Analysis
        </a>
      </div>
    </div>

    <!-- Footer -->
    <div style="padding: 24px; text-align: center; border-top: 1px solid #3f3f46;">
      <p style="margin: 0; font-size: 12px; color: #71717a;">
        You're receiving this email because you enabled scheduled reports for this channel.
        <br><br>
        <a href="https://tubelytics.pro/profile" style="color: #a855f7;">Manage your scheduled reports</a>
      </p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * Send email via Resend
 */
async function sendEmail(
  to: string,
  subject: string,
  html: string
): Promise<boolean> {
  if (!RESEND_API_KEY) {
    console.error('RESEND_API_KEY not configured');
    return false;
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Tubelytics <reports@tubelytics.pro>',
        to: [to],
        subject,
        html,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Failed to send email:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

/**
 * Main handler
 */
Deno.serve(async (req: Request) => {
  // Verify request method
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    // Fetch pending reports
    const { data: pendingReports, error: fetchError } = await supabase
      .rpc('get_pending_reports');

    if (fetchError) {
      console.error('Error fetching pending reports:', fetchError);
      return new Response(JSON.stringify({ error: fetchError.message }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!pendingReports || pendingReports.length === 0) {
      return new Response(JSON.stringify({
        message: 'No pending reports',
        processed: 0,
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    console.log(`Processing ${pendingReports.length} pending reports`);

    let successCount = 0;
    let failCount = 0;

    for (const report of pendingReports as PendingReport[]) {
      try {
        // Fetch analytics
        const analytics = await fetchChannelAnalytics(report.channel_id);

        if (!analytics) {
          // Mark as failed
          await supabase.rpc('mark_report_sent', {
            p_report_id: report.report_id,
            p_success: false,
            p_error_message: 'Failed to fetch channel analytics',
          });
          failCount++;
          continue;
        }

        // Generate and send email
        const periodLabel = report.frequency === 'weekly' ? 'Weekly' : 'Monthly';
        const subject = `${periodLabel} Report: ${report.channel_title}`;
        const html = generateEmailHtml(report, analytics);

        const emailSent = await sendEmail(report.user_email, subject, html);

        // Mark report as sent
        await supabase.rpc('mark_report_sent', {
          p_report_id: report.report_id,
          p_success: emailSent,
          p_error_message: emailSent ? null : 'Failed to send email',
          p_report_data: analytics,
        });

        if (emailSent) {
          successCount++;
        } else {
          failCount++;
        }
      } catch (error) {
        console.error(`Error processing report ${report.report_id}:`, error);
        await supabase.rpc('mark_report_sent', {
          p_report_id: report.report_id,
          p_success: false,
          p_error_message: String(error),
        });
        failCount++;
      }
    }

    return new Response(JSON.stringify({
      message: 'Reports processed',
      total: pendingReports.length,
      success: successCount,
      failed: failCount,
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in send-scheduled-reports:', error);
    return new Response(JSON.stringify({ error: String(error) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});

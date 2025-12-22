import { NextRequest, NextResponse } from 'next/server';

const INDEXNOW_KEY = process.env.INDEXNOW_API_KEY;
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://creatix-yt.vercel.app';

interface IndexNowRequest {
  urls: string[];
}

/**
 * POST /api/indexnow
 * Notify search engines about URL changes via IndexNow protocol
 * Supports: Bing, Yandex, Seznam, Naver
 */
export async function POST(request: NextRequest) {
  try {
    // Validate API key is configured
    if (!INDEXNOW_KEY) {
      return NextResponse.json(
        { error: 'IndexNow API key not configured' },
        { status: 500 }
      );
    }

    const { urls }: IndexNowRequest = await request.json();

    // Validate URLs
    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return NextResponse.json(
        { error: 'URLs array is required' },
        { status: 400 }
      );
    }

    // Limit to 10,000 URLs per request (IndexNow limit)
    if (urls.length > 10000) {
      return NextResponse.json(
        { error: 'Maximum 10,000 URLs per request' },
        { status: 400 }
      );
    }

    const host = new URL(SITE_URL).host;

    // Submit to IndexNow API
    const response = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify({
        host,
        key: INDEXNOW_KEY,
        keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
        urlList: urls,
      }),
    });

    // IndexNow returns 200, 202 for success
    if (response.ok || response.status === 202) {
      return NextResponse.json({
        success: true,
        message: `Successfully submitted ${urls.length} URL(s) to IndexNow`,
        urlsSubmitted: urls.length,
      });
    }

    // Handle errors
    const errorText = await response.text();
    console.error('[IndexNow] Error:', response.status, errorText);

    return NextResponse.json(
      {
        success: false,
        error: `IndexNow API error: ${response.status}`,
        details: errorText,
      },
      { status: response.status }
    );
  } catch (error) {
    console.error('[IndexNow] Exception:', error);
    return NextResponse.json(
      { error: 'Failed to submit to IndexNow' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/indexnow
 * Health check endpoint
 */
export async function GET() {
  const isConfigured = !!INDEXNOW_KEY;

  return NextResponse.json({
    service: 'IndexNow',
    configured: isConfigured,
    supportedEngines: ['Bing', 'Yandex', 'Seznam', 'Naver'],
  });
}

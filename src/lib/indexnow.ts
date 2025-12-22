/**
 * IndexNow - Instant indexing protocol for search engines
 * Supports: Bing, Yandex, Seznam, Naver
 * @see https://www.indexnow.org/documentation
 */

const INDEXNOW_KEY = process.env.INDEXNOW_API_KEY;
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://creatix-yt.vercel.app';

interface IndexNowResponse {
  success: boolean;
  message?: string;
  urlsSubmitted?: number;
  error?: string;
}

/**
 * Submit URLs to IndexNow for instant indexing
 * Can be called from server-side code (API routes, server actions)
 *
 * @param urls - Array of full URLs to submit
 * @returns Promise with submission result
 *
 * @example
 * // Single URL
 * await submitToIndexNow(['https://creatix-yt.vercel.app/en/tools/new-tool']);
 *
 * // Multiple URLs
 * await submitToIndexNow([
 *   'https://creatix-yt.vercel.app/en/blog/post-1',
 *   'https://creatix-yt.vercel.app/es/blog/post-1',
 * ]);
 */
export async function submitToIndexNow(urls: string[]): Promise<IndexNowResponse> {
  if (!INDEXNOW_KEY) {
    console.warn('[IndexNow] API key not configured');
    return { success: false, error: 'API key not configured' };
  }

  if (!urls || urls.length === 0) {
    return { success: false, error: 'No URLs provided' };
  }

  try {
    const host = new URL(SITE_URL).host;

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

    if (response.ok || response.status === 202) {
      console.log(`[IndexNow] Submitted ${urls.length} URL(s) successfully`);
      return {
        success: true,
        message: `Submitted ${urls.length} URL(s) to IndexNow`,
        urlsSubmitted: urls.length,
      };
    }

    const errorText = await response.text();
    console.error('[IndexNow] Error:', response.status, errorText);
    return {
      success: false,
      error: `IndexNow API error: ${response.status}`,
    };
  } catch (error) {
    console.error('[IndexNow] Exception:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Generate full URLs for all locales
 * Useful when content exists in multiple languages
 *
 * @param path - Path without locale prefix (e.g., '/tools/thumbnail-previewer')
 * @param locales - Array of locale codes (defaults to ['en', 'es'])
 * @returns Array of full URLs for each locale
 *
 * @example
 * const urls = generateLocalizedUrls('/tools/new-tool');
 * // Returns:
 * // ['https://creatix-yt.vercel.app/en/tools/new-tool',
 * //  'https://creatix-yt.vercel.app/es/tools/new-tool']
 */
export function generateLocalizedUrls(
  path: string,
  locales: string[] = ['en', 'es']
): string[] {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return locales.map((locale) => `${SITE_URL}/${locale}${normalizedPath}`);
}

/**
 * Submit a path to IndexNow for all locales
 * Convenience function for multilingual sites
 *
 * @param path - Path without locale prefix
 * @returns Promise with submission result
 *
 * @example
 * await submitPathToIndexNow('/tools/new-feature');
 */
export async function submitPathToIndexNow(path: string): Promise<IndexNowResponse> {
  const urls = generateLocalizedUrls(path);
  return submitToIndexNow(urls);
}

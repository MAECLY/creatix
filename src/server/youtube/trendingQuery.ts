const REGION_RE = /^[A-Z]{2}$/;
const CATEGORY_RE = /^\d{1,3}$/;
const DEFAULT_MAX_RESULTS = 12;

/**
 * Validates the query locally, so bad input costs no quota and the 5-minute
 * fetch cache sees a small, normalized set of URLs. `null` when invalid.
 */
export function parseTrendingQuery(searchParams: URLSearchParams): { regionCode: string; categoryId: string; maxResults: number } | null {
  const regionCode = (searchParams.get('region') || 'US').toUpperCase();
  const categoryId = searchParams.get('category') || '';
  const rawMax = searchParams.get('maxResults');
  const maxResults = rawMax === null || rawMax === '' ? DEFAULT_MAX_RESULTS : Number(rawMax);
  if (!REGION_RE.test(regionCode)) return null;
  if (categoryId && !CATEGORY_RE.test(categoryId)) return null;
  if (!Number.isInteger(maxResults) || maxResults < 1 || maxResults > 50) return null;
  return { regionCode, categoryId: categoryId === '0' ? '' : categoryId, maxResults };
}

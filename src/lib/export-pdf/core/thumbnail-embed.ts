/**
 * Thumbnail Embedding Utilities
 * Fetch and embed YouTube thumbnails in PDF exports
 */

import type { jsPDF } from 'jspdf';
import { PDF_PAGE, PDF_COLORS, PDF_FONTS } from './branding';

/**
 * Widths and quality the Next.js image optimizer accepts with the default
 * config (`imageSizes` + `deviceSizes`, `qualities: [75]`). Any other
 * `w`/`q` answers 400 INVALID_IMAGE_OPTIMIZE_REQUEST.
 */
const NEXT_IMAGE_WIDTHS = [16, 32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920, 2048, 3840];
const NEXT_IMAGE_QUALITY = 75;

/** `/_next/image` URL for a thumbnail, snapped to the smallest allowed width >= `width`. */
export function nextImageProxyUrl(src: string, width: number): string {
  const w = NEXT_IMAGE_WIDTHS.find((allowed) => allowed >= width) ?? NEXT_IMAGE_WIDTHS[NEXT_IMAGE_WIDTHS.length - 1];
  return `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=${NEXT_IMAGE_QUALITY}`;
}


export interface ThumbnailData {
  url: string;
  title?: string;
  views?: number;
  videoId?: string;
}

export interface ThumbnailEmbedOptions {
  /** Maximum width in mm */
  maxWidth?: number;
  /** Maximum height in mm */
  maxHeight?: number;
  /** JPEG quality (0-1) for compression */
  quality?: number;
  /** Timeout for fetch in ms */
  timeout?: number;
}

const DEFAULT_OPTIONS: ThumbnailEmbedOptions = {
  maxWidth: 80,
  maxHeight: 45,
  quality: 0.8,
  timeout: 10000,
};

// Cache for fetched thumbnails to avoid re-fetching
const thumbnailCache = new Map<string, string>();

/**
 * Fetch a thumbnail image and convert it to base64
 * Uses Next.js image optimization proxy to avoid CORS issues
 *
 * @param thumbnailUrl - YouTube thumbnail URL
 * @param options - Fetch options
 * @returns Promise<string | null> - Base64 image data or null if failed
 */
export async function fetchThumbnailBase64(
  thumbnailUrl: string,
  options?: ThumbnailEmbedOptions
): Promise<string | null> {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  // Check cache first
  const cacheKey = `${thumbnailUrl}-${opts.maxWidth}-${opts.maxHeight}`;
  if (thumbnailCache.has(cacheKey)) {
    return thumbnailCache.get(cacheKey)!;
  }

  try {
    // Use Next.js image optimization proxy to handle CORS
    const proxyUrl = nextImageProxyUrl(thumbnailUrl, (opts.maxWidth || 80) * 4);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), opts.timeout);

    const response = await fetch(proxyUrl, {
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const blob = await response.blob();
    const base64 = await blobToBase64(blob);

    // Cache the result
    thumbnailCache.set(cacheKey, base64);

    return base64;
  } catch (error) {
    // Fallback: try direct fetch (may fail due to CORS)
    try {
      return await fetchThumbnailDirect(thumbnailUrl, opts);
    } catch {
      console.warn(`Failed to fetch thumbnail: ${thumbnailUrl}`, error);
      return null;
    }
  }
}

/**
 * Direct fetch attempt (may fail due to CORS)
 */
async function fetchThumbnailDirect(
  thumbnailUrl: string,
  options: ThumbnailEmbedOptions
): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    const timeoutId = setTimeout(() => {
      resolve(null);
    }, options.timeout || 10000);

    img.onload = () => {
      clearTimeout(timeoutId);
      try {
        const canvas = document.createElement('canvas');
        const scale = Math.min(
          (options.maxWidth || 80) * 4 / img.width,
          (options.maxHeight || 45) * 4 / img.height,
          1
        );
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg', options.quality || 0.8);
        resolve(base64);
      } catch {
        resolve(null);
      }
    };

    img.onerror = () => {
      clearTimeout(timeoutId);
      resolve(null);
    };

    img.src = thumbnailUrl;
  });
}

/**
 * Convert Blob to base64 string
 */
function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to convert blob to base64'));
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/**
 * Fetch multiple thumbnails in parallel with batching
 *
 * @param urls - Array of thumbnail URLs
 * @param options - Fetch options
 * @param batchSize - Number of concurrent fetches
 * @returns Promise<Map<string, string>> - Map of URL to base64
 */
export async function fetchThumbnailsBatch(
  urls: string[],
  options?: ThumbnailEmbedOptions,
  batchSize: number = 5
): Promise<Map<string, string>> {
  const results = new Map<string, string>();
  const uniqueUrls = [...new Set(urls)];

  // Process in batches
  for (let i = 0; i < uniqueUrls.length; i += batchSize) {
    const batch = uniqueUrls.slice(i, i + batchSize);

    const batchResults = await Promise.all(
      batch.map(async (url) => {
        const base64 = await fetchThumbnailBase64(url, options);
        return { url, base64 };
      })
    );

    batchResults.forEach(({ url, base64 }) => {
      if (base64) {
        results.set(url, base64);
      }
    });
  }

  return results;
}

/**
 * Add a single thumbnail to PDF
 *
 * @param doc - jsPDF document
 * @param imageData - Base64 image data
 * @param x - X position in mm
 * @param y - Y position in mm
 * @param width - Width in mm
 * @param height - Height in mm
 */
export function addThumbnailToPDF(
  doc: jsPDF,
  imageData: string,
  x: number,
  y: number,
  width: number,
  height: number
): void {
  try {
    // Add rounded corner effect with clip (optional, adds visual polish)
    doc.addImage(imageData, 'JPEG', x, y, width, height);
  } catch (error) {
    console.warn('Failed to add thumbnail to PDF:', error);
    // Draw placeholder rectangle
    doc.setFillColor(...PDF_COLORS.cardBg);
    doc.rect(x, y, width, height, 'F');
    doc.setFontSize(6);
    doc.setTextColor(...PDF_COLORS.textSecondary);
    doc.text('No image', x + width / 2, y + height / 2, { align: 'center' });
  }
}

/**
 * Add a thumbnail grid to PDF (for trending thumbnails, top videos, etc.)
 *
 * @param doc - jsPDF document
 * @param thumbnails - Array of thumbnail data with base64 images
 * @param startY - Starting Y position
 * @param options - Grid options
 * @returns number - Final Y position after the grid
 */
export function addThumbnailGrid(
  doc: jsPDF,
  thumbnails: Array<ThumbnailData & { imageData?: string }>,
  startY: number,
  options?: {
    columns?: number;
    thumbWidth?: number;
    thumbHeight?: number;
    spacing?: number;
    showTitle?: boolean;
    showViews?: boolean;
  }
): number {
  const {
    columns = 3,
    thumbWidth = 50,
    thumbHeight = 28,
    spacing = 5,
    showTitle = true,
    showViews = true,
  } = options || {};

  let currentY = startY;
  let currentX = PDF_PAGE.marginLeft;
  let col = 0;

  const rowHeight = thumbHeight + (showTitle ? 10 : 0) + (showViews ? 6 : 0) + spacing;

  for (const thumb of thumbnails) {
    // Check page break
    if (currentY + rowHeight > PDF_PAGE.height - PDF_PAGE.marginBottom) {
      doc.addPage();
      currentY = PDF_PAGE.marginTop;
    }

    // Calculate X position for this column
    const totalWidth = columns * thumbWidth + (columns - 1) * spacing;
    const startX = PDF_PAGE.marginLeft + (PDF_PAGE.contentWidth - totalWidth) / 2;
    currentX = startX + col * (thumbWidth + spacing);

    // Add thumbnail image
    if (thumb.imageData) {
      addThumbnailToPDF(doc, thumb.imageData, currentX, currentY, thumbWidth, thumbHeight);
    } else {
      // Placeholder
      doc.setFillColor(...PDF_COLORS.cardBg);
      doc.rect(currentX, currentY, thumbWidth, thumbHeight, 'F');
    }

    let textY = currentY + thumbHeight + 3;

    // Add title (truncated)
    if (showTitle && thumb.title) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(PDF_FONTS.tiny);
      doc.setTextColor(...PDF_COLORS.textPrimary);
      const maxChars = Math.floor(thumbWidth / 1.8);
      const title = thumb.title.length > maxChars
        ? thumb.title.substring(0, maxChars - 2) + '...'
        : thumb.title;
      doc.text(title, currentX, textY);
      textY += 4;
    }

    // Add views
    if (showViews && thumb.views !== undefined) {
      doc.setFontSize(PDF_FONTS.tiny);
      doc.setTextColor(...PDF_COLORS.textSecondary);
      const viewsText = formatViews(thumb.views);
      doc.text(viewsText, currentX, textY);
    }

    // Move to next column
    col++;
    if (col >= columns) {
      col = 0;
      currentY += rowHeight;
    }
  }

  // If we ended mid-row, advance to next row
  if (col > 0) {
    currentY += rowHeight;
  }

  return currentY;
}

/**
 * Format view count for display
 */
function formatViews(views: number): string {
  if (views >= 1_000_000) {
    return `${(views / 1_000_000).toFixed(1)}M views`;
  }
  if (views >= 1_000) {
    return `${(views / 1_000).toFixed(1)}K views`;
  }
  return `${views} views`;
}

/**
 * Add a video row with thumbnail to PDF (for top videos list)
 *
 * @param doc - jsPDF document
 * @param video - Video data
 * @param y - Y position
 * @param rank - Rank number (1-10)
 * @returns number - Height of the row
 */
export function addVideoRowWithThumbnail(
  doc: jsPDF,
  video: {
    imageData?: string;
    title: string;
    views: number;
    likes?: number;
    publishedAt?: string;
  },
  y: number,
  rank?: number
): number {
  const thumbWidth = 35;
  const thumbHeight = 20;
  const rowHeight = 24;

  // Rank badge
  if (rank !== undefined) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(PDF_FONTS.body);
    doc.setTextColor(...PDF_COLORS.primary);
    doc.text(`#${rank}`, PDF_PAGE.marginLeft, y + 12);
  }

  const thumbX = PDF_PAGE.marginLeft + (rank !== undefined ? 12 : 0);

  // Thumbnail
  if (video.imageData) {
    addThumbnailToPDF(doc, video.imageData, thumbX, y + 2, thumbWidth, thumbHeight);
  } else {
    doc.setFillColor(...PDF_COLORS.cardBg);
    doc.rect(thumbX, y + 2, thumbWidth, thumbHeight, 'F');
  }

  const textX = thumbX + thumbWidth + 5;
  const maxTitleWidth = PDF_PAGE.width - PDF_PAGE.marginRight - textX;

  // Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(PDF_FONTS.small);
  doc.setTextColor(...PDF_COLORS.textPrimary);
  const maxChars = Math.floor(maxTitleWidth / 2);
  const title = video.title.length > maxChars
    ? video.title.substring(0, maxChars - 2) + '...'
    : video.title;
  doc.text(title, textX, y + 8);

  // Stats
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(PDF_FONTS.tiny);
  doc.setTextColor(...PDF_COLORS.textSecondary);
  const stats = [formatViews(video.views)];
  if (video.likes) {
    stats.push(`${formatViews(video.likes).replace(' views', '')} likes`);
  }
  if (video.publishedAt) {
    stats.push(new Date(video.publishedAt).toLocaleDateString());
  }
  doc.text(stats.join(' | '), textX, y + 16);

  return rowHeight;
}

/**
 * Clear the thumbnail cache
 */
export function clearThumbnailCache(): void {
  thumbnailCache.clear();
}

/**
 * Get cache size
 */
export function getThumbnailCacheSize(): number {
  return thumbnailCache.size;
}

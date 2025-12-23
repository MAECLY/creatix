/**
 * Creatix PDF Branding - Colors, Header, Footer
 * Consistent branding across all PDF exports
 */

import type { jsPDF } from 'jspdf';

// RGB color type for jsPDF
export type RGB = [number, number, number];

// Creatix brand colors for PDF (RGB format)
export const PDF_COLORS = {
  // Background colors
  pageBg: [24, 24, 27] as RGB,        // #18181b (zinc-900)
  cardBg: [39, 39, 42] as RGB,        // #27272a (zinc-800)
  sectionBg: [63, 63, 70] as RGB,     // #3f3f46 (zinc-700)

  // Primary brand colors
  primary: [6, 182, 212] as RGB,      // #06b6d4 (cyan-500)
  primaryDark: [8, 145, 178] as RGB,  // #0891b2 (cyan-600)
  secondary: [124, 58, 237] as RGB,   // #7c3aed (purple-600)
  accent: [0, 229, 255] as RGB,       // #00e5ff (bright cyan)

  // Text colors
  textPrimary: [229, 231, 235] as RGB,   // #e5e7eb (zinc-200)
  textSecondary: [161, 161, 170] as RGB, // #a1a1aa (zinc-400)
  textMuted: [113, 113, 122] as RGB,     // #71717a (zinc-500)
  textDark: [24, 24, 27] as RGB,         // #18181b (for light backgrounds)

  // Semantic colors
  success: [16, 185, 129] as RGB,     // #10b981 (emerald-500)
  warning: [245, 158, 11] as RGB,     // #f59e0b (amber-500)
  error: [239, 68, 68] as RGB,        // #ef4444 (red-500)
  info: [59, 130, 246] as RGB,        // #3b82f6 (blue-500)

  // Chart colors palette
  chartColors: [
    [6, 182, 212] as RGB,    // cyan
    [139, 92, 246] as RGB,   // purple
    [245, 158, 11] as RGB,   // amber
    [16, 185, 129] as RGB,   // emerald
    [239, 68, 68] as RGB,    // red
    [236, 72, 153] as RGB,   // pink
    [59, 130, 246] as RGB,   // blue
    [234, 179, 8] as RGB,    // yellow
  ],

  // White and black
  white: [255, 255, 255] as RGB,
  black: [0, 0, 0] as RGB,
} as const;

// Font sizes for PDF
export const PDF_FONTS = {
  title: 24,
  subtitle: 16,
  heading: 14,
  subheading: 12,
  body: 10,
  small: 8,
  tiny: 6,
} as const;

// Page dimensions (A4)
export const PDF_PAGE = {
  width: 210,
  height: 297,
  marginLeft: 15,
  marginRight: 15,
  marginTop: 20,
  marginBottom: 20,
  contentWidth: 180, // 210 - 15 - 15
} as const;

// Creatix ASCII logo for branded header (simplified for PDF)
export const CREATIX_LOGO_TEXT = 'CREATIX';

/**
 * Add branded header to PDF page
 */
export function addBrandedHeader(
  doc: jsPDF,
  title: string,
  options?: {
    channelName?: string;
    channelThumbnail?: string;
    subtitle?: string;
  }
): number {
  const { channelName, subtitle } = options || {};

  // Header background gradient effect (solid color for PDF)
  doc.setFillColor(...PDF_COLORS.cardBg);
  doc.rect(0, 0, PDF_PAGE.width, 35, 'F');

  // Accent line at top
  doc.setFillColor(...PDF_COLORS.primary);
  doc.rect(0, 0, PDF_PAGE.width, 2, 'F');

  // CREATIX logo text
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(PDF_FONTS.title);
  doc.setTextColor(...PDF_COLORS.primary);
  doc.text('CREATIX', PDF_PAGE.marginLeft, 15);

  // Small "YT" suffix
  doc.setFontSize(PDF_FONTS.small);
  doc.setTextColor(...PDF_COLORS.textSecondary);
  const logoWidth = doc.getTextWidth('CREATIX');
  doc.text('YT', PDF_PAGE.marginLeft + logoWidth + 2, 15);

  // Title on the right
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(PDF_FONTS.heading);
  doc.setTextColor(...PDF_COLORS.textPrimary);
  doc.text(title, PDF_PAGE.width - PDF_PAGE.marginRight, 15, { align: 'right' });

  // Channel name or subtitle below
  if (channelName || subtitle) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(PDF_FONTS.small);
    doc.setTextColor(...PDF_COLORS.textSecondary);
    doc.text(
      channelName || subtitle || '',
      PDF_PAGE.width - PDF_PAGE.marginRight,
      22,
      { align: 'right' }
    );
  }

  // Date on the left below logo
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(PDF_FONTS.tiny);
  doc.setTextColor(...PDF_COLORS.textMuted);
  const date = new Date().toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  doc.text(date, PDF_PAGE.marginLeft, 22);

  // Separator line
  doc.setDrawColor(...PDF_COLORS.sectionBg);
  doc.setLineWidth(0.5);
  doc.line(PDF_PAGE.marginLeft, 32, PDF_PAGE.width - PDF_PAGE.marginRight, 32);

  // Return the Y position after header
  return 40;
}

/**
 * Add branded footer to PDF page
 */
export function addBrandedFooter(
  doc: jsPDF,
  pageNum: number,
  totalPages: number
): void {
  const footerY = PDF_PAGE.height - 12;

  // Footer background
  doc.setFillColor(...PDF_COLORS.cardBg);
  doc.rect(0, PDF_PAGE.height - 18, PDF_PAGE.width, 18, 'F');

  // Footer separator line
  doc.setDrawColor(...PDF_COLORS.sectionBg);
  doc.setLineWidth(0.3);
  doc.line(PDF_PAGE.marginLeft, PDF_PAGE.height - 18, PDF_PAGE.width - PDF_PAGE.marginRight, PDF_PAGE.height - 18);

  // Creatix branding on left
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(PDF_FONTS.tiny);
  doc.setTextColor(...PDF_COLORS.textMuted);
  doc.text('creatix-yt.vercel.app', PDF_PAGE.marginLeft, footerY);

  // Page number centered
  doc.setTextColor(...PDF_COLORS.textSecondary);
  doc.text(
    `${pageNum} / ${totalPages}`,
    PDF_PAGE.width / 2,
    footerY,
    { align: 'center' }
  );

  // Ko-fi link on right
  doc.setTextColor(...PDF_COLORS.textMuted);
  doc.text('ko-fi.com/migelangelec', PDF_PAGE.width - PDF_PAGE.marginRight, footerY, { align: 'right' });
}

/**
 * Add section header with styling
 */
export function addSectionHeader(
  doc: jsPDF,
  title: string,
  yPosition: number,
  options?: {
    icon?: string;
    accentColor?: RGB;
  }
): number {
  const { accentColor = PDF_COLORS.primary } = options || {};

  // Accent bar
  doc.setFillColor(...accentColor);
  doc.rect(PDF_PAGE.marginLeft, yPosition, 3, 8, 'F');

  // Section title - use accent color for colorful visibility
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(PDF_FONTS.subheading);
  doc.setTextColor(...accentColor);
  doc.text(title, PDF_PAGE.marginLeft + 6, yPosition + 6);

  // Separator line
  doc.setDrawColor(...PDF_COLORS.sectionBg);
  doc.setLineWidth(0.3);
  doc.line(PDF_PAGE.marginLeft, yPosition + 12, PDF_PAGE.width - PDF_PAGE.marginRight, yPosition + 12);

  return yPosition + 18;
}

/**
 * Get tier badge color
 */
export function getTierColor(tier: 'free' | 'supporter' | 'pro' | 'vip'): RGB {
  switch (tier) {
    case 'free':
      return PDF_COLORS.textMuted;
    case 'supporter':
      return PDF_COLORS.info;
    case 'pro':
      return PDF_COLORS.secondary;
    case 'vip':
      return PDF_COLORS.warning;
    default:
      return PDF_COLORS.textMuted;
  }
}

/**
 * Format large numbers for PDF display
 */
export function formatNumber(value: number): string {
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(1)}B`;
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1)}K`;
  }
  return value.toLocaleString();
}

/**
 * Format duration in seconds to human-readable string
 */
export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds}s`;
  }
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (minutes < 60) {
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}:${remainingMinutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
}

/**
 * Format percentage
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Format currency
 */
export function formatCurrency(value: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

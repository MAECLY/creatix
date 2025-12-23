/**
 * Creatix XLSX Styles
 * Consistent styling for Excel exports using exceljs
 */

import type { Style, Fill, Border, Font, Alignment } from 'exceljs';

// ARGB color format for ExcelJS (Alpha + RGB)
export const COLORS = {
  // Primary brand colors
  primary: 'FF06B6D4',         // Cyan-500
  primaryDark: 'FF0891B2',     // Cyan-600
  secondary: 'FF7C3AED',       // Purple-600
  accent: 'FF00E5FF',          // Bright cyan

  // Background colors
  background: 'FF18181B',      // zinc-900
  surface: 'FF27272A',         // zinc-800
  surfaceLight: 'FF3F3F46',    // zinc-700
  card: 'FF52525B',            // zinc-600

  // Text colors
  text: 'FFE4E4E7',            // zinc-200
  textSecondary: 'FFA1A1AA',   // zinc-400
  textMuted: 'FF71717A',       // zinc-500
  textDark: 'FF18181B',        // For light backgrounds

  // Semantic colors
  success: 'FF10B981',         // Emerald-500
  successLight: 'FF34D399',    // Emerald-400
  warning: 'FFF59E0B',         // Amber-500
  warningLight: 'FFFBBF24',    // Amber-400
  error: 'FFEF4444',           // Red-500
  errorLight: 'FFF87171',      // Red-400
  info: 'FF3B82F6',            // Blue-500
  infoLight: 'FF60A5FA',       // Blue-400

  // Chart colors (for alternating rows, categories, etc.)
  chart1: 'FF06B6D4',          // Cyan
  chart2: 'FF8B5CF6',          // Purple
  chart3: 'FFF59E0B',          // Amber
  chart4: 'FF10B981',          // Emerald
  chart5: 'FFEF4444',          // Red
  chart6: 'FFEC4899',          // Pink
  chart7: 'FF3B82F6',          // Blue
  chart8: 'FFEAB308',          // Yellow

  // White and black
  white: 'FFFFFFFF',
  black: 'FF000000',
} as const;

// Border styles
const thinBorder: Partial<Border> = {
  style: 'thin',
  color: { argb: COLORS.surfaceLight },
};

const mediumBorder: Partial<Border> = {
  style: 'medium',
  color: { argb: COLORS.primary },
};

// Common border configurations
export const BORDERS = {
  thin: {
    top: thinBorder,
    left: thinBorder,
    bottom: thinBorder,
    right: thinBorder,
  } as Partial<Record<'top' | 'left' | 'bottom' | 'right', Partial<Border>>>,

  header: {
    top: mediumBorder,
    left: mediumBorder,
    bottom: mediumBorder,
    right: mediumBorder,
  } as Partial<Record<'top' | 'left' | 'bottom' | 'right', Partial<Border>>>,

  bottom: {
    bottom: thinBorder,
  } as Partial<Record<'top' | 'left' | 'bottom' | 'right', Partial<Border>>>,
};

// Fill patterns
export const FILLS = {
  primary: {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: COLORS.primary },
  } as Fill,

  secondary: {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: COLORS.secondary },
  } as Fill,

  surface: {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: COLORS.surface },
  } as Fill,

  surfaceLight: {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: COLORS.surfaceLight },
  } as Fill,

  success: {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: COLORS.success },
  } as Fill,

  warning: {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: COLORS.warning },
  } as Fill,

  error: {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: COLORS.error },
  } as Fill,

  white: {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: COLORS.white },
  } as Fill,
};

// Font configurations
export const FONTS = {
  title: {
    name: 'Calibri',
    size: 18,
    bold: true,
    color: { argb: COLORS.primary },
  } as Partial<Font>,

  subtitle: {
    name: 'Calibri',
    size: 14,
    bold: true,
    color: { argb: COLORS.text },
  } as Partial<Font>,

  header: {
    name: 'Calibri',
    size: 11,
    bold: true,
    color: { argb: COLORS.white },
  } as Partial<Font>,

  headerDark: {
    name: 'Calibri',
    size: 11,
    bold: true,
    color: { argb: COLORS.textDark },
  } as Partial<Font>,

  body: {
    name: 'Calibri',
    size: 10,
    color: { argb: COLORS.textDark },
  } as Partial<Font>,

  bodyLight: {
    name: 'Calibri',
    size: 10,
    color: { argb: COLORS.text },
  } as Partial<Font>,

  bodyBold: {
    name: 'Calibri',
    size: 10,
    bold: true,
    color: { argb: COLORS.textDark },
  } as Partial<Font>,

  small: {
    name: 'Calibri',
    size: 9,
    color: { argb: COLORS.textSecondary },
  } as Partial<Font>,

  link: {
    name: 'Calibri',
    size: 10,
    color: { argb: COLORS.info },
    underline: true,
  } as Partial<Font>,

  success: {
    name: 'Calibri',
    size: 10,
    bold: true,
    color: { argb: COLORS.success },
  } as Partial<Font>,

  warning: {
    name: 'Calibri',
    size: 10,
    bold: true,
    color: { argb: COLORS.warning },
  } as Partial<Font>,

  error: {
    name: 'Calibri',
    size: 10,
    bold: true,
    color: { argb: COLORS.error },
  } as Partial<Font>,
};

// Alignment configurations
export const ALIGNMENTS = {
  center: {
    vertical: 'middle',
    horizontal: 'center',
  } as Partial<Alignment>,

  left: {
    vertical: 'middle',
    horizontal: 'left',
  } as Partial<Alignment>,

  right: {
    vertical: 'middle',
    horizontal: 'right',
  } as Partial<Alignment>,

  wrapCenter: {
    vertical: 'middle',
    horizontal: 'center',
    wrapText: true,
  } as Partial<Alignment>,

  wrapLeft: {
    vertical: 'middle',
    horizontal: 'left',
    wrapText: true,
  } as Partial<Alignment>,
};

// Complete style presets
export const STYLES = {
  // Title row (merged cells at top)
  title: {
    font: FONTS.title,
    alignment: ALIGNMENTS.center,
    fill: FILLS.white,
  } as Partial<Style>,

  // Subtitle
  subtitle: {
    font: FONTS.subtitle,
    alignment: ALIGNMENTS.center,
    fill: FILLS.white,
  } as Partial<Style>,

  // Table header cells
  tableHeader: {
    font: FONTS.header,
    fill: FILLS.primary,
    alignment: ALIGNMENTS.center,
    border: BORDERS.thin,
  } as Partial<Style>,

  // Secondary header (for sub-sections) - light text on dark background
  tableHeaderSecondary: {
    font: FONTS.header,
    fill: FILLS.surfaceLight,
    alignment: ALIGNMENTS.center,
    border: BORDERS.thin,
  } as Partial<Style>,

  // Normal data cells
  dataCell: {
    font: FONTS.body,
    fill: FILLS.white,
    alignment: ALIGNMENTS.left,
    border: BORDERS.thin,
  } as Partial<Style>,

  // Centered data cells (for numbers, etc.)
  dataCellCenter: {
    font: FONTS.body,
    fill: FILLS.white,
    alignment: ALIGNMENTS.center,
    border: BORDERS.thin,
  } as Partial<Style>,

  // Right-aligned data cells (for currency, etc.)
  dataCellRight: {
    font: FONTS.body,
    fill: FILLS.white,
    alignment: ALIGNMENTS.right,
    border: BORDERS.thin,
  } as Partial<Style>,

  // Alternating row style (light text on dark background)
  dataCellAlt: {
    font: FONTS.bodyLight,
    fill: FILLS.surface,
    alignment: ALIGNMENTS.left,
    border: BORDERS.thin,
  } as Partial<Style>,

  // Bold data cell (for totals, etc.)
  dataCellBold: {
    font: FONTS.bodyBold,
    fill: FILLS.white,
    alignment: ALIGNMENTS.left,
    border: BORDERS.thin,
  } as Partial<Style>,

  // Success highlight
  successCell: {
    font: FONTS.success,
    fill: FILLS.white,
    alignment: ALIGNMENTS.center,
    border: BORDERS.thin,
  } as Partial<Style>,

  // Warning highlight
  warningCell: {
    font: FONTS.warning,
    fill: FILLS.white,
    alignment: ALIGNMENTS.center,
    border: BORDERS.thin,
  } as Partial<Style>,

  // Error highlight
  errorCell: {
    font: FONTS.error,
    fill: FILLS.white,
    alignment: ALIGNMENTS.center,
    border: BORDERS.thin,
  } as Partial<Style>,

  // Link cell
  linkCell: {
    font: FONTS.link,
    fill: FILLS.white,
    alignment: ALIGNMENTS.left,
    border: BORDERS.thin,
  } as Partial<Style>,

  // Footer row
  footer: {
    font: FONTS.small,
    fill: FILLS.white,
    alignment: ALIGNMENTS.center,
  } as Partial<Style>,
};

// Number format patterns
export const NUMBER_FORMATS = {
  number: '#,##0',
  decimal: '#,##0.00',
  percentage: '0.00%',
  percentageWhole: '0%',
  currency: '$#,##0.00',
  currencyWhole: '$#,##0',
  date: 'YYYY-MM-DD',
  dateTime: 'YYYY-MM-DD HH:mm',
  duration: '[h]:mm:ss',
  views: '#,##0 "views"',
  subscribers: '#,##0 "subs"',
};

// Column width presets (in Excel units, roughly characters)
export const COLUMN_WIDTHS = {
  tiny: 8,
  small: 12,
  medium: 18,
  large: 25,
  extraLarge: 35,
  title: 50,
  url: 60,
};

// Row height presets
export const ROW_HEIGHTS = {
  header: 25,
  title: 35,
  normal: 18,
  compact: 15,
};

/**
 * Get alternating row style based on row index
 */
export function getAlternatingStyle(rowIndex: number): Partial<Style> {
  return rowIndex % 2 === 0 ? STYLES.dataCell : STYLES.dataCellAlt;
}

/**
 * Get chart color by index (cycles through chart colors)
 */
export function getChartColor(index: number): string {
  const chartColors = [
    COLORS.chart1,
    COLORS.chart2,
    COLORS.chart3,
    COLORS.chart4,
    COLORS.chart5,
    COLORS.chart6,
    COLORS.chart7,
    COLORS.chart8,
  ];
  return chartColors[index % chartColors.length];
}

/**
 * Get semantic color based on value thresholds
 */
export function getSemanticColor(
  value: number,
  thresholds: { warning?: number; error?: number; inverse?: boolean }
): string {
  const { warning = 50, error = 25, inverse = false } = thresholds;

  if (inverse) {
    // Higher is worse (e.g., error rate)
    if (value >= error) return COLORS.error;
    if (value >= warning) return COLORS.warning;
    return COLORS.success;
  } else {
    // Higher is better (e.g., engagement rate)
    if (value <= error) return COLORS.error;
    if (value <= warning) return COLORS.warning;
    return COLORS.success;
  }
}

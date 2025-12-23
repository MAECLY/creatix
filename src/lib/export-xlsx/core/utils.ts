/**
 * Creatix XLSX Utilities
 * Formatting helpers and common utilities for Excel exports
 */

import { NUMBER_FORMATS } from './styles';

/**
 * Format a large number with K/M/B suffix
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
 * Format a number for Excel (returns number, not string)
 * Excel will handle the formatting via numFmt
 */
export function formatNumberForExcel(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === 'number') {
    return value;
  }
  const parsed = parseFloat(value);
  return isNaN(parsed) ? null : parsed;
}

/**
 * Format percentage for display
 */
export function formatPercentage(value: number, decimals: number = 2): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Format percentage for Excel (0-1 range)
 */
export function formatPercentageForExcel(value: number): number {
  // Excel expects percentages as decimals (e.g., 0.5 for 50%)
  return value > 1 ? value / 100 : value;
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

/**
 * Format duration in seconds to readable string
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
 * Parse ISO 8601 duration (e.g., PT17M23S) to readable string
 */
export function parseIsoDuration(isoDuration: string): string {
  if (!isoDuration || !isoDuration.startsWith('PT')) {
    return isoDuration || '';
  }

  const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) {
    return isoDuration;
  }

  const hours = parseInt(match[1] || '0', 10);
  const minutes = parseInt(match[2] || '0', 10);
  const seconds = parseInt(match[3] || '0', 10);

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Format duration for Excel (as decimal hours)
 */
export function formatDurationForExcel(seconds: number): number {
  return seconds / 86400; // Excel stores time as fraction of a day
}

/**
 * Format date for Excel
 */
export function formatDateForExcel(dateString: string | Date): Date | null {
  try {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return isNaN(date.getTime()) ? null : date;
  } catch {
    return null;
  }
}

/**
 * Format date for display
 */
export function formatDate(dateString: string | Date, locale: 'es' | 'en' = 'es'): string {
  try {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return date.toLocaleDateString(locale === 'es' ? 'es-ES' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '-';
  }
}

/**
 * Truncate text to max length with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Sanitize text for Excel (remove special characters that might cause issues)
 */
export function sanitizeForExcel(text: string | null | undefined): string {
  if (!text) return '';
  // Remove characters that might be interpreted as formulas
  return text.replace(/^[=+\-@]/, "'$&");
}

/**
 * Get the appropriate number format for a column type
 */
export function getNumberFormat(type: string): string {
  switch (type) {
    case 'number':
      return NUMBER_FORMATS.number;
    case 'decimal':
      return NUMBER_FORMATS.decimal;
    case 'percentage':
      return NUMBER_FORMATS.percentage;
    case 'currency':
      return NUMBER_FORMATS.currency;
    case 'date':
      return NUMBER_FORMATS.date;
    case 'duration':
      return NUMBER_FORMATS.duration;
    case 'views':
      return NUMBER_FORMATS.views;
    default:
      return '';
  }
}

/**
 * Generate a safe filename for download
 */
export function generateFilename(
  toolName: string,
  channelName?: string,
  suffix?: string
): string {
  const parts: string[] = [];

  // Add tool name
  parts.push(sanitizeFilename(toolName));

  // Add channel name if provided
  if (channelName) {
    parts.push(sanitizeFilename(channelName));
  }

  // Add date
  parts.push(new Date().toISOString().split('T')[0]);

  // Add suffix if provided
  if (suffix) {
    parts.push(suffix);
  }

  return parts.join('_') + '.xlsx';
}

/**
 * Sanitize a string for use as a filename
 */
function sanitizeFilename(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with dashes
    .replace(/-+/g, '-') // Remove consecutive dashes
    .toLowerCase()
    .substring(0, 50); // Limit length
}

/**
 * Calculate column widths based on content
 */
export function calculateColumnWidths(
  headers: string[],
  data: Record<string, unknown>[],
  minWidth: number = 10,
  maxWidth: number = 50
): number[] {
  return headers.map((header, index) => {
    // Start with header length
    let maxLength = header.length;

    // Check each row
    data.forEach((row) => {
      const value = Object.values(row)[index];
      const length = String(value || '').length;
      if (length > maxLength) {
        maxLength = length;
      }
    });

    // Apply min/max constraints and convert to Excel width units
    // Excel width is roughly characters * 1.2
    const width = Math.min(Math.max(maxLength * 1.2, minWidth), maxWidth);
    return Math.ceil(width);
  });
}

/**
 * Split data into chunks for pagination or batch processing
 */
export function chunkArray<T>(array: T[], chunkSize: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += chunkSize) {
    chunks.push(array.slice(i, i + chunkSize));
  }
  return chunks;
}

/**
 * Sort data by a specific key
 */
export function sortData<T extends Record<string, unknown>>(
  data: T[],
  key: keyof T,
  direction: 'asc' | 'desc' = 'desc'
): T[] {
  return [...data].sort((a, b) => {
    const aVal = a[key];
    const bVal = b[key];

    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return direction === 'asc' ? aVal - bVal : bVal - aVal;
    }

    const aStr = String(aVal || '');
    const bStr = String(bVal || '');
    return direction === 'asc'
      ? aStr.localeCompare(bStr)
      : bStr.localeCompare(aStr);
  });
}

/**
 * Calculate basic statistics for a numeric array
 */
export function calculateStats(values: number[]): {
  sum: number;
  avg: number;
  min: number;
  max: number;
  count: number;
} {
  if (values.length === 0) {
    return { sum: 0, avg: 0, min: 0, max: 0, count: 0 };
  }

  const sum = values.reduce((a, b) => a + b, 0);
  return {
    sum,
    avg: sum / values.length,
    min: Math.min(...values),
    max: Math.max(...values),
    count: values.length,
  };
}

/**
 * Group data by a key
 */
export function groupBy<T extends Record<string, unknown>>(
  data: T[],
  key: keyof T
): Record<string, T[]> {
  return data.reduce((groups, item) => {
    const groupKey = String(item[key] || 'Other');
    if (!groups[groupKey]) {
      groups[groupKey] = [];
    }
    groups[groupKey].push(item);
    return groups;
  }, {} as Record<string, T[]>);
}

/**
 * Convert RGB to ARGB for ExcelJS
 */
export function rgbToArgb(r: number, g: number, b: number, a: number = 255): string {
  const toHex = (n: number) => n.toString(16).padStart(2, '0').toUpperCase();
  return `${toHex(a)}${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Convert hex color to ARGB for ExcelJS
 */
export function hexToArgb(hex: string): string {
  // Remove # if present
  hex = hex.replace(/^#/, '');

  // Handle 3-character hex
  if (hex.length === 3) {
    hex = hex.split('').map(c => c + c).join('');
  }

  // Ensure 6 characters
  if (hex.length !== 6) {
    return 'FF000000'; // Default to black
  }

  return `FF${hex.toUpperCase()}`;
}

/**
 * Check if running in browser environment
 */
export function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

/**
 * Delay utility for rate limiting or animation
 */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

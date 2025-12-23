/**
 * CreatixPDF - Enhanced jsPDF wrapper with Creatix branding
 * Provides a high-level API for creating branded PDF documents
 */

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  PDF_COLORS,
  PDF_FONTS,
  PDF_PAGE,
  addBrandedHeader,
  addBrandedFooter,
  addSectionHeader,
  formatNumber,
  formatDuration,
  formatCurrency,
  type RGB,
} from './branding';
import { addThumbnailGrid, addVideoRowWithThumbnail, type ThumbnailData } from './thumbnail-embed';

export interface CreatixPDFOptions {
  /** Document title shown in header */
  title: string;
  /** Optional subtitle */
  subtitle?: string;
  /** User's tier for feature gating */
  tier: 'pro' | 'vip';
  /** Document locale for formatting */
  locale: 'es' | 'en';
  /** Optional channel name */
  channelName?: string;
  /** Optional channel thumbnail (base64) */
  channelThumbnail?: string;
}

export interface TableColumn {
  header: string;
  dataKey: string;
  width?: number;
  align?: 'left' | 'center' | 'right';
  format?: 'number' | 'currency' | 'percentage' | 'duration' | 'date' | 'text';
}

export interface TableRow {
  [key: string]: string | number | boolean | null | undefined;
}

/**
 * CreatixPDF - High-level PDF document builder
 */
export class CreatixPDF {
  private doc: jsPDF;
  private options: CreatixPDFOptions;
  private currentY: number;
  private pageCount: number;
  private contentStartY: number;

  constructor(options: CreatixPDFOptions) {
    this.options = options;
    this.pageCount = 1;

    // Initialize jsPDF with A4 size
    this.doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    // Set document properties
    this.doc.setProperties({
      title: options.title,
      subject: `Creatix YT Report - ${options.title}`,
      author: 'Creatix YT',
      creator: 'Creatix YT (creatix-yt.vercel.app)',
    });

    // Add header to first page
    this.currentY = addBrandedHeader(this.doc, options.title, {
      channelName: options.channelName,
      subtitle: options.subtitle,
    });

    this.contentStartY = this.currentY;
  }

  /**
   * Get current Y position
   */
  getCurrentY(): number {
    return this.currentY;
  }

  /**
   * Set current Y position
   */
  setCurrentY(y: number): void {
    this.currentY = y;
  }

  /**
   * Check if we need a page break and add one if necessary
   * @param requiredSpace - Space needed in mm
   * @returns boolean - True if a new page was added
   */
  checkPageBreak(requiredSpace: number): boolean {
    const availableSpace = PDF_PAGE.height - PDF_PAGE.marginBottom - this.currentY;

    if (availableSpace < requiredSpace) {
      this.newPage();
      return true;
    }

    return false;
  }

  /**
   * Add a new page with header
   */
  newPage(): void {
    this.doc.addPage();
    this.pageCount++;
    this.currentY = addBrandedHeader(this.doc, this.options.title, {
      channelName: this.options.channelName,
    });
  }

  /**
   * Add a section header
   */
  addSection(title: string, accentColor?: RGB): number {
    this.checkPageBreak(25);
    this.currentY = addSectionHeader(this.doc, title, this.currentY, { accentColor });
    return this.currentY;
  }

  /**
   * Add a styled table using autoTable
   */
  addTable(
    columns: TableColumn[],
    data: TableRow[],
    options?: {
      title?: string;
      startY?: number;
      alternateRowColors?: boolean;
      compact?: boolean;
    }
  ): number {
    const { title, startY, alternateRowColors = true, compact = false } = options || {};

    // Add title if provided
    if (title) {
      this.checkPageBreak(15);
      this.doc.setFont('helvetica', 'bold');
      this.doc.setFontSize(PDF_FONTS.body);
      this.doc.setTextColor(...PDF_COLORS.textPrimary);
      this.doc.text(title, PDF_PAGE.marginLeft, this.currentY);
      this.currentY += 6;
    }

    // Prepare column definitions for autoTable
    const columnDefs = columns.map((col) => ({
      header: col.header,
      dataKey: col.dataKey,
    }));

    // Prepare row data with formatting
    const formattedData = data.map((row) => {
      const formattedRow: Record<string, string> = {};
      columns.forEach((col) => {
        const value = row[col.dataKey];
        formattedRow[col.dataKey] = this.formatValue(value, col.format);
      });
      return formattedRow;
    });

    // Define column widths
    const columnStyles: Record<string, { cellWidth?: number; halign?: 'left' | 'center' | 'right' }> = {};
    columns.forEach((col) => {
      columnStyles[col.dataKey] = {
        cellWidth: col.width,
        halign: col.align || 'left',
      };
    });

    // AutoTable configuration
    autoTable(this.doc, {
      columns: columnDefs,
      body: formattedData,
      startY: startY || this.currentY,
      margin: { left: PDF_PAGE.marginLeft, right: PDF_PAGE.marginRight },

      // Styling
      styles: {
        fontSize: compact ? PDF_FONTS.tiny : PDF_FONTS.small,
        cellPadding: compact ? 1.5 : 3,
        textColor: PDF_COLORS.textPrimary,
        fillColor: PDF_COLORS.pageBg,
        lineColor: PDF_COLORS.sectionBg,
        lineWidth: 0.1,
      },

      headStyles: {
        fillColor: PDF_COLORS.primary,
        textColor: PDF_COLORS.white,
        fontStyle: 'bold',
        halign: 'center',
      },

      bodyStyles: {
        fillColor: PDF_COLORS.cardBg,
      },

      alternateRowStyles: alternateRowColors
        ? { fillColor: PDF_COLORS.pageBg }
        : undefined,

      columnStyles,

      // Hooks for additional customization
      didDrawPage: () => {
        // Could add page-specific elements here
      },
    });

    // Get the final Y position from the document
    const finalY = (this.doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? this.currentY;
    this.currentY = finalY + 8;
    return this.currentY;
  }

  /**
   * Format a value based on type
   */
  private formatValue(
    value: string | number | boolean | null | undefined,
    format?: 'number' | 'currency' | 'percentage' | 'duration' | 'date' | 'text'
  ): string {
    if (value === null || value === undefined) {
      return '-';
    }

    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No';
    }

    if (typeof value === 'string') {
      if (format === 'date') {
        try {
          return new Date(value).toLocaleDateString(this.options.locale);
        } catch {
          return value;
        }
      }
      return value;
    }

    switch (format) {
      case 'number':
        return formatNumber(value);
      case 'currency':
        return formatCurrency(value);
      case 'percentage':
        return `${value.toFixed(1)}%`;
      case 'duration':
        return formatDuration(value);
      default:
        return String(value);
    }
  }

  /**
   * Add a chart image to the document
   */
  addChart(
    imageData: string,
    options?: {
      width?: number;
      height?: number;
      caption?: string;
      centered?: boolean;
    }
  ): number {
    const { width = 170, height = 85, caption, centered = true } = options || {};

    this.checkPageBreak(height + (caption ? 10 : 0) + 10);

    const x = centered
      ? PDF_PAGE.marginLeft + (PDF_PAGE.contentWidth - width) / 2
      : PDF_PAGE.marginLeft;

    try {
      this.doc.addImage(imageData, 'PNG', x, this.currentY, width, height);
      this.currentY += height + 3;
    } catch (error) {
      console.warn('Failed to add chart image:', error);
      // Draw placeholder
      this.doc.setFillColor(...PDF_COLORS.cardBg);
      this.doc.rect(x, this.currentY, width, height, 'F');
      this.doc.setFontSize(PDF_FONTS.small);
      this.doc.setTextColor(...PDF_COLORS.textMuted);
      this.doc.text('Chart unavailable', x + width / 2, this.currentY + height / 2, { align: 'center' });
      this.currentY += height + 3;
    }

    // Add caption
    if (caption) {
      this.doc.setFont('helvetica', 'italic');
      this.doc.setFontSize(PDF_FONTS.tiny);
      this.doc.setTextColor(...PDF_COLORS.textMuted);
      this.doc.text(caption, PDF_PAGE.width / 2, this.currentY, { align: 'center' });
      this.currentY += 6;
    }

    return this.currentY;
  }

  /**
   * Add a thumbnail grid (VIP feature)
   */
  addThumbnailGrid(
    thumbnails: Array<ThumbnailData & { imageData?: string }>,
    options?: {
      columns?: number;
      thumbWidth?: number;
      thumbHeight?: number;
      showTitle?: boolean;
      showViews?: boolean;
    }
  ): number {
    if (this.options.tier !== 'vip') {
      // Not available for this tier
      return this.currentY;
    }

    this.currentY = addThumbnailGrid(this.doc, thumbnails, this.currentY, options);
    return this.currentY;
  }

  /**
   * Add a video row with thumbnail
   */
  addVideoRow(
    video: {
      imageData?: string;
      title: string;
      views: number;
      likes?: number;
      publishedAt?: string;
    },
    rank?: number
  ): number {
    this.checkPageBreak(26);
    const rowHeight = addVideoRowWithThumbnail(this.doc, video, this.currentY, rank);
    this.currentY += rowHeight;
    return this.currentY;
  }

  /**
   * Add text paragraph
   */
  addText(
    text: string,
    options?: {
      fontSize?: number;
      color?: RGB;
      bold?: boolean;
      align?: 'left' | 'center' | 'right';
    }
  ): number {
    const {
      fontSize = PDF_FONTS.body,
      color = PDF_COLORS.textPrimary,
      bold = false,
      align = 'left',
    } = options || {};

    this.checkPageBreak(fontSize / 2);

    this.doc.setFont('helvetica', bold ? 'bold' : 'normal');
    this.doc.setFontSize(fontSize);
    this.doc.setTextColor(...color);

    const x = align === 'center'
      ? PDF_PAGE.width / 2
      : align === 'right'
        ? PDF_PAGE.width - PDF_PAGE.marginRight
        : PDF_PAGE.marginLeft;

    // Split text for word wrapping
    const maxWidth = PDF_PAGE.contentWidth;
    const lines = this.doc.splitTextToSize(text, maxWidth);
    this.doc.text(lines, x, this.currentY, { align });

    this.currentY += lines.length * (fontSize / 2.5) + 3;
    return this.currentY;
  }

  /**
   * Add a metric card (key-value pair with styling)
   */
  addMetricCard(
    label: string,
    value: string | number,
    options?: {
      format?: 'number' | 'currency' | 'percentage' | 'duration';
      color?: RGB;
      inline?: boolean;
    }
  ): number {
    const { format, color = PDF_COLORS.primary, inline = false } = options || {};

    const formattedValue = typeof value === 'number'
      ? this.formatValue(value, format)
      : value;

    if (inline) {
      this.doc.setFont('helvetica', 'normal');
      this.doc.setFontSize(PDF_FONTS.small);
      this.doc.setTextColor(...PDF_COLORS.textSecondary);
      this.doc.text(label + ': ', PDF_PAGE.marginLeft, this.currentY);

      const labelWidth = this.doc.getTextWidth(label + ': ');
      this.doc.setFont('helvetica', 'bold');
      this.doc.setTextColor(...color);
      this.doc.text(formattedValue, PDF_PAGE.marginLeft + labelWidth, this.currentY);

      this.currentY += 5;
    } else {
      this.doc.setFont('helvetica', 'normal');
      this.doc.setFontSize(PDF_FONTS.tiny);
      this.doc.setTextColor(...PDF_COLORS.textMuted);
      this.doc.text(label, PDF_PAGE.marginLeft, this.currentY);
      this.currentY += 4;

      this.doc.setFont('helvetica', 'bold');
      this.doc.setFontSize(PDF_FONTS.heading);
      this.doc.setTextColor(...color);
      this.doc.text(formattedValue, PDF_PAGE.marginLeft, this.currentY);
      this.currentY += 8;
    }

    return this.currentY;
  }

  /**
   * Add a bullet list
   */
  addBulletList(items: string[], options?: { bulletColor?: RGB; textColor?: RGB }): number {
    const { bulletColor = PDF_COLORS.primary, textColor = PDF_COLORS.textPrimary } = options || {};

    for (const item of items) {
      this.checkPageBreak(8);

      // Bullet point
      this.doc.setFillColor(...bulletColor);
      this.doc.circle(PDF_PAGE.marginLeft + 2, this.currentY - 1, 1, 'F');

      // Text
      this.doc.setFont('helvetica', 'normal');
      this.doc.setFontSize(PDF_FONTS.small);
      this.doc.setTextColor(...textColor);

      const maxWidth = PDF_PAGE.contentWidth - 10;
      const lines = this.doc.splitTextToSize(item, maxWidth);
      this.doc.text(lines, PDF_PAGE.marginLeft + 6, this.currentY);

      this.currentY += lines.length * 4 + 2;
    }

    this.currentY += 2;
    return this.currentY;
  }

  /**
   * Add a paragraph of text
   */
  addParagraph(text: string, options?: { color?: RGB }): number {
    const { color = PDF_COLORS.textSecondary } = options || {};

    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(PDF_FONTS.body);
    this.doc.setTextColor(...color);

    const maxWidth = PDF_PAGE.contentWidth;
    const lines = this.doc.splitTextToSize(text, maxWidth);

    this.checkPageBreak(lines.length * 5 + 4);
    this.doc.text(lines, PDF_PAGE.marginLeft, this.currentY);
    this.currentY += lines.length * 5 + 4;

    return this.currentY;
  }

  /**
   * Add a subheading
   */
  addSubheading(text: string, options?: { color?: RGB }): number {
    const { color = PDF_COLORS.textPrimary } = options || {};

    this.checkPageBreak(10);

    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(PDF_FONTS.body);
    this.doc.setTextColor(...color);
    this.doc.text(text, PDF_PAGE.marginLeft, this.currentY);
    this.currentY += 6;

    return this.currentY;
  }

  /**
   * Add a horizontal separator
   */
  addSeparator(options?: { color?: RGB; margin?: number }): number {
    const { color = PDF_COLORS.sectionBg, margin = 4 } = options || {};

    this.currentY += margin;
    this.doc.setDrawColor(...color);
    this.doc.setLineWidth(0.3);
    this.doc.line(PDF_PAGE.marginLeft, this.currentY, PDF_PAGE.width - PDF_PAGE.marginRight, this.currentY);
    this.currentY += margin;

    return this.currentY;
  }

  /**
   * Add spacing
   */
  addSpace(space: number): number {
    this.currentY += space;
    return this.currentY;
  }

  /**
   * Add all footers and save the document
   */
  save(filename: string): void {
    // Add footers to all pages
    const totalPages = this.doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      this.doc.setPage(i);
      addBrandedFooter(this.doc, i, totalPages);
    }

    // Save the document
    this.doc.save(filename);
  }

  /**
   * Get the document as a Blob
   */
  getBlob(): Blob {
    // Add footers to all pages
    const totalPages = this.doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      this.doc.setPage(i);
      addBrandedFooter(this.doc, i, totalPages);
    }

    return this.doc.output('blob');
  }

  /**
   * Get the underlying jsPDF document for advanced operations
   */
  getDoc(): jsPDF {
    return this.doc;
  }

  /**
   * Get tier for feature checking
   */
  getTier(): 'pro' | 'vip' {
    return this.options.tier;
  }

  /**
   * Check if VIP features are available
   */
  isVIP(): boolean {
    return this.options.tier === 'vip';
  }
}

// Re-export useful types and constants
export { PDF_COLORS, PDF_FONTS, PDF_PAGE, type RGB };
export { formatNumber, formatDuration, formatCurrency };

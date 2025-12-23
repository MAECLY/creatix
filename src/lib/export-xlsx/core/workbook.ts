/**
 * Creatix XLSX Workbook Factory
 * Creates branded Excel workbooks with consistent styling
 */

// Use type-only import to avoid bundling exceljs at build time
import type ExcelJSType from 'exceljs';
import {
  STYLES,
  FONTS,
  COLORS,
  COLUMN_WIDTHS,
  ROW_HEIGHTS,
  NUMBER_FORMATS,
  getAlternatingStyle,
} from './styles';

// Cached ExcelJS module for performance
let ExcelJSModule: typeof ExcelJSType | null = null;

/**
 * Lazy load ExcelJS to avoid SSR bundling issues with @aws-sdk/client-s3
 * This ensures exceljs is only loaded client-side when actually needed
 */
export async function getExcelJS(): Promise<typeof ExcelJSType> {
  if (!ExcelJSModule) {
    const excelModule = await import('exceljs');
    ExcelJSModule = excelModule.default;
  }
  return ExcelJSModule;
}

export interface WorkbookOptions {
  /** Tool name for metadata */
  toolName: string;
  /** Optional channel name */
  channelName?: string;
  /** Document locale */
  locale?: 'es' | 'en';
}

export interface SheetOptions {
  /** Sheet name */
  name: string;
  /** Sheet title (displayed in first row) */
  title?: string;
  /** Optional subtitle */
  subtitle?: string;
  /** Column definitions */
  columns?: ColumnDefinition[];
  /** Freeze panes (row index to freeze at) */
  freezeRow?: number;
  /** Auto-filter on header row */
  autoFilter?: boolean;
}

export interface ColumnDefinition {
  /** Column header text */
  header: string;
  /** Data key (for mapping data objects) */
  key: string;
  /** Column width */
  width?: number;
  /** Number format */
  format?: string;
  /** Alignment */
  alignment?: 'left' | 'center' | 'right';
  /** Is this a link column? */
  isLink?: boolean;
}

/**
 * Create a new Creatix-branded workbook
 */
export async function createCreatixWorkbook(options: WorkbookOptions): Promise<ExcelJSType.Workbook> {
  const ExcelJS = await getExcelJS();
  const workbook = new ExcelJS.Workbook();

  // Set workbook properties
  workbook.creator = 'Creatix YT';
  workbook.lastModifiedBy = 'Creatix YT';
  workbook.created = new Date();
  workbook.modified = new Date();
  workbook.properties.date1904 = false;

  // Set custom properties
  workbook.title = `${options.toolName} Export`;
  workbook.subject = options.channelName
    ? `${options.toolName} - ${options.channelName}`
    : options.toolName;
  workbook.company = 'Creatix YT';

  return workbook;
}

/**
 * Add a branded sheet to the workbook
 */
export function addBrandedSheet(
  workbook: ExcelJSType.Workbook,
  options: SheetOptions
): ExcelJSType.Worksheet {
  const worksheet = workbook.addWorksheet(options.name, {
    properties: {
      defaultRowHeight: ROW_HEIGHTS.normal,
    },
    views: [
      {
        state: 'frozen',
        ySplit: options.freezeRow || (options.title ? 4 : 2),
        showGridLines: true,
      },
    ],
  });

  let currentRow = 1;

  // Add title if provided
  if (options.title) {
    worksheet.mergeCells(`A${currentRow}:${getColumnLetter(options.columns?.length || 5)}${currentRow}`);
    const titleCell = worksheet.getCell(`A${currentRow}`);
    titleCell.value = options.title;
    titleCell.style = STYLES.title;
    worksheet.getRow(currentRow).height = ROW_HEIGHTS.title;
    currentRow++;

    // Add subtitle if provided
    if (options.subtitle) {
      worksheet.mergeCells(`A${currentRow}:${getColumnLetter(options.columns?.length || 5)}${currentRow}`);
      const subtitleCell = worksheet.getCell(`A${currentRow}`);
      subtitleCell.value = options.subtitle;
      subtitleCell.style = STYLES.subtitle;
      currentRow++;
    }

    // Add empty row after title
    currentRow++;
  }

  // Set up columns if provided
  if (options.columns && options.columns.length > 0) {
    // Add header row
    const headerRow = worksheet.getRow(currentRow);
    headerRow.height = ROW_HEIGHTS.header;

    options.columns.forEach((col, index) => {
      const cell = headerRow.getCell(index + 1);
      cell.value = col.header;
      cell.style = STYLES.tableHeader;

      // Set column width
      const column = worksheet.getColumn(index + 1);
      column.width = col.width || COLUMN_WIDTHS.medium;
      column.key = col.key;

      // Set number format if specified
      if (col.format) {
        column.numFmt = col.format;
      }
    });

    // Apply auto-filter if requested
    if (options.autoFilter) {
      const lastCol = getColumnLetter(options.columns.length);
      worksheet.autoFilter = {
        from: `A${currentRow}`,
        to: `${lastCol}${currentRow}`,
      };
    }
  }

  return worksheet;
}

/**
 * Add data rows to a worksheet with styling
 */
export function addDataRows(
  worksheet: ExcelJSType.Worksheet,
  data: Record<string, unknown>[],
  columns: ColumnDefinition[],
  startRow: number,
  options?: {
    alternateColors?: boolean;
    showTotals?: boolean;
  }
): number {
  const { alternateColors = true } = options || {};
  let currentRow = startRow;

  data.forEach((rowData, rowIndex) => {
    const row = worksheet.getRow(currentRow);
    row.height = ROW_HEIGHTS.normal;

    columns.forEach((col, colIndex) => {
      const cell = row.getCell(colIndex + 1);
      const value = rowData[col.key];

      // Set cell value
      if (col.isLink && typeof value === 'string' && value.startsWith('http')) {
        cell.value = {
          text: value,
          hyperlink: value,
        };
        cell.style = { ...STYLES.linkCell };
      } else {
        cell.value = value as ExcelJSType.CellValue;
        cell.style = alternateColors
          ? getAlternatingStyle(rowIndex)
          : STYLES.dataCell;
      }

      // Apply alignment
      if (col.alignment) {
        cell.alignment = {
          ...cell.alignment,
          horizontal: col.alignment,
        };
      }

      // Apply number format
      if (col.format) {
        cell.numFmt = col.format;
      }
    });

    currentRow++;
  });

  return currentRow;
}

/**
 * Add a summary/totals row
 */
export function addSummaryRow(
  worksheet: ExcelJSType.Worksheet,
  values: Record<string, unknown>,
  columns: ColumnDefinition[],
  rowIndex: number,
  label?: string
): void {
  const row = worksheet.getRow(rowIndex);
  row.height = ROW_HEIGHTS.header;

  columns.forEach((col, colIndex) => {
    const cell = row.getCell(colIndex + 1);

    if (colIndex === 0 && label) {
      cell.value = label;
    } else {
      cell.value = values[col.key] as ExcelJSType.CellValue;
    }

    cell.style = STYLES.dataCellBold;

    if (col.alignment) {
      cell.alignment = {
        ...cell.alignment,
        horizontal: col.alignment,
      };
    }

    if (col.format) {
      cell.numFmt = col.format;
    }
  });
}

/**
 * Add a branded footer to the worksheet
 */
export function addBrandedFooter(
  worksheet: ExcelJSType.Worksheet,
  rowIndex: number,
  columns: number
): void {
  // Empty row for spacing
  rowIndex++;

  // Footer row
  const footerRow = worksheet.getRow(rowIndex);
  worksheet.mergeCells(`A${rowIndex}:${getColumnLetter(columns)}${rowIndex}`);
  const footerCell = footerRow.getCell(1);

  const date = new Date().toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  footerCell.value = `Generated by Creatix YT | creatix-yt.vercel.app | ${date}`;
  footerCell.style = STYLES.footer;
}

/**
 * Add an image to the worksheet
 * Note: Images are embedded as base64
 */
export async function addImageToWorksheet(
  workbook: ExcelJSType.Workbook,
  worksheet: ExcelJSType.Worksheet,
  base64Image: string,
  position: {
    startCol: number;
    startRow: number;
    endCol: number;
    endRow: number;
  }
): Promise<void> {
  // Remove data URL prefix if present
  const base64Data = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, '');

  const imageId = workbook.addImage({
    base64: base64Data,
    extension: 'png',
  });

  // Use range string format: 'A1:D10'
  const startCell = `${getColumnLetter(position.startCol)}${position.startRow}`;
  const endCell = `${getColumnLetter(position.endCol)}${position.endRow}`;
  worksheet.addImage(imageId, `${startCell}:${endCell}`);
}

/**
 * Download the workbook as a file
 */
export async function downloadWorkbook(
  workbook: ExcelJSType.Workbook,
  filename: string
): Promise<void> {
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });

  // Create download link
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Get workbook as Blob
 */
export async function getWorkbookBlob(workbook: ExcelJSType.Workbook): Promise<Blob> {
  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

/**
 * Convert column index to letter (1 = A, 2 = B, etc.)
 */
export function getColumnLetter(index: number): string {
  let letter = '';
  while (index > 0) {
    const remainder = (index - 1) % 26;
    letter = String.fromCharCode(65 + remainder) + letter;
    index = Math.floor((index - 1) / 26);
  }
  return letter || 'A';
}

/**
 * Create a metrics overview section
 */
export function addMetricsSection(
  worksheet: ExcelJSType.Worksheet,
  metrics: Array<{ label: string; value: string | number; format?: string }>,
  startRow: number,
  columns?: number
): number {
  const numCols = columns || 4;
  const metricsPerRow = Math.ceil(metrics.length / Math.ceil(metrics.length / numCols));
  let currentRow = startRow;

  for (let i = 0; i < metrics.length; i += metricsPerRow) {
    const rowMetrics = metrics.slice(i, i + metricsPerRow);

    // Labels row
    const labelRow = worksheet.getRow(currentRow);
    rowMetrics.forEach((metric, index) => {
      const cell = labelRow.getCell(index * 2 + 1);
      cell.value = metric.label;
      cell.font = FONTS.small;
    });
    currentRow++;

    // Values row
    const valueRow = worksheet.getRow(currentRow);
    valueRow.height = ROW_HEIGHTS.header;
    rowMetrics.forEach((metric, index) => {
      const cell = valueRow.getCell(index * 2 + 1);
      cell.value = metric.value;
      cell.font = { ...FONTS.title, size: 14 };
      if (metric.format) {
        cell.numFmt = metric.format;
      }
    });
    currentRow += 2;
  }

  return currentRow;
}

// Re-export commonly used items
// Note: ExcelJS is exported via getExcelJS() lazy loader to avoid SSR issues
export { STYLES, FONTS, COLORS, COLUMN_WIDTHS, ROW_HEIGHTS, NUMBER_FORMATS };

// Export ExcelJS type for type annotations
export type { ExcelJSType as ExcelJS };

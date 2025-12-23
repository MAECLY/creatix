/**
 * Export XLSX Module
 * Re-exports all Excel export functionality
 */

// Core modules
export {
  createCreatixWorkbook,
  addBrandedSheet,
  addDataRows,
  addSummaryRow,
  addBrandedFooter,
  addImageToWorksheet,
  downloadWorkbook,
  getWorkbookBlob,
  getColumnLetter,
  addMetricsSection,
  getExcelJS,
  type WorkbookOptions,
  type SheetOptions,
  type ColumnDefinition,
  type ExcelJS,
} from './core/workbook';

export {
  COLORS,
  BORDERS,
  FILLS,
  FONTS,
  ALIGNMENTS,
  STYLES,
  NUMBER_FORMATS,
  COLUMN_WIDTHS,
  ROW_HEIGHTS,
  getAlternatingStyle,
  getChartColor,
  getSemanticColor,
} from './core/styles';

export {
  formatNumber,
  formatNumberForExcel,
  formatPercentage,
  formatPercentageForExcel,
  formatCurrency,
  formatDuration,
  formatDurationForExcel,
  formatDateForExcel,
  formatDate,
  truncateText,
  sanitizeForExcel,
  getNumberFormat,
  generateFilename,
  calculateColumnWidths,
  chunkArray,
  sortData,
  calculateStats,
  groupBy,
  rgbToArgb,
  hexToArgb,
  isBrowser,
  delay,
} from './core/utils';

// Tool-specific exporters
export { exportChannelAnalyzerXlsx } from './tools/channel-analyzer';
export { exportTitleGeneratorXlsx } from './tools/title-generator';
export { exportTagsExtractorXlsx, exportSingleVideoTagsXlsx } from './tools/tags-extractor';
export { exportCommentsAnalyzerXlsx } from './tools/comments-analyzer';
export { exportDescriptionSingleXlsx, exportDescriptionChannelXlsx } from './tools/description-analyzer';
export { exportRevenueCalculatorXlsx, exportRevenueAnalysisXlsx } from './tools/revenue-calculator';
export { exportChannelCompareXlsx } from './tools/channel-compare';
export {
  exportROIEstimatorXlsx,
  exportVideoSelectorXlsx,
  exportAdsDetectorXlsx,
  exportBudgetPlannerXlsx,
} from './tools/ads-analyzer';
export { exportTrendingThumbnailsXlsx } from './tools/trending-thumbnails';
export { exportThumbnailPreviewerXlsx } from './tools/thumbnail-previewer';

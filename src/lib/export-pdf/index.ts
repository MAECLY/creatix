/**
 * Export PDF Module
 * Re-exports all PDF export functionality
 */

// Core modules
export { CreatixPDF, type CreatixPDFOptions, type TableColumn, type TableRow } from './core/pdf-document';
export { PDF_COLORS, PDF_FONTS, PDF_PAGE, type RGB, formatNumber, formatDuration, formatCurrency } from './core/pdf-document';
export {
  addBrandedHeader,
  addBrandedFooter,
  addSectionHeader,
  getTierColor,
  formatPercentage,
} from './core/branding';
export {
  captureChart,
  captureChartById,
  captureMultipleCharts,
  captureOffscreenChart,
  getImageDimensions,
  resizeImage,
  isChartCaptureSupported,
  type ChartCaptureOptions,
} from './core/chart-capture';
export {
  fetchThumbnailBase64,
  fetchThumbnailsBatch,
  addThumbnailToPDF,
  addThumbnailGrid,
  addVideoRowWithThumbnail,
  clearThumbnailCache,
  getThumbnailCacheSize,
  type ThumbnailData,
  type ThumbnailEmbedOptions,
} from './core/thumbnail-embed';

// Tool-specific generators
export { exportChannelAnalyzerPdf } from './generators/channel-analyzer';
export { exportTitleGeneratorPdf } from './generators/title-generator';
export { exportTagsExtractorPdf, exportSingleVideoTagsPdf } from './generators/tags-extractor';
export { exportCommentsAnalyzerPdf } from './generators/comments-analyzer';
export { exportDescriptionSinglePdf, exportDescriptionChannelPdf } from './generators/description-analyzer';
export { exportRevenueCalculatorPdf, exportRevenueAnalysisPdf } from './generators/revenue-calculator';
export { exportChannelComparePdf } from './generators/channel-compare';
export {
  exportROIEstimatorPdf,
  exportVideoSelectorPdf,
  exportAdsDetectorPdf,
  exportBudgetPlannerPdf,
} from './generators/ads-analyzer';
export { exportTrendingThumbnailsPdf } from './generators/trending-thumbnails';
export { exportThumbnailPreviewerPdf } from './generators/thumbnail-previewer';

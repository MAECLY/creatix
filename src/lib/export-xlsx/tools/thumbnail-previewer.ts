/**
 * Thumbnail Previewer XLSX Export
 * Generates branded Excel workbooks for thumbnail analysis
 */

import {
  createCreatixWorkbook,
  addBrandedSheet,
  addDataRows,
  addBrandedFooter,
  type ColumnDefinition,
} from '../core/workbook';
import { COLUMN_WIDTHS } from '../core/styles';
import { generateFilename } from '../core/utils';

interface ThumbnailAnalysisData {
  videoId?: string;
  dominantColor: string;
  paletteColors: string[];
  darkThemeScore?: number;
  lightThemeScore?: number;
  overallScore?: number;
  recommendations?: string[];
  textColorRecommendation: 'light' | 'dark';
  contrastRatio: number;
}

interface ExportOptions {
  locale: 'es' | 'en';
}

/**
 * Export Thumbnail Analysis to XLSX
 */
export async function exportThumbnailPreviewerXlsx(
  data: ThumbnailAnalysisData,
  options: ExportOptions
): Promise<void> {
  const { locale } = options;
  const t = getTranslations(locale);

  const workbook = await createCreatixWorkbook({
    toolName: 'Thumbnail Previewer',
    locale,
  });

  // 1. Summary Sheet
  const summaryColumns: ColumnDefinition[] = [
    { header: t.parameter, key: 'parameter', width: COLUMN_WIDTHS.large },
    { header: t.value, key: 'value', width: COLUMN_WIDTHS.large, alignment: 'right' },
  ];

  const summarySheet = addBrandedSheet(workbook, {
    name: t.summary,
    title: t.thumbnailAnalysis,
    subtitle: data.videoId || t.customImage,
    columns: summaryColumns,
    freezeRow: 5,
  });

  const summaryData = [
    { parameter: t.videoId, value: data.videoId || t.customImage },
    { parameter: t.generatedOn, value: new Date().toLocaleDateString(locale) },
    { parameter: '', value: '' },
    { parameter: t.dominantColor, value: data.dominantColor },
    { parameter: t.paletteSize, value: `${data.paletteColors.length}` },
    { parameter: t.recommendedText, value: data.textColorRecommendation === 'light' ? t.lightText : t.darkText },
    { parameter: t.contrastRatio, value: `${data.contrastRatio.toFixed(2)}:1` },
  ];

  if (data.darkThemeScore !== undefined) {
    summaryData.push({ parameter: t.darkThemeScore, value: `${data.darkThemeScore}/100` });
  }
  if (data.lightThemeScore !== undefined) {
    summaryData.push({ parameter: t.lightThemeScore, value: `${data.lightThemeScore}/100` });
  }
  if (data.overallScore !== undefined) {
    summaryData.push({ parameter: t.overallScore, value: `${data.overallScore}/100` });
  }

  let endRow = addDataRows(summarySheet, summaryData, summaryColumns, 5, { alternateColors: true });
  addBrandedFooter(summarySheet, endRow + 2, summaryColumns.length);

  // 2. Color Palette Sheet
  const colorsColumns: ColumnDefinition[] = [
    { header: '#', key: 'num', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
    { header: t.hexColor, key: 'hex', width: COLUMN_WIDTHS.medium },
    { header: t.rgbColor, key: 'rgb', width: COLUMN_WIDTHS.medium },
  ];

  const colorsSheet = addBrandedSheet(workbook, {
    name: t.colorPalette,
    title: t.colorPalette,
    columns: colorsColumns,
    freezeRow: 5,
  });

  const colorsData = data.paletteColors.map((color, i) => ({
    num: i + 1,
    hex: color,
    rgb: hexToRgb(color),
  }));

  endRow = addDataRows(colorsSheet, colorsData, colorsColumns, 5, { alternateColors: true });
  addBrandedFooter(colorsSheet, endRow + 2, colorsColumns.length);

  // 3. Recommendations Sheet (if any)
  if (data.recommendations && data.recommendations.length > 0) {
    const recsColumns: ColumnDefinition[] = [
      { header: '#', key: 'num', width: COLUMN_WIDTHS.tiny, alignment: 'center' },
      { header: t.recommendation, key: 'recommendation', width: COLUMN_WIDTHS.extraLarge },
    ];

    const recsSheet = addBrandedSheet(workbook, {
      name: t.recommendations,
      title: t.recommendations,
      columns: recsColumns,
      freezeRow: 5,
    });

    const recsData = data.recommendations.map((rec, i) => ({
      num: i + 1,
      recommendation: rec,
    }));

    endRow = addDataRows(recsSheet, recsData, recsColumns, 5, { alternateColors: true });
    addBrandedFooter(recsSheet, endRow + 2, recsColumns.length);
  }

  const filename = generateFilename(`thumbnail_analysis_${data.videoId || 'custom'}`);
  const { downloadWorkbook } = await import('../core/workbook');
  await downloadWorkbook(workbook, filename);
}

// Helper function
function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (result) {
    const r = parseInt(result[1], 16);
    const g = parseInt(result[2], 16);
    const b = parseInt(result[3], 16);
    return `rgb(${r}, ${g}, ${b})`;
  }
  return hex;
}

// Translations
interface Translations {
  summary: string;
  thumbnailAnalysis: string;
  parameter: string;
  value: string;
  videoId: string;
  customImage: string;
  generatedOn: string;
  dominantColor: string;
  paletteSize: string;
  recommendedText: string;
  lightText: string;
  darkText: string;
  contrastRatio: string;
  darkThemeScore: string;
  lightThemeScore: string;
  overallScore: string;
  colorPalette: string;
  hexColor: string;
  rgbColor: string;
  recommendations: string;
  recommendation: string;
}

function getTranslations(locale: 'es' | 'en'): Translations {
  if (locale === 'es') {
    return {
      summary: 'Resumen',
      thumbnailAnalysis: 'Análisis de Miniatura',
      parameter: 'Parámetro',
      value: 'Valor',
      videoId: 'ID del Video',
      customImage: 'Imagen Personalizada',
      generatedOn: 'Generado el',
      dominantColor: 'Color Dominante',
      paletteSize: 'Tamaño de Paleta',
      recommendedText: 'Texto Recomendado',
      lightText: 'Texto Claro',
      darkText: 'Texto Oscuro',
      contrastRatio: 'Ratio de Contraste',
      darkThemeScore: 'Puntuación Tema Oscuro',
      lightThemeScore: 'Puntuación Tema Claro',
      overallScore: 'Puntuación General',
      colorPalette: 'Paleta de Colores',
      hexColor: 'Color (Hex)',
      rgbColor: 'Color (RGB)',
      recommendations: 'Recomendaciones',
      recommendation: 'Recomendación',
    };
  }

  return {
    summary: 'Summary',
    thumbnailAnalysis: 'Thumbnail Analysis',
    parameter: 'Parameter',
    value: 'Value',
    videoId: 'Video ID',
    customImage: 'Custom Image',
    generatedOn: 'Generated on',
    dominantColor: 'Dominant Color',
    paletteSize: 'Palette Size',
    recommendedText: 'Recommended Text',
    lightText: 'Light Text',
    darkText: 'Dark Text',
    contrastRatio: 'Contrast Ratio',
    darkThemeScore: 'Dark Theme Score',
    lightThemeScore: 'Light Theme Score',
    overallScore: 'Overall Score',
    colorPalette: 'Color Palette',
    hexColor: 'Color (Hex)',
    rgbColor: 'Color (RGB)',
    recommendations: 'Recommendations',
    recommendation: 'Recommendation',
  };
}

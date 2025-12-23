/**
 * Thumbnail Previewer PDF Export
 * Generates branded PDF reports for thumbnail analysis
 */

import { CreatixPDF, PDF_COLORS } from '../core/pdf-document';

/**
 * Convert hex color to RGB array
 */
function hexToRgb(hex: string): [number, number, number] {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return [r, g, b];
}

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
  tier: 'pro' | 'vip';
  locale: 'es' | 'en';
}

/**
 * Export Thumbnail Analysis to PDF
 */
export async function exportThumbnailPreviewerPdf(
  data: ThumbnailAnalysisData,
  options: ExportOptions
): Promise<void> {
  const { tier, locale } = options;
  const t = getTranslations(locale);

  const pdf = new CreatixPDF({
    title: t.thumbnailAnalysis,
    tier,
    locale,
  });

  // Video Info
  pdf.addSection(t.videoInfo, PDF_COLORS.primary);

  pdf.addTable(
    [
      { header: t.parameter, dataKey: 'param', width: 50, align: 'left' },
      { header: t.value, dataKey: 'value', width: 50, align: 'right' },
    ],
    [
      { param: t.videoId, value: data.videoId || t.customImage },
      { param: t.generatedOn, value: new Date().toLocaleDateString(locale) },
    ]
  );

  // Color Analysis
  pdf.addSection(t.colorAnalysis, PDF_COLORS.secondary);

  pdf.addTable(
    [
      { header: t.metric, dataKey: 'metric', width: 50, align: 'left' },
      { header: t.value, dataKey: 'value', width: 50, align: 'right' },
    ],
    [
      { metric: t.dominantColor, value: data.dominantColor },
      { metric: t.paletteSize, value: `${data.paletteColors.length} ${t.colors}` },
      { metric: t.recommendedText, value: data.textColorRecommendation === 'light' ? t.lightText : t.darkText },
      { metric: t.contrastRatio, value: `${data.contrastRatio.toFixed(2)}:1` },
    ]
  );

  // Color Palette with visual swatches
  if (data.paletteColors.length > 0) {
    pdf.addSubheading(t.colorPalette, { color: PDF_COLORS.secondary });

    // Add color swatches manually
    const startY = pdf.getCurrentY();
    const doc = pdf.getDoc();
    const swatchSize = 8;
    const rowHeight = 12;
    const marginLeft = 15;

    data.paletteColors.forEach((color, i) => {
      const y = startY + (i * rowHeight);

      // Check page break
      if (y > 260) {
        pdf.newPage();
        return;
      }

      // Row number - use black for visibility
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...PDF_COLORS.black);
      doc.text(`${i + 1}`, marginLeft, y + 6);

      // Color swatch (rectangle)
      const rgb = hexToRgb(color);
      doc.setFillColor(...rgb);
      doc.setDrawColor(50, 50, 50);
      doc.setLineWidth(0.3);
      doc.roundedRect(marginLeft + 15, y, swatchSize * 2, swatchSize, 1, 1, 'FD');

      // Hex value - use black for visibility
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...PDF_COLORS.black);
      doc.text(color.toUpperCase(), marginLeft + 15 + swatchSize * 2 + 5, y + 6);
    });

    pdf.setCurrentY(startY + (data.paletteColors.length * rowHeight) + 8);
  }

  // Theme Scores - ensure it starts on a new page if not enough space
  if (data.darkThemeScore !== undefined || data.lightThemeScore !== undefined) {
    // Check if we need a page break (need ~60mm for section header + table)
    pdf.checkPageBreak(60);
    pdf.addSection(t.themeCompatibility, PDF_COLORS.success);

    const scoreData = [];
    if (data.darkThemeScore !== undefined) {
      scoreData.push({ theme: t.darkTheme, score: `${data.darkThemeScore}/100` });
    }
    if (data.lightThemeScore !== undefined) {
      scoreData.push({ theme: t.lightTheme, score: `${data.lightThemeScore}/100` });
    }
    if (data.overallScore !== undefined) {
      scoreData.push({ theme: t.overallScore, score: `${data.overallScore}/100` });
    }

    pdf.addTable(
      [
        { header: t.theme, dataKey: 'theme', width: 50, align: 'left' },
        { header: t.score, dataKey: 'score', width: 50, align: 'right' },
      ],
      scoreData
    );
  }

  // Recommendations (translate keys to localized strings)
  if (data.recommendations && data.recommendations.length > 0) {
    pdf.addSection(t.recommendations, PDF_COLORS.warning);
    const recommendationTranslations = getRecommendationTranslations(locale);
    const translatedRecommendations = data.recommendations.map(
      key => recommendationTranslations[key] || key
    );
    pdf.addBulletList(translatedRecommendations, { textColor: PDF_COLORS.black });
  }

  const filename = `thumbnail_analysis_${data.videoId || 'custom'}_${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(filename);
}

// Translations
interface Translations {
  thumbnailAnalysis: string;
  videoInfo: string;
  parameter: string;
  value: string;
  videoId: string;
  customImage: string;
  generatedOn: string;
  colorAnalysis: string;
  metric: string;
  dominantColor: string;
  paletteSize: string;
  colors: string;
  recommendedText: string;
  lightText: string;
  darkText: string;
  contrastRatio: string;
  hexColor: string;
  colorPalette: string;
  themeCompatibility: string;
  darkTheme: string;
  lightTheme: string;
  overallScore: string;
  theme: string;
  score: string;
  recommendations: string;
}

function getTranslations(locale: 'es' | 'en'): Translations {
  if (locale === 'es') {
    return {
      thumbnailAnalysis: 'Análisis de Miniatura',
      videoInfo: 'Información del Video',
      parameter: 'Parámetro',
      value: 'Valor',
      videoId: 'ID del Video',
      customImage: 'Imagen Personalizada',
      generatedOn: 'Generado el',
      colorAnalysis: 'Análisis de Color',
      metric: 'Métrica',
      dominantColor: 'Color Dominante',
      paletteSize: 'Tamaño de Paleta',
      colors: 'colores',
      recommendedText: 'Texto Recomendado',
      lightText: 'Texto Claro',
      darkText: 'Texto Oscuro',
      contrastRatio: 'Ratio de Contraste',
      hexColor: 'Color (Hex)',
      colorPalette: 'Paleta de Colores',
      themeCompatibility: 'Compatibilidad de Tema',
      darkTheme: 'Tema Oscuro',
      lightTheme: 'Tema Claro',
      overallScore: 'Puntuación General',
      theme: 'Tema',
      score: 'Puntuación',
      recommendations: 'Recomendaciones',
    };
  }

  return {
    thumbnailAnalysis: 'Thumbnail Analysis',
    videoInfo: 'Video Information',
    parameter: 'Parameter',
    value: 'Value',
    videoId: 'Video ID',
    customImage: 'Custom Image',
    generatedOn: 'Generated on',
    colorAnalysis: 'Color Analysis',
    metric: 'Metric',
    dominantColor: 'Dominant Color',
    paletteSize: 'Palette Size',
    colors: 'colors',
    recommendedText: 'Recommended Text',
    lightText: 'Light Text',
    darkText: 'Dark Text',
    contrastRatio: 'Contrast Ratio',
    hexColor: 'Color (Hex)',
    colorPalette: 'Color Palette',
    themeCompatibility: 'Theme Compatibility',
    darkTheme: 'Dark Theme',
    lightTheme: 'Light Theme',
    overallScore: 'Overall Score',
    theme: 'Theme',
    score: 'Score',
    recommendations: 'Recommendations',
  };
}

/**
 * Get recommendation translations by locale
 */
function getRecommendationTranslations(locale: 'es' | 'en'): Record<string, string> {
  if (locale === 'es') {
    return {
      dominantLowContrast: 'Tu color dominante tiene bajo contraste en ambos temas de YouTube. Considera usar colores más brillantes o vibrantes.',
      poorDarkModeVisibility: 'Tu thumbnail puede ser difícil de ver en modo oscuro. Agrega colores de acento brillantes.',
      poorLightModeVisibility: 'Tu thumbnail puede mezclarse con el fondo blanco en modo claro. Agrega elementos más oscuros.',
      lowOverallContrast: 'Bajo contraste general. Usa colores más vibrantes para destacar en los resultados de búsqueda.',
      considerBrighterColors: 'Considera usar colores más brillantes para mejor visibilidad en modo oscuro (la mayoría de usuarios).',
      considerDarkerColors: 'Considera usar colores de acento más oscuros para visibilidad en modo claro.',
      addMoreColorVariety: 'Agregar más variedad de colores podría hacer tu thumbnail más llamativo.',
      thumbnailTooDark: 'Tu thumbnail es muy oscuro. Agrega elementos brillantes para atraer atención.',
      thumbnailTooBright: 'Tu thumbnail es muy brillante. Agrega elementos oscuros para contraste.',
      goodOverallVisibility: '¡Excelente! Tu thumbnail tiene buena visibilidad en ambos temas.',
      excellentDarkMode: '¡Excelente contraste en modo oscuro! La mayoría de usuarios lo verá bien.',
      excellentLightMode: '¡Excelente contraste en modo claro!',
    };
  }

  return {
    dominantLowContrast: 'Your dominant color has low contrast on both YouTube themes. Consider using brighter or more vibrant colors.',
    poorDarkModeVisibility: 'Your thumbnail may be hard to see on dark mode. Add some bright accent colors.',
    poorLightModeVisibility: 'Your thumbnail may blend into the white background on light mode. Add some darker elements.',
    lowOverallContrast: 'Low overall contrast. Use more vibrant colors to stand out in search results.',
    considerBrighterColors: 'Consider using brighter colors for better visibility on dark mode (most users).',
    considerDarkerColors: 'Consider using darker accent colors for light mode visibility.',
    addMoreColorVariety: 'Adding more color variety could make your thumbnail more eye-catching.',
    thumbnailTooDark: 'Your thumbnail is very dark. Add bright elements to attract attention.',
    thumbnailTooBright: 'Your thumbnail is very bright. Add dark elements for contrast.',
    goodOverallVisibility: 'Great! Your thumbnail has good visibility on both themes.',
    excellentDarkMode: 'Excellent dark mode contrast! Most users will see it well.',
    excellentLightMode: 'Excellent light mode contrast!',
  };
}

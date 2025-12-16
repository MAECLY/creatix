// Color Analysis Utilities for Thumbnail Previewer

import { extractColors } from 'extract-colors';
import tinycolor from 'tinycolor2';

// Type definition for extract-colors output
interface FinalColor {
  hex: string;
  red: number;
  green: number;
  blue: number;
  area: number;
  hue: number;
  saturation: number;
  lightness: number;
  intensity: number;
}

// YouTube theme backgrounds
export const YOUTUBE_DARK_BG = '#0f0f0f';
export const YOUTUBE_LIGHT_BG = '#ffffff';

export interface ExtractedColor {
  hex: string;
  rgb: { r: number; g: number; b: number };
  percentage: number;
  contrastOnDark: number;
  contrastOnLight: number;
  passesOnDark: boolean;
  passesOnLight: boolean;
}

export interface ContrastResult {
  color: string;
  ratio: number;
  passes: boolean; // WCAG AA (4.5:1)
}

export interface ColorAnalysisResult {
  colors: ExtractedColor[];
  dominantColor: ExtractedColor | null;
  darkThemeScore: number; // 0-100
  lightThemeScore: number; // 0-100
  overallScore: number; // 0-100
  recommendations: string[];
}

/**
 * Calculate contrast ratio between two colors (WCAG formula)
 */
export function calculateContrastRatio(color1: string, color2: string): number {
  const c1 = tinycolor(color1);
  const c2 = tinycolor(color2);

  const l1 = c1.getLuminance();
  const l2 = c2.getLuminance();

  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Check if contrast ratio passes WCAG AA (4.5:1 for normal text)
 */
export function passesWCAG_AA(contrastRatio: number): boolean {
  return contrastRatio >= 4.5;
}

/**
 * Extract colors from an image URL
 */
export async function extractColorsFromImage(
  imageUrl: string,
  maxColors: number = 6
): Promise<FinalColor[]> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = async () => {
      try {
        const colors = await extractColors(img, {
          pixels: 64000, // Sample size
          distance: 0.2, // Color distance threshold
          saturationDistance: 0.2,
          lightnessDistance: 0.2,
          hueDistance: 0.08,
        });

        // Sort by area (percentage) and take top colors
        const sortedColors = colors
          .sort((a, b) => b.area - a.area)
          .slice(0, maxColors);

        resolve(sortedColors);
      } catch (error) {
        reject(error);
      }
    };

    img.onerror = () => {
      reject(new Error('Failed to load image for color extraction'));
    };

    img.src = imageUrl;
  });
}

/**
 * Analyze extracted colors for YouTube visibility
 */
export function analyzeColors(rawColors: FinalColor[]): ExtractedColor[] {
  return rawColors.map((color) => {
    const hex = color.hex;
    const contrastOnDark = calculateContrastRatio(hex, YOUTUBE_DARK_BG);
    const contrastOnLight = calculateContrastRatio(hex, YOUTUBE_LIGHT_BG);

    return {
      hex,
      rgb: { r: color.red, g: color.green, b: color.blue },
      percentage: Math.round(color.area * 100),
      contrastOnDark: Math.round(contrastOnDark * 100) / 100,
      contrastOnLight: Math.round(contrastOnLight * 100) / 100,
      passesOnDark: passesWCAG_AA(contrastOnDark),
      passesOnLight: passesWCAG_AA(contrastOnLight),
    };
  });
}

/**
 * Calculate theme visibility score (0-100)
 */
function calculateThemeScore(colors: ExtractedColor[], theme: 'dark' | 'light'): number {
  if (colors.length === 0) return 0;

  let totalScore = 0;
  let totalWeight = 0;

  for (const color of colors) {
    const weight = color.percentage;
    const contrastRatio = theme === 'dark' ? color.contrastOnDark : color.contrastOnLight;

    // Score based on contrast ratio (max useful contrast around 21:1)
    let score: number;
    if (contrastRatio >= 7) {
      score = 100; // Excellent (AAA)
    } else if (contrastRatio >= 4.5) {
      score = 80; // Good (AA)
    } else if (contrastRatio >= 3) {
      score = 50; // Acceptable for large text
    } else if (contrastRatio >= 2) {
      score = 25; // Poor
    } else {
      score = 0; // Very poor
    }

    totalScore += score * weight;
    totalWeight += weight;
  }

  return totalWeight > 0 ? Math.round(totalScore / totalWeight) : 0;
}

/**
 * Generate recommendations based on color analysis
 */
function generateRecommendations(
  colors: ExtractedColor[],
  darkScore: number,
  lightScore: number
): string[] {
  const recommendations: string[] = [];

  // Check dominant color contrast
  const dominant = colors[0];
  if (dominant) {
    if (!dominant.passesOnDark && !dominant.passesOnLight) {
      recommendations.push('dominantLowContrast');
    } else if (!dominant.passesOnDark) {
      recommendations.push('poorDarkModeVisibility');
    } else if (!dominant.passesOnLight) {
      recommendations.push('poorLightModeVisibility');
    }
  }

  // Check overall theme scores
  if (darkScore < 50 && lightScore < 50) {
    recommendations.push('lowOverallContrast');
  } else if (darkScore < 50) {
    recommendations.push('considerBrighterColors');
  } else if (lightScore < 50) {
    recommendations.push('considerDarkerColors');
  }

  // Check for color variety
  if (colors.length < 3) {
    recommendations.push('addMoreColorVariety');
  }

  // Check for very dark or very light thumbnails
  const avgLightness = colors.reduce((sum, c) => {
    const tc = tinycolor(c.hex);
    return sum + tc.getLuminance();
  }, 0) / colors.length;

  if (avgLightness < 0.1) {
    recommendations.push('thumbnailTooDark');
  } else if (avgLightness > 0.9) {
    recommendations.push('thumbnailTooLight');
  }

  // Good feedback
  if (recommendations.length === 0) {
    recommendations.push('goodColorBalance');
  }

  return recommendations;
}

/**
 * Full color analysis of a thumbnail image
 */
export async function analyzeImageColors(
  imageUrl: string
): Promise<ColorAnalysisResult> {
  try {
    const rawColors = await extractColorsFromImage(imageUrl);
    const colors = analyzeColors(rawColors);

    const darkThemeScore = calculateThemeScore(colors, 'dark');
    const lightThemeScore = calculateThemeScore(colors, 'light');
    const overallScore = Math.round((darkThemeScore + lightThemeScore) / 2);

    const recommendations = generateRecommendations(
      colors,
      darkThemeScore,
      lightThemeScore
    );

    return {
      colors,
      dominantColor: colors[0] || null,
      darkThemeScore,
      lightThemeScore,
      overallScore,
      recommendations,
    };
  } catch (error) {
    console.error('Color analysis failed:', error);
    throw new Error('colorAnalysisFailed');
  }
}

/**
 * Get color category name based on hue
 */
export function getColorCategory(hex: string): string {
  const color = tinycolor(hex);
  const hsl = color.toHsl();
  const { h, s, l } = hsl;

  // Check for achromatic colors first
  if (s < 0.1) {
    if (l < 0.2) return 'black';
    if (l > 0.8) return 'white';
    return 'gray';
  }

  // Categorize by hue
  if (h < 15 || h >= 345) return 'red';
  if (h < 45) return 'orange';
  if (h < 75) return 'yellow';
  if (h < 150) return 'green';
  if (h < 210) return 'cyan';
  if (h < 270) return 'blue';
  if (h < 330) return 'purple';
  return 'pink';
}

/**
 * Check if a color is considered "vibrant" (good saturation and lightness)
 */
export function isVibrant(hex: string): boolean {
  const color = tinycolor(hex);
  const hsl = color.toHsl();
  return hsl.s >= 0.4 && hsl.l >= 0.25 && hsl.l <= 0.75;
}

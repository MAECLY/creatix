// Thumbnail Analysis Utilities
// Lightweight analysis without ML dependencies

import { analyzeImageColors, isVibrant } from './colorAnalysis';

export interface CategoryScore {
  score: number;
  issues: string[];
  label: string;
}

export interface ThumbnailAnalysisResult {
  overallScore: number;
  breakdown: {
    contrast: CategoryScore;
    colorVibrancy: CategoryScore;
    sharpness: CategoryScore;
    themeVisibility: CategoryScore;
    composition: CategoryScore;
  };
  recommendations: string[];
}

/**
 * Load an image and return its ImageData
 */
async function loadImageData(imageUrl: string): Promise<{
  imageData: ImageData;
  width: number;
  height: number;
}> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Failed to get canvas context'));
        return;
      }

      // Resize for faster processing (max 400px)
      const maxSize = 400;
      const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
      const width = Math.floor(img.width * scale);
      const height = Math.floor(img.height * scale);

      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      const imageData = ctx.getImageData(0, 0, width, height);
      resolve({ imageData, width, height });
    };

    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = imageUrl;
  });
}

/**
 * Calculate overall image contrast using RMS contrast
 */
function calculateContrast(imageData: ImageData): number {
  const data = imageData.data;
  const luminances: number[] = [];

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    // Calculate relative luminance
    const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
    luminances.push(luminance);
  }

  // Calculate mean
  const mean = luminances.reduce((a, b) => a + b, 0) / luminances.length;

  // Calculate RMS contrast
  const squaredDiffs = luminances.map((l) => Math.pow(l - mean, 2));
  const variance = squaredDiffs.reduce((a, b) => a + b, 0) / squaredDiffs.length;
  const rmsContrast = Math.sqrt(variance);

  // Normalize to 0-100 (max RMS contrast is ~127.5)
  return Math.min(100, (rmsContrast / 80) * 100);
}

/**
 * Calculate image sharpness using Laplacian variance
 */
function calculateSharpness(imageData: ImageData, width: number, height: number): number {
  const data = imageData.data;
  const grayscale: number[] = [];

  // Convert to grayscale
  for (let i = 0; i < data.length; i += 4) {
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    grayscale.push(gray);
  }

  // Apply Laplacian kernel
  let variance = 0;
  let count = 0;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const laplacian =
        grayscale[idx - width] +
        grayscale[idx - 1] +
        grayscale[idx + 1] +
        grayscale[idx + width] -
        4 * grayscale[idx];

      variance += laplacian * laplacian;
      count++;
    }
  }

  const laplacianVariance = count > 0 ? variance / count : 0;

  // Normalize to 0-100 (empirically determined thresholds)
  // Higher variance = sharper image
  const normalizedSharpness = Math.min(100, (laplacianVariance / 500) * 100);
  return normalizedSharpness;
}

/**
 * Analyze composition - check if content is centered and balanced
 */
function analyzeComposition(imageData: ImageData, width: number, height: number): number {
  const data = imageData.data;

  // Divide image into thirds (rule of thirds)
  const thirdW = Math.floor(width / 3);
  const thirdH = Math.floor(height / 3);

  // Calculate average intensity in different regions
  const regions = {
    center: { sum: 0, count: 0 },
    edges: { sum: 0, count: 0 },
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const intensity = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;

      const isCenter = x >= thirdW && x < thirdW * 2 && y >= thirdH && y < thirdH * 2;

      if (isCenter) {
        regions.center.sum += intensity;
        regions.center.count++;
      } else {
        regions.edges.sum += intensity;
        regions.edges.count++;
      }
    }
  }

  const centerAvg = regions.center.count > 0 ? regions.center.sum / regions.center.count : 0;
  const edgeAvg = regions.edges.count > 0 ? regions.edges.sum / regions.edges.count : 0;

  // Good composition: center should have slightly more visual interest
  // (not too different from edges - balanced)
  const diff = Math.abs(centerAvg - edgeAvg);
  const balanceScore = 100 - Math.min(100, (diff / 128) * 100);

  // Also check for very dark or very bright thumbnails
  const overallAvg = (centerAvg + edgeAvg) / 2;
  const brightnessScore = overallAvg > 30 && overallAvg < 225 ? 100 : 50;

  return (balanceScore + brightnessScore) / 2;
}

/**
 * Analyze a thumbnail and return clickability score
 */
export async function analyzeThumbnail(imageUrl: string): Promise<ThumbnailAnalysisResult> {
  try {
    // Load image data
    const { imageData, width, height } = await loadImageData(imageUrl);

    // Get color analysis from existing utility
    const colorAnalysis = await analyzeImageColors(imageUrl);

    // Calculate individual scores
    const contrastScore = calculateContrast(imageData);
    const sharpnessScore = calculateSharpness(imageData, width, height);
    const compositionScore = analyzeComposition(imageData, width, height);

    // Calculate color vibrancy score
    const vibrantColors = colorAnalysis.colors.filter((c) => isVibrant(c.hex));
    const vibrancyScore = Math.min(100, (vibrantColors.length / 3) * 100);

    // Theme visibility (average of dark and light scores)
    const themeScore = (colorAnalysis.darkThemeScore + colorAnalysis.lightThemeScore) / 2;

    // Build breakdown with issues
    const breakdown = {
      contrast: buildCategoryScore(contrastScore, 'contrast'),
      colorVibrancy: buildCategoryScore(vibrancyScore, 'vibrancy'),
      sharpness: buildCategoryScore(sharpnessScore, 'sharpness'),
      themeVisibility: buildCategoryScore(themeScore, 'theme'),
      composition: buildCategoryScore(compositionScore, 'composition'),
    };

    // Calculate overall score (weighted average)
    const weights = {
      contrast: 0.25,
      colorVibrancy: 0.2,
      sharpness: 0.2,
      themeVisibility: 0.2,
      composition: 0.15,
    };

    const overallScore = Math.round(
      breakdown.contrast.score * weights.contrast +
        breakdown.colorVibrancy.score * weights.colorVibrancy +
        breakdown.sharpness.score * weights.sharpness +
        breakdown.themeVisibility.score * weights.themeVisibility +
        breakdown.composition.score * weights.composition
    );

    // Generate recommendations
    const recommendations = generateRecommendations(breakdown, overallScore);

    return {
      overallScore,
      breakdown,
      recommendations,
    };
  } catch (error) {
    console.error('Thumbnail analysis failed:', error);
    throw new Error('analysisError');
  }
}

function buildCategoryScore(score: number, category: string): CategoryScore {
  const issues: string[] = [];
  let label: string;

  if (score >= 80) {
    label = 'excellent';
  } else if (score >= 60) {
    label = 'good';
  } else if (score >= 40) {
    label = 'average';
    issues.push(`${category}NeedsImprovement`);
  } else {
    label = 'poor';
    issues.push(`${category}Poor`);
  }

  return {
    score: Math.round(score),
    issues,
    label,
  };
}

function generateRecommendations(
  breakdown: ThumbnailAnalysisResult['breakdown'],
  overallScore: number
): string[] {
  const recommendations: string[] = [];

  if (breakdown.contrast.score < 60) {
    recommendations.push('increaseContrast');
  }

  if (breakdown.colorVibrancy.score < 50) {
    recommendations.push('addVibrantColors');
  }

  if (breakdown.sharpness.score < 50) {
    recommendations.push('improveSharpness');
  }

  if (breakdown.themeVisibility.score < 60) {
    recommendations.push('improveThemeVisibility');
  }

  if (breakdown.composition.score < 50) {
    recommendations.push('improveComposition');
  }

  if (overallScore >= 80 && recommendations.length === 0) {
    recommendations.push('greatThumbnail');
  }

  return recommendations;
}

/**
 * Get score color class based on score value
 */
export function getScoreColorClass(score: number): string {
  if (score >= 80) return 'text-green-500';
  if (score >= 60) return 'text-yellow-500';
  if (score >= 40) return 'text-orange-500';
  return 'text-red-500';
}

/**
 * Get score background color class based on score value
 */
export function getScoreBgClass(score: number): string {
  if (score >= 80) return 'bg-green-500';
  if (score >= 60) return 'bg-yellow-500';
  if (score >= 40) return 'bg-orange-500';
  return 'bg-red-500';
}

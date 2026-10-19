/**
 * Chart Capture Utilities
 * Capture Recharts SVG charts as base64 PNG images for PDF embedding
 */

// html2canvas-pro: a maintained html2canvas fork that parses the oklab/oklch
// colors Tailwind 4 emits (html2canvas 1.x threw on them, so the PDF and
// XLSX exports silently lost their charts).
import html2canvas from 'html2canvas-pro';

export interface ChartCaptureOptions {
  /** Output width in pixels */
  width?: number;
  /** Output height in pixels */
  height?: number;
  /** Background color (hex) */
  backgroundColor?: string;
  /** Scale factor for higher resolution */
  scale?: number;
  /** Quality for JPEG (0-1), ignored for PNG */
  quality?: number;
}

const DEFAULT_OPTIONS: ChartCaptureOptions = {
  width: 800,
  height: 400,
  backgroundColor: '#18181b', // zinc-900 dark theme
  scale: 2, // 2x for retina quality
  quality: 1,
};

/**
 * Capture a DOM element (chart container) as a base64 PNG image
 *
 * @param element - The DOM element containing the chart
 * @param options - Capture options
 * @returns Promise<string> - Base64 encoded PNG image data
 */
export async function captureChart(
  element: HTMLElement,
  options?: ChartCaptureOptions
): Promise<string> {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  try {
    const canvas = await html2canvas(element, {
      backgroundColor: opts.backgroundColor,
      scale: opts.scale,
      logging: false,
      useCORS: true,
      allowTaint: false,
      // Ensure SVG elements are captured properly
      onclone: (clonedDoc) => {
        // Find all SVG elements and ensure they have proper dimensions
        const svgs = clonedDoc.querySelectorAll('svg');
        svgs.forEach((svg) => {
          // Ensure SVG has explicit dimensions for canvas rendering
          if (!svg.getAttribute('width')) {
            svg.setAttribute('width', String(opts.width));
          }
          if (!svg.getAttribute('height')) {
            svg.setAttribute('height', String(opts.height));
          }
        });
      },
    });

    // Convert canvas to base64 PNG
    return canvas.toDataURL('image/png', opts.quality);
  } catch (error) {
    console.error('Failed to capture chart:', error);
    throw new Error(`Chart capture failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Capture a chart element by its ID
 *
 * @param elementId - The DOM element ID
 * @param options - Capture options
 * @returns Promise<string | null> - Base64 PNG or null if element not found
 */
export async function captureChartById(
  elementId: string,
  options?: ChartCaptureOptions
): Promise<string | null> {
  const element = document.getElementById(elementId);
  if (!element) {
    console.warn(`Chart element with id "${elementId}" not found`);
    return null;
  }
  return captureChart(element, options);
}

/**
 * Capture multiple charts in parallel
 *
 * @param charts - Array of objects with element and id
 * @param options - Shared capture options
 * @returns Promise<Map<string, string>> - Map of id to base64 image
 */
export async function captureMultipleCharts(
  charts: Array<{ element: HTMLElement; id: string }>,
  options?: ChartCaptureOptions
): Promise<Map<string, string>> {
  const results = new Map<string, string>();

  const captures = await Promise.allSettled(
    charts.map(async ({ element, id }) => {
      const image = await captureChart(element, options);
      return { id, image };
    })
  );

  captures.forEach((result) => {
    if (result.status === 'fulfilled') {
      results.set(result.value.id, result.value.image);
    }
  });

  return results;
}

/**
 * Capture chart with a temporary hidden container for off-screen rendering
 * Useful when you need to render a chart specifically for export
 *
 * @param renderChart - Function that renders the chart into a container
 * @param options - Capture options including width/height
 * @returns Promise<string> - Base64 PNG image
 */
export async function captureOffscreenChart(
  renderChart: (container: HTMLDivElement) => void | Promise<void>,
  options?: ChartCaptureOptions
): Promise<string> {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  // Create hidden container
  const container = document.createElement('div');
  container.style.cssText = `
    position: fixed;
    left: -9999px;
    top: -9999px;
    width: ${opts.width}px;
    height: ${opts.height}px;
    background-color: ${opts.backgroundColor};
    pointer-events: none;
    visibility: hidden;
  `;
  document.body.appendChild(container);

  try {
    // Render the chart
    await renderChart(container);

    // Wait for any async rendering to complete
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Capture the chart
    const image = await captureChart(container, opts);

    return image;
  } finally {
    // Clean up
    document.body.removeChild(container);
  }
}

/**
 * Get image dimensions from base64 data
 */
export function getImageDimensions(base64: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.width, height: img.height });
    };
    img.onerror = () => {
      reject(new Error('Failed to load image'));
    };
    img.src = base64;
  });
}

/**
 * Resize base64 image to fit within max dimensions while maintaining aspect ratio
 */
export async function resizeImage(
  base64: string,
  maxWidth: number,
  maxHeight: number
): Promise<string> {
  const { width, height } = await getImageDimensions(base64);

  // Calculate scale factor
  const scaleX = maxWidth / width;
  const scaleY = maxHeight / height;
  const scale = Math.min(scaleX, scaleY, 1); // Don't upscale

  if (scale >= 1) {
    return base64; // No need to resize
  }

  const newWidth = Math.round(width * scale);
  const newHeight = Math.round(height * scale);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = newWidth;
      canvas.height = newHeight;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Failed to get canvas context'));
        return;
      }

      ctx.drawImage(img, 0, 0, newWidth, newHeight);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => {
      reject(new Error('Failed to load image for resizing'));
    };
    img.src = base64;
  });
}

/**
 * Check if chart capture is supported in the current environment
 */
export function isChartCaptureSupported(): boolean {
  return typeof document !== 'undefined' && typeof HTMLCanvasElement !== 'undefined';
}

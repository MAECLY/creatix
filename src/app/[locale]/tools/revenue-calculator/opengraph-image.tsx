import { generateToolOgImage, ogSize, ogContentType, toolOgData } from '@/lib/og-tools';

const TOOL_SLUG = 'revenue-calculator';

export const alt = toolOgData[TOOL_SLUG]?.en.title || 'Revenue Calculator - Creatix YT';
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return generateToolOgImage(TOOL_SLUG, locale);
}

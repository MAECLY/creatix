import { generateToolOgImage, ogSize, ogContentType, toolOgData } from '@/lib/og-tools';

const TOOL_SLUG = 'tags-extractor';

export const alt = toolOgData[TOOL_SLUG]?.en.title || 'Tags Extractor - Creatix YT';
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return generateToolOgImage(TOOL_SLUG, locale);
}

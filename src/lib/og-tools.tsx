import { ImageResponse } from 'next/og';

export const ogSize = {
  width: 1200,
  height: 630,
};

export const ogContentType = 'image/png';

// Tool icons as SVG paths
const toolIcons: Record<string, string> = {
  'channel-analyzer': 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  'thumbnail-previewer': 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z',
  'title-generator': 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
  'tags-extractor': 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z',
  'trending-thumbnails': 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6',
  'comments-analyzer': 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z',
  'revenue-calculator': 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  'ads-analyzer': 'M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z',
  'description-analyzer': 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
};

// Tool data for OG images
export const toolOgData: Record<string, {
  es: { title: string; subtitle: string };
  en: { title: string; subtitle: string };
  color: string;
}> = {
  'channel-analyzer': {
    es: { title: 'Analizador de Canales', subtitle: 'Analiza estadísticas y rendimiento de cualquier canal de YouTube' },
    en: { title: 'Channel Analyzer', subtitle: 'Analyze any YouTube channel\'s statistics and performance' },
    color: '#10b981', // emerald
  },
  'thumbnail-previewer': {
    es: { title: 'Previsualizador de Miniaturas', subtitle: 'Visualiza cómo se verán tus miniaturas en YouTube' },
    en: { title: 'Thumbnail Previewer', subtitle: 'Preview how your thumbnails will look on YouTube' },
    color: '#06b6d4', // cyan
  },
  'title-generator': {
    es: { title: 'Generador de Títulos', subtitle: 'Analiza patrones de títulos y optimiza tus videos' },
    en: { title: 'Title Generator', subtitle: 'Analyze title patterns and optimize your videos' },
    color: '#06b6d4', // cyan
  },
  'tags-extractor': {
    es: { title: 'Extractor de Tags', subtitle: 'Extrae y analiza tags de cualquier video de YouTube' },
    en: { title: 'Tags Extractor', subtitle: 'Extract and analyze tags from any YouTube video' },
    color: '#8b5cf6', // purple
  },
  'trending-thumbnails': {
    es: { title: 'Miniaturas en Tendencia', subtitle: 'Analiza las miniaturas de los videos más populares' },
    en: { title: 'Trending Thumbnails', subtitle: 'Analyze thumbnails from the most popular videos' },
    color: '#06b6d4', // cyan
  },
  'comments-analyzer': {
    es: { title: 'Analizador de Comentarios', subtitle: 'Analiza el sentimiento de los comentarios de YouTube' },
    en: { title: 'Comments Analyzer', subtitle: 'Analyze the sentiment of YouTube comments' },
    color: '#8b5cf6', // purple
  },
  'revenue-calculator': {
    es: { title: 'Calculadora de Ingresos', subtitle: 'Estima los ingresos potenciales de un canal' },
    en: { title: 'Revenue Calculator', subtitle: 'Estimate the potential revenue of a channel' },
    color: '#f59e0b', // amber
  },
  'ads-analyzer': {
    es: { title: 'Analizador de Anuncios', subtitle: 'Analiza los anuncios en videos de YouTube' },
    en: { title: 'Ads Analyzer', subtitle: 'Analyze ads on YouTube videos' },
    color: '#8b5cf6', // purple
  },
  'description-analyzer': {
    es: { title: 'Analizador de Descripciones', subtitle: 'Optimiza las descripciones de tus videos' },
    en: { title: 'Description Analyzer', subtitle: 'Optimize your video descriptions' },
    color: '#10b981', // emerald
  },
};

export function generateToolOgImage(toolSlug: string, locale: string = 'es') {
  const data = toolOgData[toolSlug];
  const iconPath = toolIcons[toolSlug];
  const localeData = data?.[locale as 'es' | 'en'] || data?.es;
  const color = data?.color || '#06b6d4';

  if (!data || !localeData) {
    return null;
  }

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#18181b',
          backgroundImage: 'linear-gradient(135deg, #18181b 0%, #27272a 50%, #18181b 100%)',
        }}
      >
        {/* Tool Icon */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 100,
            height: 100,
            borderRadius: 20,
            backgroundColor: `${color}20`,
            border: `2px solid ${color}`,
            marginBottom: 30,
          }}
        >
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke={color}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={iconPath} />
          </svg>
        </div>

        {/* Tool Title */}
        <div
          style={{
            display: 'flex',
            fontSize: 52,
            fontWeight: 'bold',
            color: 'white',
            marginBottom: 16,
            textAlign: 'center',
          }}
        >
          {localeData.title}
        </div>

        {/* Tool Subtitle */}
        <div
          style={{
            display: 'flex',
            fontSize: 28,
            color: '#a1a1aa',
            textAlign: 'center',
            maxWidth: 900,
            marginBottom: 40,
          }}
        >
          {localeData.subtitle}
        </div>

        {/* Creatix YT Branding */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 40,
              height: 40,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #00E5FF 0%, #06b6d4 25%, #3b82f6 50%, #7C3AED 75%, #a855f7 100%)',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
              <path d="M3 3v18h18V3H3zm16 16H5V5h14v14zM7 7h4v4H7V7zm6 0h4v2h-4V7zm0 4h4v2h-4v-2zm-6 4h10v2H7v-2z" />
            </svg>
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 24,
              fontWeight: 'bold',
              background: 'linear-gradient(90deg, #00E5FF, #06b6d4, #3b82f6, #7C3AED)',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            Creatix YT
          </div>
        </div>
      </div>
    ),
    {
      ...ogSize,
    }
  );
}

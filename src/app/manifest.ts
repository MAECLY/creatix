import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Creatix YT - Smart Creator Tools',
    short_name: 'Creatix YT',
    description: 'Suite de herramientas inteligentes para creadores de YouTube',
    start_url: '/',
    display: 'standalone',
    background_color: '#18181b',
    theme_color: '#06b6d4',
    orientation: 'portrait-primary',
    categories: ['productivity', 'utilities', 'social'],
    icons: [
      {
        src: '/api/icon/192',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/api/icon/512',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}

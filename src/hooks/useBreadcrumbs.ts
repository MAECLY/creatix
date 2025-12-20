'use client';

import { useMemo } from 'react';
import { usePathname } from '@/i18n/routing';

export interface BreadcrumbItem {
  key: string;
  href: string;
  isCurrentPage: boolean;
}

// Map route segments to translation keys
const routeKeyMap: Record<string, string> = {
  'tools': 'tools',
  'thumbnail-previewer': 'thumbnailPreviewer',
  'trending-thumbnails': 'trendingThumbnails',
  'title-generator': 'titleGenerator',
  'tags-extractor': 'tagsExtractor',
  'ads-analyzer': 'adsAnalyzer',
  'revenue-calculator': 'revenueCalculator',
  'channel-analyzer': 'channelAnalyzer',
  'profile': 'profile',
  'settings': 'settings',
  'security': 'security',
  'premium': 'premium',
  'support': 'support',
  'about': 'about',
  'privacy': 'privacy',
  'terms': 'terms',
  'cookies': 'cookies',
  'compare': 'compare',
  'historical': 'historical',
  'partners': 'partners',
};

// Routes where breadcrumbs should be hidden
const hiddenRoutes = ['/', '/auth/login', '/auth/register', '/auth/callback', '/auth/logout'];

export function useBreadcrumbs(): BreadcrumbItem[] | null {
  const pathname = usePathname();

  return useMemo(() => {
    // Check if breadcrumbs should be hidden
    if (hiddenRoutes.includes(pathname) || pathname.startsWith('/auth/')) {
      return null;
    }

    // Split pathname into segments, filter empty strings
    const segments = pathname.split('/').filter(seg => seg);

    // Generate breadcrumb items
    const items: BreadcrumbItem[] = [];
    let accumulatedPath = '';

    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];
      accumulatedPath += `/${segment}`;

      const key = routeKeyMap[segment];
      if (key) {
        items.push({
          key,
          href: accumulatedPath,
          isCurrentPage: i === segments.length - 1,
        });
      }
    }

    // Return null if no valid breadcrumb items
    if (items.length === 0) {
      return null;
    }

    return items;
  }, [pathname]);
}

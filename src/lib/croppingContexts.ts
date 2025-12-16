// YouTube Cropping Contexts
// Defines how YouTube displays thumbnails in different contexts

export interface CroppingContext {
  id: string;
  nameKey: string; // i18n key
  width: number;
  height: number;
  descriptionKey: string; // i18n key
  scale: number; // For display purposes
}

// YouTube displays thumbnails at 16:9 aspect ratio in most contexts
// These are the most common display sizes

export const CROPPING_CONTEXTS: CroppingContext[] = [
  {
    id: 'search-mobile',
    nameKey: 'searchMobile',
    width: 360,
    height: 202,
    descriptionKey: 'searchMobileDesc',
    scale: 1,
  },
  {
    id: 'search-desktop',
    nameKey: 'searchDesktop',
    width: 246,
    height: 138,
    descriptionKey: 'searchDesktopDesc',
    scale: 0.8,
  },
  {
    id: 'sidebar',
    nameKey: 'sidebar',
    width: 168,
    height: 94,
    descriptionKey: 'sidebarDesc',
    scale: 0.6,
  },
  {
    id: 'home-feed',
    nameKey: 'homeFeed',
    width: 320,
    height: 180,
    descriptionKey: 'homeFeedDesc',
    scale: 0.9,
  },
  {
    id: 'end-screen',
    nameKey: 'endScreen',
    width: 200,
    height: 112,
    descriptionKey: 'endScreenDesc',
    scale: 0.7,
  },
  {
    id: 'notification',
    nameKey: 'notification',
    width: 120,
    height: 67,
    descriptionKey: 'notificationDesc',
    scale: 0.5,
  },
];

// Safe zone is the center 80% where critical content should be placed
export const SAFE_ZONE_PERCENTAGE = 0.8;

export function getSafeZoneDimensions(width: number, height: number) {
  const safeWidth = width * SAFE_ZONE_PERCENTAGE;
  const safeHeight = height * SAFE_ZONE_PERCENTAGE;
  const offsetX = (width - safeWidth) / 2;
  const offsetY = (height - safeHeight) / 2;

  return {
    width: safeWidth,
    height: safeHeight,
    offsetX,
    offsetY,
  };
}

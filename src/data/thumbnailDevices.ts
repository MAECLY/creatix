import type { DeviceCategory, ThumbnailDevice } from '@/types/thumbnail';

type DeviceSpec = Omit<ThumbnailDevice, 'id' | 'isActive' | 'sortOrder'>;

/**
 * Devices for the thumbnail previewer, in display order.
 * Ported from the former `thumbnail_devices` seed (Supabase migration 007).
 */
const SPECS: DeviceSpec[] = [
  // Mobile
  { name: 'iPhone 15 Pro Max', category: 'mobile', width: 430, height: 932, pixelRatio: 3, youtubeThumbnailWidth: 168, youtubeThumbnailHeight: 94 },
  { name: 'iPhone 15', category: 'mobile', width: 390, height: 844, pixelRatio: 3, youtubeThumbnailWidth: 168, youtubeThumbnailHeight: 94 },
  { name: 'iPhone SE', category: 'mobile', width: 375, height: 667, pixelRatio: 2, youtubeThumbnailWidth: 157, youtubeThumbnailHeight: 88 },
  { name: 'Samsung Galaxy S25 Ultra', category: 'mobile', width: 412, height: 915, pixelRatio: 3, youtubeThumbnailWidth: 168, youtubeThumbnailHeight: 94 },
  { name: 'Samsung Galaxy S25', category: 'mobile', width: 360, height: 800, pixelRatio: 3, youtubeThumbnailWidth: 157, youtubeThumbnailHeight: 88 },
  { name: 'Google Pixel 8', category: 'mobile', width: 412, height: 915, pixelRatio: 2.75, youtubeThumbnailWidth: 168, youtubeThumbnailHeight: 94 },
  // Tablet
  { name: 'iPad Pro 12.9"', category: 'tablet', width: 1024, height: 1366, pixelRatio: 2, youtubeThumbnailWidth: 246, youtubeThumbnailHeight: 138 },
  { name: 'iPad Air', category: 'tablet', width: 820, height: 1180, pixelRatio: 2, youtubeThumbnailWidth: 210, youtubeThumbnailHeight: 118 },
  { name: 'iPad Mini', category: 'tablet', width: 768, height: 1024, pixelRatio: 2, youtubeThumbnailWidth: 196, youtubeThumbnailHeight: 110 },
  { name: 'Samsung Galaxy Tab S9', category: 'tablet', width: 800, height: 1280, pixelRatio: 2, youtubeThumbnailWidth: 204, youtubeThumbnailHeight: 115 },
  // Desktop
  { name: 'MacBook Pro 14"', category: 'desktop', width: 1512, height: 982, pixelRatio: 2, youtubeThumbnailWidth: 336, youtubeThumbnailHeight: 189 },
  { name: 'MacBook Air', category: 'desktop', width: 1470, height: 956, pixelRatio: 2, youtubeThumbnailWidth: 336, youtubeThumbnailHeight: 189 },
  { name: 'Desktop FHD', category: 'desktop', width: 1920, height: 1080, pixelRatio: 1, youtubeThumbnailWidth: 336, youtubeThumbnailHeight: 189 },
  { name: 'Desktop 2K', category: 'desktop', width: 2560, height: 1440, pixelRatio: 1, youtubeThumbnailWidth: 336, youtubeThumbnailHeight: 189 },
  // TV
  { name: 'YouTube TV', category: 'tv', width: 1920, height: 1080, pixelRatio: 1, youtubeThumbnailWidth: 400, youtubeThumbnailHeight: 225 },
  { name: '4K TV', category: 'tv', width: 3840, height: 2160, pixelRatio: 1, youtubeThumbnailWidth: 480, youtubeThumbnailHeight: 270 },
];

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const THUMBNAIL_DEVICES: readonly ThumbnailDevice[] = SPECS.map((spec, index) => ({
  ...spec,
  id: slug(spec.name),
  isActive: true,
  sortOrder: index + 1,
}));

export const DEVICE_CATEGORIES: readonly DeviceCategory[] = ['mobile', 'tablet', 'desktop', 'tv'];

export const DEVICES_BY_CATEGORY: Readonly<Record<DeviceCategory, readonly ThumbnailDevice[]>> = {
  mobile: THUMBNAIL_DEVICES.filter((d) => d.category === 'mobile'),
  tablet: THUMBNAIL_DEVICES.filter((d) => d.category === 'tablet'),
  desktop: THUMBNAIL_DEVICES.filter((d) => d.category === 'desktop'),
  tv: THUMBNAIL_DEVICES.filter((d) => d.category === 'tv'),
};

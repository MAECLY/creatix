'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import type { ThumbnailDevice } from '@/types/thumbnail';

interface DevicePreviewCardProps {
  device: ThumbnailDevice;
  thumbnailUrl: string;
}

export default function DevicePreviewCard({
  device,
  thumbnailUrl,
}: DevicePreviewCardProps) {
  const t = useTranslations('tools.thumbnailPreviewer.devices');
  // Scale factor for display (devices would be too large otherwise)
  const getScaleFactor = () => {
    switch (device.category) {
      case 'mobile':
        return 0.35;
      case 'tablet':
        return 0.25;
      case 'desktop':
        return 0.2;
      case 'tv':
        return 0.15;
      default:
        return 0.3;
    }
  };

  const scale = getScaleFactor();
  const displayWidth = Math.round(device.width * scale);
  const displayHeight = Math.round(device.height * scale);
  const thumbnailWidth = Math.round(device.youtubeThumbnailWidth * scale);
  const thumbnailHeight = Math.round(device.youtubeThumbnailHeight * scale);

  // Calculate thumbnail position (centered horizontally, slightly above center vertically)
  const thumbnailTop = Math.round(displayHeight * 0.25);
  const thumbnailLeft = Math.round((displayWidth - thumbnailWidth) / 2);

  return (
    <div className="flex flex-col items-center">
      {/* Device Frame */}
      <div
        className="relative bg-zinc-900 rounded-xl border-2 border-zinc-700 overflow-hidden shadow-lg"
        style={{
          width: displayWidth,
          height: displayHeight,
        }}
      >
        {/* Screen bezel effect */}
        <div className="absolute inset-2 bg-zinc-950 rounded-lg overflow-hidden">
          {/* YouTube-like background */}
          <div className="absolute inset-0 bg-gradient-to-b from-zinc-900 to-zinc-950" />

          {/* Thumbnail preview */}
          <div
            className="absolute"
            style={{
              top: thumbnailTop,
              left: thumbnailLeft,
              width: thumbnailWidth,
              height: thumbnailHeight,
            }}
          >
            <Image
              src={thumbnailUrl}
              alt={t('previewAlt', { device: device.name })}
              fill
              className="object-cover rounded-sm"
              unoptimized
            />
            {/* Video duration badge simulation */}
            <div className="absolute bottom-1 right-1 px-1 py-0.5 bg-black/80 rounded text-white text-[6px] font-medium">
              12:34
            </div>
          </div>

          {/* Additional mock thumbnails below (smaller, faded) */}
          <div
            className="absolute flex gap-1"
            style={{
              top: thumbnailTop + thumbnailHeight + 8,
              left: thumbnailLeft,
              width: thumbnailWidth,
            }}
          >
            {[1, 2].map((i) => (
              <div
                key={i}
                className="flex-1 bg-zinc-800 rounded-sm opacity-30"
                style={{ height: thumbnailHeight * 0.5 }}
              />
            ))}
          </div>
        </div>

        {/* Device notch for mobile */}
        {device.category === 'mobile' && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-zinc-800 rounded-full" />
        )}

        {/* Home indicator for mobile/tablet */}
        {(device.category === 'mobile' || device.category === 'tablet') && (
          <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-8 h-1 bg-zinc-600 rounded-full" />
        )}
      </div>

      {/* Device Info */}
      <div className="mt-3 text-center">
        <p className="text-sm font-medium text-zinc-200">{device.name}</p>
        <p className="text-xs text-zinc-500">
          {device.width} × {device.height}
        </p>
        <p className="text-xs text-cyan-500">
          {t('thumbnailSize', { width: device.youtubeThumbnailWidth, height: device.youtubeThumbnailHeight })}
        </p>
      </div>
    </div>
  );
}

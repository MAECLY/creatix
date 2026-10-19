'use client';

import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { DEVICES_BY_CATEGORY, THUMBNAIL_DEVICES } from '@/data/thumbnailDevices';
import type { DeviceCategory } from '@/types/thumbnail';
import DeviceCategoryTabs from './DeviceCategoryTabs';
import DevicePreviewCard from './DevicePreviewCard';

interface DevicePreviewGridProps {
  thumbnailUrl: string;
}

export default function DevicePreviewGrid({ thumbnailUrl }: DevicePreviewGridProps) {
  const t = useTranslations('tools.thumbnailPreviewer.devices');
  const [activeCategory, setActiveCategory] = useState<DeviceCategory | 'all'>('all');

  const filteredDevices = useMemo(() => {
    if (activeCategory === 'all') {
      return THUMBNAIL_DEVICES;
    }
    return DEVICES_BY_CATEGORY[activeCategory] || [];
  }, [activeCategory]);

  const counts = {
    mobile: DEVICES_BY_CATEGORY.mobile.length,
    tablet: DEVICES_BY_CATEGORY.tablet.length,
    desktop: DEVICES_BY_CATEGORY.desktop.length,
    tv: DEVICES_BY_CATEGORY.tv.length,
  };

  return (
    <div className="space-y-6">
      {/* Category Tabs */}
      <DeviceCategoryTabs
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        counts={counts}
      />

      {/* Device Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 justify-items-center">
        {filteredDevices.map((device) => (
          <DevicePreviewCard
            key={device.id}
            device={device}
            thumbnailUrl={thumbnailUrl}
          />
        ))}
      </div>

      {filteredDevices.length === 0 && (
        <div className="text-center py-12 text-zinc-500">
          {t('noDevices')}
        </div>
      )}
    </div>
  );
}

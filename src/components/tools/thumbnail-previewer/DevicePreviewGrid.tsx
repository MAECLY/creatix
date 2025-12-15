'use client';

import { useState, useMemo } from 'react';
import { useDevices } from '@/hooks/useDevices';
import type { DeviceCategory } from '@/types/thumbnail';
import DeviceCategoryTabs from './DeviceCategoryTabs';
import DevicePreviewCard from './DevicePreviewCard';

interface DevicePreviewGridProps {
  thumbnailUrl: string;
}

export default function DevicePreviewGrid({ thumbnailUrl }: DevicePreviewGridProps) {
  const { devices, devicesByCategory, loading, error } = useDevices();
  const [activeCategory, setActiveCategory] = useState<DeviceCategory | 'all'>('all');

  const filteredDevices = useMemo(() => {
    if (activeCategory === 'all') {
      return devices;
    }
    return devicesByCategory[activeCategory] || [];
  }, [devices, devicesByCategory, activeCategory]);

  const counts = useMemo(
    () => ({
      mobile: devicesByCategory.mobile.length,
      tablet: devicesByCategory.tablet.length,
      desktop: devicesByCategory.desktop.length,
      tv: devicesByCategory.tv.length,
    }),
    [devicesByCategory]
  );

  if (loading) {
    return (
      <div className="space-y-6">
        {/* Skeleton tabs */}
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-10 w-24 bg-zinc-800 rounded-lg animate-pulse"
            />
          ))}
        </div>
        {/* Skeleton grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="flex flex-col items-center">
              <div className="w-32 h-56 bg-zinc-800 rounded-xl animate-pulse" />
              <div className="mt-3 space-y-2">
                <div className="h-4 w-24 bg-zinc-800 rounded animate-pulse" />
                <div className="h-3 w-16 bg-zinc-800 rounded animate-pulse mx-auto" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-lg text-center">
        <p className="text-red-400">Error loading devices: {error}</p>
      </div>
    );
  }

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
          No devices found for this category.
        </div>
      )}
    </div>
  );
}

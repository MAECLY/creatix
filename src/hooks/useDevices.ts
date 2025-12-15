'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import type {
  ThumbnailDevice,
  ThumbnailDeviceRow,
  DeviceCategory,
  transformDeviceRow,
} from '@/types/thumbnail';
import { transformDeviceRow as transform } from '@/types/thumbnail';

interface UseDevicesReturn {
  devices: ThumbnailDevice[];
  devicesByCategory: Record<DeviceCategory, ThumbnailDevice[]>;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

// In-memory cache for devices
let cachedDevices: ThumbnailDevice[] | null = null;
let cacheTimestamp: number | null = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export function useDevices(): UseDevicesReturn {
  const [devices, setDevices] = useState<ThumbnailDevice[]>(cachedDevices || []);
  const [loading, setLoading] = useState(!cachedDevices);
  const [error, setError] = useState<string | null>(null);

  const fetchDevices = useCallback(async (forceRefresh = false) => {
    // Check cache validity
    if (
      !forceRefresh &&
      cachedDevices &&
      cacheTimestamp &&
      Date.now() - cacheTimestamp < CACHE_DURATION
    ) {
      setDevices(cachedDevices);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { data, error: fetchError } = await supabase
        .from('thumbnail_devices')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (fetchError) {
        throw new Error(fetchError.message);
      }

      const transformedDevices = (data as ThumbnailDeviceRow[]).map(transform);

      // Update cache
      cachedDevices = transformedDevices;
      cacheTimestamp = Date.now();

      setDevices(transformedDevices);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch devices';
      setError(message);
      console.error('Error fetching devices:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDevices();
  }, [fetchDevices]);

  const refresh = useCallback(async () => {
    await fetchDevices(true);
  }, [fetchDevices]);

  // Group devices by category
  const devicesByCategory = useMemo(() => {
    const grouped: Record<DeviceCategory, ThumbnailDevice[]> = {
      mobile: [],
      tablet: [],
      desktop: [],
      tv: [],
    };

    for (const device of devices) {
      if (grouped[device.category]) {
        grouped[device.category].push(device);
      }
    }

    return grouped;
  }, [devices]);

  return {
    devices,
    devicesByCategory,
    loading,
    error,
    refresh,
  };
}

// Hook for getting device counts per category
export function useDeviceCounts(): Record<DeviceCategory, number> {
  const { devicesByCategory } = useDevices();

  return useMemo(() => ({
    mobile: devicesByCategory.mobile.length,
    tablet: devicesByCategory.tablet.length,
    desktop: devicesByCategory.desktop.length,
    tv: devicesByCategory.tv.length,
  }), [devicesByCategory]);
}

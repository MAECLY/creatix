/**
 * Shared types for the historical comparison feature.
 * These types are used across API routes and components.
 */

import type { MonthlySnapshot } from '@/app/api/historical/route';

/**
 * Channel option for dropdowns and selectors.
 * Represents a channel that has historical snapshots available.
 */
export interface ChannelOption {
  channel_id: string;
  channel_title: string;
  channel_thumbnail: string;
}

/**
 * Numeric fields of MonthlySnapshot that can be used for trend calculations.
 * This excludes string fields like 'id', 'user_id', 'channel_id', etc.
 */
export type NumericSnapshotField =
  | 'video_count'
  | 'total_views'
  | 'avg_views'
  | 'total_duration'
  | 'avg_duration'
  | 'shorts_count'
  | 'long_form_count'
  | 'total_likes'
  | 'total_comments'
  | 'engagement_rate'
  | 'top_video_views';

/**
 * Type guard to check if a field is a numeric snapshot field.
 */
export function isNumericSnapshotField(field: keyof MonthlySnapshot): field is NumericSnapshotField {
  const numericFields: NumericSnapshotField[] = [
    'video_count',
    'total_views',
    'avg_views',
    'total_duration',
    'avg_duration',
    'shorts_count',
    'long_form_count',
    'total_likes',
    'total_comments',
    'engagement_rate',
    'top_video_views',
  ];
  return numericFields.includes(field as NumericSnapshotField);
}

// Re-export MonthlySnapshot for convenience
export type { MonthlySnapshot } from '@/app/api/historical/route';

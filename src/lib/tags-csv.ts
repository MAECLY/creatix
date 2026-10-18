import { toCsv } from '@/lib/csv';
import type { TagEffectiveness, TagFrequency } from '@/types/tags';

/** UTF-8 byte order mark so Excel opens the file with the right encoding. */
export const CSV_BOM = '﻿';

/**
 * CSV for the tags of one video. Tags are chosen by third-party uploaders, so
 * they go through `toCsv` (formula-injection protection), never string
 * concatenation.
 */
export function buildSingleVideoTagsCsv(tags: string[]): string {
  return CSV_BOM + toCsv({ fields: ['Tag'], data: tags.map((tag) => [tag]) });
}

/** CSV for the channel tag analysis (usage, average views, views per use). */
export function buildChannelTagsCsv(topTags: TagFrequency[], effectiveness: TagEffectiveness[]): string {
  const viewsPerUse = new Map(effectiveness.map((e) => [e.tag, e.viewsPerUse]));
  return (
    CSV_BOM +
    toCsv({
      fields: ['Tag', 'Usage Count', 'Average Views', 'Views Per Use'],
      data: topTags.map((t) => [t.tag, t.count, t.avgViews, viewsPerUse.get(t.tag) || 'N/A']),
    })
  );
}

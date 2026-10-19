export type FAQCategory =
  | 'general'
  | 'channel-analyzer'
  | 'tools'
  | 'open-source'
  | 'privacy'
  | 'technical';

export type FAQLocale = 'es' | 'en';

/** Static FAQ entry with both languages (see `src/data/faqs.ts`). */
export interface FAQEntry {
  id: string;
  category: FAQCategory;
  question: Record<FAQLocale, string>;
  answer: Record<FAQLocale, string>;
  showOnHomepage: boolean;
}

/** FAQ resolved to one language, as rendered by the UI. */
export interface FAQLocalized {
  id: string;
  category: FAQCategory;
  question: string;
  answer: string;
  display_order: number;
  show_on_homepage: boolean;
}

export const FAQ_CATEGORIES: readonly FAQCategory[] = [
  'general',
  'channel-analyzer',
  'tools',
  'open-source',
  'privacy',
  'technical',
];

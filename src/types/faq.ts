export interface FAQ {
  id: string;
  category: FAQCategory;
  question_en: string;
  answer_en: string;
  question_es: string;
  answer_es: string;
  display_order: number;
  show_on_homepage: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type FAQCategory =
  | 'general'
  | 'channel-analyzer'
  | 'tools'
  | 'premium'
  | 'privacy'
  | 'technical';

export interface FAQLocalized {
  id: string;
  category: FAQCategory;
  question: string;
  answer: string;
  display_order: number;
  show_on_homepage: boolean;
}

export const FAQ_CATEGORIES: { key: FAQCategory; icon: string }[] = [
  { key: 'general', icon: 'HelpCircle' },
  { key: 'channel-analyzer', icon: 'BarChart3' },
  { key: 'tools', icon: 'Wrench' },
  { key: 'premium', icon: 'Crown' },
  { key: 'privacy', icon: 'Shield' },
  { key: 'technical', icon: 'Settings' },
];

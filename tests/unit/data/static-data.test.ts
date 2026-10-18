import { describe, expect, it } from 'vitest';
import { FAQS, getFaqCategories, getFaqs } from '@/data/faqs';
import { DEVICE_CATEGORIES, DEVICES_BY_CATEGORY, THUMBNAIL_DEVICES } from '@/data/thumbnailDevices';
import { FAQ_CATEGORIES } from '@/types/faq';
import es from '@/messages/es.json';
import en from '@/messages/en.json';

describe('static FAQ data', () => {
  it('has unique ids and both languages filled in', () => {
    expect(new Set(FAQS.map((f) => f.id)).size).toBe(FAQS.length);
    for (const faq of FAQS) {
      for (const lang of ['es', 'en'] as const) {
        expect(faq.question[lang].trim(), `${faq.id}.question.${lang}`).not.toBe('');
        expect(faq.answer[lang].trim(), `${faq.id}.answer.${lang}`).not.toBe('');
      }
    }
  });

  it('never mentions paid plans as available', () => {
    const text = FAQS.flatMap((f) => [f.answer.en, f.question.en]).join(' ');
    expect(text).not.toMatch(/ko-?fi|supporter|\bvip\b|upgrade/i);
  });

  it('only uses known categories, each with an i18n label', () => {
    for (const category of getFaqCategories()) {
      expect(FAQ_CATEGORIES).toContain(category);
      expect(es.faqPage.categories).toHaveProperty(category);
      expect(en.faqPage.categories).toHaveProperty(category);
    }
  });

  it('localizes and filters', () => {
    const all = getFaqs('en');
    expect(all).toHaveLength(FAQS.length);
    expect(all[0]).toMatchObject({ id: FAQS[0].id, question: FAQS[0].question.en, display_order: 1 });
    expect(getFaqs('es')[0].question).toBe(FAQS[0].question.es);
    expect(getFaqs('fr')[0].question).toBe(FAQS[0].question.en);

    const home = getFaqs('es', { homepageOnly: true });
    expect(home.length).toBeGreaterThan(0);
    expect(home.every((f) => f.show_on_homepage)).toBe(true);

    const privacy = getFaqs('en', { category: 'privacy' });
    expect(privacy.length).toBeGreaterThan(0);
    expect(privacy.every((f) => f.category === 'privacy')).toBe(true);
  });
});

describe('static thumbnail devices', () => {
  it('ports the 16 seeded devices with unique ids and stable order', () => {
    expect(THUMBNAIL_DEVICES).toHaveLength(16);
    expect(new Set(THUMBNAIL_DEVICES.map((d) => d.id)).size).toBe(16);
    expect(THUMBNAIL_DEVICES.map((d) => d.sortOrder)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
    expect(THUMBNAIL_DEVICES[0]).toMatchObject({ id: 'iphone-15-pro-max', category: 'mobile', width: 430, height: 932 });
  });

  it('groups devices by category', () => {
    expect(DEVICE_CATEGORIES.map((c) => DEVICES_BY_CATEGORY[c].length)).toEqual([6, 4, 4, 2]);
    for (const device of THUMBNAIL_DEVICES) {
      expect(device.isActive).toBe(true);
      expect(device.width).toBeGreaterThan(0);
      expect(device.youtubeThumbnailWidth / device.youtubeThumbnailHeight).toBeCloseTo(16 / 9, 1);
    }
  });
});

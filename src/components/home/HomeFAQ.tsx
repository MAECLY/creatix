'use client';

import { useState, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/routing';
import { motion } from 'framer-motion';
import { HelpCircle, ArrowRight } from 'lucide-react';
import { FAQAccordion } from '@/components/faq';
import type { FAQLocalized } from '@/types/faq';

export default function HomeFAQ() {
  const t = useTranslations('homeFaq');
  const locale = useLocale();
  const [faqs, setFaqs] = useState<FAQLocalized[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const response = await fetch(`/api/faqs?locale=${locale}&homepage=true`);
        if (response.ok) {
          const data = await response.json();
          setFaqs(data);
        }
      } catch (error) {
        console.error('Error fetching FAQs:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFaqs();
  }, [locale]);

  // Don't render if no FAQs
  if (!loading && faqs.length === 0) {
    return null;
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="py-16"
    >
      {/* Section Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-cyan-500/10 text-cyan-400 mb-4">
          <HelpCircle className="w-6 h-6" />
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-zinc-100 mb-3">
          {t('title')}
        </h2>
        <p className="text-zinc-400 max-w-xl mx-auto">
          {t('subtitle')}
        </p>
      </div>

      {/* FAQ Accordion */}
      <div className="max-w-2xl mx-auto">
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-cyan-500 border-t-transparent" />
          </div>
        ) : (
          <FAQAccordion faqs={faqs} defaultOpenIndex={0} />
        )}
      </div>

      {/* View All Link */}
      <div className="text-center mt-8">
        <Link
          href="/faq"
          className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors font-medium"
        >
          {t('viewAll')}
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </motion.section>
  );
}

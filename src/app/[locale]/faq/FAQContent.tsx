'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { HelpCircle, BarChart3, Wrench, Crown, Shield, Settings } from 'lucide-react';
import { FAQAccordion } from '@/components/faq';
import { generateFAQJsonLd } from '@/lib/seo';
import type { FAQLocalized, FAQCategory } from '@/types/faq';

interface FAQContentProps {
  locale: string;
}

const categoryIcons: Record<FAQCategory, React.ReactNode> = {
  general: <HelpCircle className="w-5 h-5" />,
  'channel-analyzer': <BarChart3 className="w-5 h-5" />,
  tools: <Wrench className="w-5 h-5" />,
  premium: <Crown className="w-5 h-5" />,
  privacy: <Shield className="w-5 h-5" />,
  technical: <Settings className="w-5 h-5" />,
};

const categoryColors: Record<FAQCategory, string> = {
  general: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
  'channel-analyzer': 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  tools: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
  premium: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  privacy: 'text-green-400 bg-green-500/10 border-green-500/20',
  technical: 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20',
};

export default function FAQContent({ locale }: FAQContentProps) {
  const t = useTranslations('faqPage');
  const [faqs, setFaqs] = useState<FAQLocalized[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<FAQCategory | 'all'>('all');

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const response = await fetch(`/api/faqs?locale=${locale}`);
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

  // Group FAQs by category
  const groupedFaqs = faqs.reduce((acc, faq) => {
    if (!acc[faq.category]) {
      acc[faq.category] = [];
    }
    acc[faq.category].push(faq);
    return acc;
  }, {} as Record<FAQCategory, FAQLocalized[]>);

  const categories = Object.keys(groupedFaqs) as FAQCategory[];

  const filteredFaqs = selectedCategory === 'all'
    ? faqs
    : faqs.filter((faq) => faq.category === selectedCategory);

  // Generate JSON-LD for SEO
  const faqJsonLd = generateFAQJsonLd(
    faqs.map((faq) => ({ question: faq.question, answer: faq.answer }))
  );

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-cyan-500 border-t-transparent" />
      </div>
    );
  }

  if (faqs.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-zinc-400">{t('noFaqs')}</p>
      </div>
    );
  }

  return (
    <>
      {/* JSON-LD for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Category Filter */}
      <div className="flex flex-wrap justify-center gap-2 mb-8">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
            selectedCategory === 'all'
              ? 'bg-cyan-500 text-white'
              : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
          }`}
        >
          {t('allCategories')}
        </button>
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${
              selectedCategory === category
                ? 'bg-cyan-500 text-white'
                : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
            }`}
          >
            {categoryIcons[category]}
            {t(`categories.${category}`)}
          </button>
        ))}
      </div>

      {/* FAQ List */}
      {selectedCategory === 'all' ? (
        // Grouped view
        <div className="space-y-10">
          {categories.map((category) => (
            <motion.section
              key={category}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className={`flex items-center gap-3 mb-4 px-4 py-2 rounded-lg border ${categoryColors[category]}`}>
                {categoryIcons[category]}
                <h2 className="text-lg font-semibold">
                  {t(`categories.${category}`)}
                </h2>
                <span className="text-xs opacity-60">
                  ({groupedFaqs[category].length})
                </span>
              </div>
              <FAQAccordion faqs={groupedFaqs[category]} defaultOpenIndex={null} />
            </motion.section>
          ))}
        </div>
      ) : (
        // Filtered view
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <FAQAccordion faqs={filteredFaqs} defaultOpenIndex={0} />
        </motion.div>
      )}
    </>
  );
}

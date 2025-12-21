'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import type { FAQLocalized } from '@/types/faq';

interface FAQAccordionProps {
  faqs: FAQLocalized[];
  defaultOpenIndex?: number | null;
  allowMultiple?: boolean;
}

export default function FAQAccordion({
  faqs,
  defaultOpenIndex = 0,
  allowMultiple = false,
}: FAQAccordionProps) {
  const [openIndexes, setOpenIndexes] = useState<number[]>(
    defaultOpenIndex !== null ? [defaultOpenIndex] : []
  );

  const toggleFAQ = (index: number) => {
    if (allowMultiple) {
      setOpenIndexes((prev) =>
        prev.includes(index)
          ? prev.filter((i) => i !== index)
          : [...prev, index]
      );
    } else {
      setOpenIndexes((prev) =>
        prev.includes(index) ? [] : [index]
      );
    }
  };

  const isOpen = (index: number) => openIndexes.includes(index);

  return (
    <div className="space-y-3">
      {faqs.map((faq, index) => (
        <div
          key={faq.id}
          className="border border-zinc-700/50 rounded-xl overflow-hidden bg-zinc-800/30"
        >
          <button
            onClick={() => toggleFAQ(index)}
            aria-expanded={isOpen(index)}
            aria-controls={`faq-answer-${faq.id}`}
            className="w-full flex items-center justify-between p-4 text-left hover:bg-zinc-800/50 transition-colors"
          >
            <span className="font-medium text-zinc-200 pr-4">{faq.question}</span>
            <motion.div
              animate={{ rotate: isOpen(index) ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="w-5 h-5 text-zinc-400 flex-shrink-0" />
            </motion.div>
          </button>

          <AnimatePresence initial={false}>
            {isOpen(index) && (
              <motion.div
                id={`faq-answer-${faq.id}`}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <p className="px-4 pb-4 text-zinc-400 text-sm leading-relaxed">
                  {faq.answer}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Link2, Search, Zap, BarChart3, Download } from 'lucide-react';

const steps = [
  { key: 'step1', icon: Link2 },
  { key: 'step2', icon: Search },
  { key: 'step3', icon: Zap },
  { key: 'step4', icon: BarChart3 },
  { key: 'step5', icon: Download },
];

export default function HowItWorks() {
  const t = useTranslations('howItWorks');

  return (
    <section className="py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12"
      >
        <h2 className="text-2xl md:text-3xl font-bold text-zinc-100 mb-3">
          {t('title')}
        </h2>
        <p className="text-zinc-400">
          {t('subtitle')}
        </p>
      </motion.div>

      <div className="relative">
        {/* Connection line */}
        <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-zinc-700 to-transparent -translate-y-1/2 z-0" />

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 relative z-10">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.key}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2, duration: 0.5 }}
                className="relative flex flex-col items-center text-center"
              >
                {/* Step number */}
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center text-xs font-bold text-white z-20">
                  {index + 1}
                </div>

                {/* Icon container */}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="w-20 h-20 mb-4 rounded-2xl bg-zinc-800 border border-zinc-700/50 flex items-center justify-center"
                >
                  <Icon className="w-8 h-8 text-cyan-400" />
                </motion.div>

                <h3 className="text-lg font-semibold text-zinc-100 mb-2">
                  {t(`${step.key}.title`)}
                </h3>
                <p className="text-sm text-zinc-400 max-w-xs">
                  {t(`${step.key}.description`)}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

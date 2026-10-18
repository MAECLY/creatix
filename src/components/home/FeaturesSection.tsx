'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { BarChart3, LineChart, History, Globe, Download, Wrench, GitCompare, Code2 } from 'lucide-react';

const features = [
  { key: 'stats', icon: BarChart3 },
  { key: 'charts', icon: LineChart },
  { key: 'export', icon: Download },
  { key: 'tools', icon: Wrench },
  { key: 'compare', icon: GitCompare },
  { key: 'openSource', icon: Code2 },
  { key: 'history', icon: History },
  { key: 'multilang', icon: Globe },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

export default function FeaturesSection() {
  const t = useTranslations('features');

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
        <p className="text-zinc-400 max-w-2xl mx-auto">
          {t('subtitle')}
        </p>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <motion.div
              key={feature.key}
              variants={itemVariants}
              whileHover={{ scale: 1.02, borderColor: 'rgba(34, 211, 238, 0.3)' }}
              className="group p-6 bg-zinc-800/50 rounded-2xl border border-zinc-700/50 transition-all cursor-default"
            >
              <div className="w-12 h-12 mb-4 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center group-hover:from-cyan-500/30 group-hover:to-blue-500/30 transition-all">
                <Icon className="w-6 h-6 text-cyan-400" />
              </div>
              <h3 className="text-lg font-semibold text-zinc-100 mb-2">
                {t(`${feature.key}.title`)}
              </h3>
              <p className="text-sm text-zinc-400">
                {t(`${feature.key}.description`)}
              </p>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}

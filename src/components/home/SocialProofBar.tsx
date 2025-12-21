'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { BarChart3, Globe, Wrench, Users } from 'lucide-react';

const stats = [
  { key: 'analyses', icon: BarChart3, value: '500+', color: 'text-cyan-400' },
  { key: 'countries', icon: Globe, value: '50+', color: 'text-purple-400' },
  { key: 'tools', icon: Wrench, value: '10', color: 'text-amber-400' },
  { key: 'creators', icon: Users, value: '100+', color: 'text-green-400' },
];

export default function SocialProofBar() {
  const t = useTranslations('socialProof');

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="py-8 border-y border-zinc-800/50"
    >
      <div className="text-center mb-6">
        <p className="text-sm text-zinc-400 uppercase tracking-wider font-medium">
          {t('title')}
        </p>
      </div>

      <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.key}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="flex items-center gap-3"
            >
              <div className={`p-2 rounded-lg bg-zinc-800/50 ${stat.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xl font-bold text-zinc-100">{stat.value}</p>
                <p className="text-xs text-zinc-500">{t(stat.key)}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}

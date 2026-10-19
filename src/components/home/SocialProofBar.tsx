'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Code2, Gift, Ban, UserX } from 'lucide-react';

// Honest facts about the project, not usage numbers: Creatix publishes no
// invented analysis, country or creator counts.
const facts = [
  { key: 'free', icon: Gift, color: 'text-cyan-400' },
  { key: 'openSource', icon: Code2, color: 'text-purple-400' },
  { key: 'noAds', icon: Ban, color: 'text-amber-400' },
  { key: 'noAccount', icon: UserX, color: 'text-green-400' },
] as const;

export default function SocialProofBar() {
  const t = useTranslations('socialProof');

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="py-8 border-y border-zinc-800/50"
      data-testid="project-facts"
    >
      <div className="text-center mb-6">
        <p className="text-sm text-zinc-400 uppercase tracking-wider font-medium">
          {t('title')}
        </p>
      </div>

      <ul className="flex flex-wrap justify-center items-center gap-6 md:gap-12">
        {facts.map((fact, index) => {
          const Icon = fact.icon;
          return (
            <motion.li
              key={fact.key}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="flex items-center gap-3"
            >
              <div className={`p-2 rounded-lg bg-zinc-800/50 ${fact.color}`} aria-hidden="true">
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-zinc-100">{t(fact.key)}</p>
            </motion.li>
          );
        })}
      </ul>
    </motion.section>
  );
}

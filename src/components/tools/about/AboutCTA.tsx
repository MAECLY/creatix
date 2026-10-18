'use client';

import { motion } from 'framer-motion';
import { Link } from '@/i18n/routing';
import { ArrowRight, Gift } from 'lucide-react';
import type { AboutAccent } from './types';

interface AboutCTAProps {
  title: string;
  subtitle: string;
  ctaText: string;
  href: string;
  accent: AboutAccent;
}

const accentStyles: Record<AboutAccent, { icon: string; iconBg: string; button: string }> = {
  emerald: {
    icon: 'text-emerald-400',
    iconBg: 'bg-emerald-500/20',
    button: 'from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700',
  },
  cyan: {
    icon: 'text-cyan-400',
    iconBg: 'bg-cyan-500/20',
    button: 'from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700',
  },
  purple: {
    icon: 'text-purple-400',
    iconBg: 'bg-purple-500/20',
    button: 'from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700',
  },
  amber: {
    icon: 'text-amber-400',
    iconBg: 'bg-amber-500/20',
    button: 'from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700',
  },
};

export default function AboutCTA({ title, subtitle, ctaText, href, accent }: AboutCTAProps) {
  const styles = accentStyles[accent];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-gradient-to-r from-zinc-900 to-zinc-800 rounded-2xl border border-zinc-700 p-8 text-center"
    >
      <div className="mb-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 0.4 }}
          className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${styles.iconBg} mb-4`}
        >
          <Gift className={`w-8 h-8 ${styles.icon}`} />
        </motion.div>
        <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
        <p className="text-zinc-400">{subtitle}</p>
      </div>

      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-block">
        <Link
          href={href}
          className={`inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r ${styles.button} text-white rounded-xl font-medium transition-all`}
        >
          {ctaText}
          <ArrowRight className="w-4 h-4" />
        </Link>
      </motion.div>
    </motion.div>
  );
}

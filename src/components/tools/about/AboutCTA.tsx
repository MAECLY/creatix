'use client';

import { motion } from 'framer-motion';
import { Link } from '@/i18n/routing';
import { Lock } from 'lucide-react';

type BadgeType = 'FREE' | 'SUPPORTER' | 'PRO' | 'VIP';

interface AboutCTAProps {
  title: string;
  subtitle: string;
  signInText: string;
  viewPlansText: string;
  requiredTier: BadgeType;
  toolKey: string;
}

const tierColors: Record<BadgeType, { icon: string; buttonGradient: string; buttonHover: string }> = {
  FREE: {
    icon: 'text-emerald-400',
    buttonGradient: 'from-emerald-500 to-green-600',
    buttonHover: 'from-emerald-600 to-green-700',
  },
  SUPPORTER: {
    icon: 'text-cyan-400',
    buttonGradient: 'from-cyan-500 to-blue-600',
    buttonHover: 'from-cyan-600 to-blue-700',
  },
  PRO: {
    icon: 'text-purple-400',
    buttonGradient: 'from-purple-500 to-pink-600',
    buttonHover: 'from-purple-600 to-pink-700',
  },
  VIP: {
    icon: 'text-amber-400',
    buttonGradient: 'from-amber-500 to-orange-600',
    buttonHover: 'from-amber-600 to-orange-700',
  },
};

const tierIconBg: Record<BadgeType, string> = {
  FREE: 'bg-emerald-500/20',
  SUPPORTER: 'bg-cyan-500/20',
  PRO: 'bg-purple-500/20',
  VIP: 'bg-amber-500/20',
};

export default function AboutCTA({
  title,
  subtitle,
  signInText,
  viewPlansText,
  requiredTier,
  toolKey,
}: AboutCTAProps) {
  const colors = tierColors[requiredTier];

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
          className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${tierIconBg[requiredTier]} mb-4`}
        >
          <Lock className={`w-8 h-8 ${colors.icon}`} />
        </motion.div>
        <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
        <p className="text-zinc-400">{subtitle}</p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Link
          href="/auth/login"
          className="w-full sm:w-auto px-6 py-3 bg-zinc-700 hover:bg-zinc-600 text-white rounded-xl font-medium transition-colors"
        >
          {signInText}
        </Link>
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Link
            href={`/support?highlight=${requiredTier.toLowerCase()}&tool=${toolKey}`}
            className={`inline-block w-full sm:w-auto px-6 py-3 bg-gradient-to-r ${colors.buttonGradient} hover:${colors.buttonHover} text-white rounded-xl font-medium transition-all`}
          >
            {viewPlansText}
          </Link>
        </motion.div>
      </div>
    </motion.div>
  );
}

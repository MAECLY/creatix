'use client';

import { motion } from 'framer-motion';
import { TypeAnimation } from 'react-type-animation';

import type { AboutAccent } from './types';

interface AboutHeroProps {
  title: string;
  subtitle: string;
  typeAnimationPhrases: string[];
  accent: AboutAccent;
  badgeLabel: string;
  icon: React.ReactNode;
}

const badgeStyles: Record<AboutAccent, string> = {
  emerald: 'from-emerald-600/20 to-green-600/20 border-emerald-500/30 text-emerald-400',
  cyan: 'from-cyan-600/20 to-blue-600/20 border-cyan-500/30 text-cyan-400',
  purple: 'from-purple-600/20 to-pink-600/20 border-purple-500/30 text-purple-400',
  amber: 'from-amber-600/20 to-orange-600/20 border-amber-500/30 text-amber-400',
};

const accentGradients: Record<AboutAccent, string> = {
  emerald: 'from-emerald-400 to-green-500',
  cyan: 'from-cyan-400 to-blue-500',
  purple: 'from-purple-400 to-pink-500',
  amber: 'from-amber-400 to-orange-500',
};

const iconBgColors: Record<AboutAccent, string> = {
  emerald: 'from-emerald-500/20 to-green-500/20',
  cyan: 'from-cyan-500/20 to-blue-500/20',
  purple: 'from-purple-500/20 to-pink-500/20',
  amber: 'from-amber-500/20 to-orange-500/20',
};

const iconTextColors: Record<AboutAccent, string> = {
  emerald: 'text-emerald-400',
  cyan: 'text-cyan-400',
  purple: 'text-purple-400',
  amber: 'text-amber-400',
};

export default function AboutHero({
  title,
  subtitle,
  typeAnimationPhrases,
  accent,
  badgeLabel,
  icon,
}: AboutHeroProps) {
  // Build sequence for TypeAnimation
  const sequence = typeAnimationPhrases.flatMap((phrase) => [phrase, 2000]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="text-center mb-12"
    >
      {/* Animated Icon */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        whileHover={{ scale: 1.1 }}
        className={`inline-flex items-center justify-center w-20 h-20 mb-6 rounded-2xl bg-gradient-to-br ${iconBgColors[accent]} ${iconTextColors[accent]}`}
      >
        <div className="scale-125">{icon}</div>
      </motion.div>

      {/* Title with Badge */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-4"
      >
        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold">
          <span className={`bg-gradient-to-r ${accentGradients[accent]} bg-clip-text text-transparent`}>
            {title}
          </span>
        </h1>
        <span
          className={`px-4 py-1.5 bg-gradient-to-r border rounded-full text-sm font-bold ${badgeStyles[accent]}`}
        >
          {badgeLabel}
        </span>
      </motion.div>

      {/* Static Subtitle */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="text-lg md:text-xl text-zinc-400 mb-4"
      >
        {subtitle}
      </motion.p>

      {/* TypeAnimation Phrases */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
        className="h-8"
      >
        <TypeAnimation
          sequence={sequence}
          wrapper="span"
          speed={50}
          repeat={Infinity}
          className="text-lg md:text-xl text-zinc-500"
        />
      </motion.div>
    </motion.div>
  );
}

'use client';

import { motion } from 'framer-motion';
import {
  Upload,
  Eye,
  Palette,
  Crop,
  Sparkles,
  Globe,
  Tag,
  Search,
  BarChart3,
  FileText,
  DollarSign,
  Users,
  TrendingUp,
  Download,
  Hash,
  GitCompare,
  type LucideIcon,
} from 'lucide-react';

type BadgeType = 'FREE' | 'SUPPORTER' | 'PRO' | 'VIP';

interface Step {
  title: string;
  description: string;
}

interface AboutStepperProps {
  title: string;
  steps: Step[];
  requiredTier: BadgeType;
  toolKey: string;
}

const tierColors: Record<BadgeType, { gradient: string; text: string; bg: string }> = {
  FREE: {
    gradient: 'from-emerald-500 to-green-600',
    text: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
  },
  SUPPORTER: {
    gradient: 'from-cyan-500 to-blue-600',
    text: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
  },
  PRO: {
    gradient: 'from-purple-500 to-pink-600',
    text: 'text-purple-400',
    bg: 'bg-purple-500/10',
  },
  VIP: {
    gradient: 'from-amber-500 to-orange-600',
    text: 'text-amber-400',
    bg: 'bg-amber-500/10',
  },
};

// Icon mapping for each tool's steps
const toolStepIcons: Record<string, LucideIcon[]> = {
  thumbnailPreviewer: [Upload, Eye, Palette, Crop, Sparkles],
  trendingThumbnails: [Globe, Search, Eye, Sparkles],
  titleGenerator: [Search, BarChart3, FileText, Sparkles],
  tagsExtractor: [Search, Tag, BarChart3, Download],
  revenueCalculator: [Eye, Globe, Hash, DollarSign, TrendingUp],
  channelCompare: [Users, Search, GitCompare, TrendingUp],
};

export default function AboutStepper({ title, steps, requiredTier, toolKey }: AboutStepperProps) {
  const colors = tierColors[requiredTier];
  const icons = toolStepIcons[toolKey] || [];

  return (
    <section className="py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center mb-10"
      >
        <h2 className="text-2xl md:text-3xl font-bold text-zinc-100">{title}</h2>
      </motion.div>

      <div className="relative">
        {/* Connection line - desktop only */}
        <div
          className={`hidden lg:block absolute top-12 left-0 right-0 h-0.5 bg-gradient-to-r ${colors.gradient} opacity-30 z-0`}
        />

        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${Math.min(steps.length, 5)} gap-6 relative z-10`}
        >
          {steps.map((step, index) => {
            const Icon = icons[index] || Sparkles;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, duration: 0.5 }}
                className="relative flex flex-col items-center text-center"
              >
                {/* Step number badge */}
                <div
                  className={`absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-gradient-to-r ${colors.gradient} flex items-center justify-center text-xs font-bold text-white z-20`}
                >
                  {index + 1}
                </div>

                {/* Icon container */}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className={`w-20 h-20 mb-4 rounded-2xl bg-zinc-800 border border-zinc-700/50 flex items-center justify-center`}
                >
                  <Icon className={`w-8 h-8 ${colors.text}`} />
                </motion.div>

                <h3 className="text-lg font-semibold text-zinc-100 mb-2">{step.title}</h3>
                <p className="text-sm text-zinc-400 max-w-xs">{step.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

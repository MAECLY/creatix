'use client';

import { motion } from 'framer-motion';
import {
  GitCompare,
  Eye,
  Palette,
  Download,
  BarChart3,
  Sparkles,
  TrendingUp,
  Search,
  Tag,
  Globe,
  DollarSign,
  Users,
  FileText,
  Copy,
  Zap,
  type LucideIcon,
} from 'lucide-react';

type BadgeType = 'FREE' | 'SUPPORTER' | 'PRO' | 'VIP';

interface Feature {
  icon: string;
  title: string;
  description: string;
}

interface AboutFeaturesProps {
  title: string;
  features: Feature[];
  requiredTier: BadgeType;
}

const tierColors: Record<BadgeType, { gradient: string; hoverBorder: string }> = {
  FREE: {
    gradient: 'from-emerald-500/20 to-green-500/20',
    hoverBorder: 'rgba(16, 185, 129, 0.3)',
  },
  SUPPORTER: {
    gradient: 'from-cyan-500/20 to-blue-500/20',
    hoverBorder: 'rgba(34, 211, 238, 0.3)',
  },
  PRO: {
    gradient: 'from-purple-500/20 to-pink-500/20',
    hoverBorder: 'rgba(168, 85, 247, 0.3)',
  },
  VIP: {
    gradient: 'from-amber-500/20 to-orange-500/20',
    hoverBorder: 'rgba(245, 158, 11, 0.3)',
  },
};

const tierIconColors: Record<BadgeType, string> = {
  FREE: 'text-emerald-400',
  SUPPORTER: 'text-cyan-400',
  PRO: 'text-purple-400',
  VIP: 'text-amber-400',
};

// Icon mapping by name
const iconMap: Record<string, LucideIcon> = {
  compare: GitCompare,
  eye: Eye,
  palette: Palette,
  download: Download,
  chart: BarChart3,
  sparkles: Sparkles,
  trending: TrendingUp,
  search: Search,
  tag: Tag,
  globe: Globe,
  dollar: DollarSign,
  users: Users,
  file: FileText,
  copy: Copy,
  zap: Zap,
};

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

export default function AboutFeatures({ title, features, requiredTier }: AboutFeaturesProps) {
  const colors = tierColors[requiredTier];
  const iconColor = tierIconColors[requiredTier];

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

      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {features.map((feature, index) => {
          const Icon = iconMap[feature.icon] || Sparkles;
          return (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{
                scale: 1.02,
                borderColor: colors.hoverBorder,
              }}
              className="group p-6 bg-zinc-800/50 rounded-2xl border border-zinc-700/50 transition-all cursor-default"
            >
              <div
                className={`w-12 h-12 mb-4 rounded-xl bg-gradient-to-br ${colors.gradient} flex items-center justify-center group-hover:from-opacity-30 group-hover:to-opacity-30 transition-all`}
              >
                <Icon className={`w-6 h-6 ${iconColor}`} />
              </div>
              <h3 className="text-lg font-semibold text-zinc-100 mb-2">{feature.title}</h3>
              <p className="text-sm text-zinc-400">{feature.description}</p>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}

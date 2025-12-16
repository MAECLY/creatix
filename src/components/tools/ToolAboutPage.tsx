'use client';

import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { HelpCircle } from 'lucide-react';
import { AboutHero, AboutStepper, AboutFeatures, AboutDemo, AboutCTA } from './about';

type BadgeType = 'SUPPORTER' | 'PRO' | 'VIP';

interface ToolAboutPageProps {
  toolKey: string;
  requiredTier: BadgeType;
  icon: React.ReactNode;
}

const tierColors: Record<BadgeType, string> = {
  SUPPORTER: 'cyan',
  PRO: 'purple',
  VIP: 'amber',
};

export default function ToolAboutPage({ toolKey, requiredTier, icon }: ToolAboutPageProps) {
  const t = useTranslations('toolsAbout');

  const color = tierColors[requiredTier];

  // Parse typeAnimationPhrases from string separated by |
  const typeAnimationPhrases = t(`${toolKey}.typeAnimationPhrases`).split('|');

  // Build steps array from translations - use t.has() to check if step exists
  const stepsKeys = ['step1', 'step2', 'step3', 'step4', 'step5'];
  const steps = stepsKeys
    .filter((key) => t.has(`${toolKey}.steps.${key}.title`))
    .map((key) => ({
      title: t(`${toolKey}.steps.${key}.title`),
      description: t(`${toolKey}.steps.${key}.description`),
    }));

  // Build features array from translations
  const featuresKeys = ['feature1', 'feature2', 'feature3', 'feature4', 'feature5', 'feature6'];
  const features = featuresKeys.map((key) => ({
    icon: t(`${toolKey}.features.${key}.icon`),
    title: t(`${toolKey}.features.${key}.title`),
    description: t(`${toolKey}.features.${key}.description`),
  }));

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Back Link */}
        <Link
          href="/tools"
          className="inline-flex items-center gap-2 text-zinc-400 hover:text-cyan-400 transition-colors mb-8"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {t('backToTools')}
        </Link>

        {/* Hero Section */}
        <AboutHero
          title={t(`${toolKey}.title`)}
          subtitle={t(`${toolKey}.subtitle`)}
          typeAnimationPhrases={typeAnimationPhrases}
          requiredTier={requiredTier}
          icon={icon}
        />

        {/* What Is Section - Card with description */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-10 h-10 rounded-xl bg-${color}-500/20 flex items-center justify-center`}>
                <HelpCircle className={`w-5 h-5 text-${color}-400`} />
              </div>
              <h2 className="text-2xl font-bold text-white">{t('whatIs')}</h2>
            </div>
            <p className="text-zinc-400 leading-relaxed text-lg">{t(`${toolKey}.whatIs`)}</p>
          </div>
        </motion.section>

        {/* Stepper Section - How it works */}
        <AboutStepper
          title={t('stepperTitle')}
          steps={steps}
          requiredTier={requiredTier}
          toolKey={toolKey}
        />

        {/* Features Grid */}
        <AboutFeatures title={t('featuresTitle')} features={features} requiredTier={requiredTier} />

        {/* Demo Section */}
        <AboutDemo
          toolKey={toolKey}
          requiredTier={requiredTier}
          demoTitle={t(`${toolKey}.demoTitle`)}
          demoDescription={t(`${toolKey}.demoDescription`)}
        />

        {/* CTA Section */}
        <AboutCTA
          title={t('accessTool')}
          subtitle={t('requiresTier', { tier: requiredTier })}
          signInText={t('signInToAccess')}
          viewPlansText={t('viewPlans', { tier: requiredTier })}
          requiredTier={requiredTier}
          toolKey={toolKey}
        />
      </div>
    </div>
  );
}

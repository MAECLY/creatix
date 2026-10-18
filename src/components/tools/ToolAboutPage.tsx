'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { HelpCircle } from 'lucide-react';
import { AboutHero, AboutStepper, AboutFeatures, AboutDemo, AboutCTA } from './about';

import type { AboutAccent } from './about/types';

interface ToolAboutPageProps {
  toolKey: string;
  accent: AboutAccent;
  icon: React.ReactNode;
}

/** `channelAnalyzer` -> `/tools/channel-analyzer`; the compare tool lives at `/compare`. */
function toolHref(toolKey: string): string {
  if (toolKey === 'channelCompare') return '/compare';
  return `/tools/${toolKey.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
}

export default function ToolAboutPage({ toolKey, accent, icon }: ToolAboutPageProps) {
  const t = useTranslations('toolsAbout');

  const color = accent;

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
        {/* Hero Section */}
        <AboutHero
          title={t(`${toolKey}.title`)}
          subtitle={t(`${toolKey}.subtitle`)}
          typeAnimationPhrases={typeAnimationPhrases}
          accent={accent}
          badgeLabel={t('freeBadge')}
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
          accent={accent}
          toolKey={toolKey}
        />

        {/* Features Grid */}
        <AboutFeatures title={t('featuresTitle')} features={features} accent={accent} />

        {/* Demo Section */}
        <AboutDemo
          toolKey={toolKey}
          accent={accent}
          demoTitle={t(`${toolKey}.demoTitle`)}
          demoDescription={t(`${toolKey}.demoDescription`)}
        />

        {/* CTA Section */}
        <AboutCTA
          title={t('accessTool')}
          subtitle={t('freeForEveryone')}
          ctaText={t('openTool')}
          href={toolHref(toolKey)}
          accent={accent}
        />
      </div>
    </div>
  );
}

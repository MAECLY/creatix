'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import Logo from './Logo';
import LanguageSwitcher from './LanguageSwitcher';

// Tools to show in footer (subset of main tools)
const footerTools = [
  { href: '/tools/channel-analyzer', key: 'channelAnalyzer' },
  { href: '/compare', key: 'channelCompare' },
  { href: '/tools/thumbnail-previewer', key: 'thumbnailPreviewer' },
  { href: '/tools/title-generator', key: 'titleGenerator' },
  { href: '/tools/tags-extractor', key: 'tagsExtractor' },
];

export default function Footer() {
  const t = useTranslations('footer');
  const tTools = useTranslations('tools');
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-zinc-800 bg-zinc-900">
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Brand Section */}
          <div className="lg:col-span-4">
            <Logo />
            <p className="mt-3 text-sm text-cyan-400 font-medium">
              {t('tagline')}
            </p>
            <p className="mt-2 text-sm text-zinc-500 max-w-xs">
              {t('description')}
            </p>
          </div>

          {/* Tools Column */}
          <nav className="lg:col-span-2" aria-label="Tools navigation">
            <h3 className="text-sm font-semibold text-zinc-100 uppercase tracking-wider mb-4">
              {t('sections.tools')}
            </h3>
            <ul className="space-y-2.5">
              {footerTools.map((tool) => (
                <li key={tool.key}>
                  <Link
                    href={tool.href}
                    className="text-sm text-zinc-400 hover:text-cyan-400 transition-colors"
                  >
                    {tTools(`${tool.key}.title`)}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/tools"
                  className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors inline-flex items-center gap-1"
                >
                  {t('viewAllTools')}
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </li>
            </ul>
          </nav>

          {/* Resources Column */}
          <nav className="lg:col-span-2" aria-label="Resources navigation">
            <h3 className="text-sm font-semibold text-zinc-100 uppercase tracking-wider mb-4">
              {t('sections.resources')}
            </h3>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href="/faq"
                  className="text-sm text-zinc-400 hover:text-cyan-400 transition-colors"
                >
                  {t('faq')}
                </Link>
              </li>
            </ul>
          </nav>

          {/* Company Column */}
          <nav className="lg:col-span-2" aria-label="Company navigation">
            <h3 className="text-sm font-semibold text-zinc-100 uppercase tracking-wider mb-4">
              {t('sections.company')}
            </h3>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href="/about"
                  className="text-sm text-zinc-400 hover:text-cyan-400 transition-colors"
                >
                  {t('about')}
                </Link>
              </li>
              <li>
                <Link
                  href="/support"
                  className="text-sm text-zinc-400 hover:text-cyan-400 transition-colors inline-flex items-center gap-1.5"
                >
                  <svg className="w-3.5 h-3.5 text-pink-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                  {t('support')}
                </Link>
              </li>
              <li>
                <Link
                  href="/partners"
                  className="text-sm text-zinc-400 hover:text-cyan-400 transition-colors"
                >
                  {t('partners')}
                </Link>
              </li>
              <li>
                <Link
                  href="/feedback"
                  className="text-sm text-zinc-400 hover:text-cyan-400 transition-colors"
                >
                  {t('feedback')}
                </Link>
              </li>
            </ul>
          </nav>

          {/* Legal Column */}
          <nav className="lg:col-span-2" aria-label="Legal navigation">
            <h3 className="text-sm font-semibold text-zinc-100 uppercase tracking-wider mb-4">
              {t('sections.legal')}
            </h3>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href="/privacy"
                  className="text-sm text-zinc-400 hover:text-cyan-400 transition-colors"
                >
                  {t('privacy')}
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-sm text-zinc-400 hover:text-cyan-400 transition-colors"
                >
                  {t('terms')}
                </Link>
              </li>
              <li>
                <Link
                  href="/cookies"
                  className="text-sm text-zinc-400 hover:text-cyan-400 transition-colors"
                >
                  {t('cookies')}
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy#ccpa"
                  className="text-sm text-zinc-400 hover:text-cyan-400 transition-colors"
                >
                  {t('doNotSell')}
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-zinc-800">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Copyright */}
            <div className="flex items-center gap-2 text-sm text-zinc-500">
              <span>{t('copyright', { year: currentYear })}</span>
              <span>•</span>
              <Link href="/privacy" className="hover:text-cyan-400 transition-colors">
                {t('privacy')}
              </Link>
              <span className="hidden md:inline">•</span>
              <span className="hidden md:inline">{t('madeWith')}</span>
            </div>

            {/* Social Links + Language */}
            <div className="flex items-center gap-4">
              {/* Social Links */}
              <div className="flex items-center gap-3">
                {/* Twitter/X */}
                <a
                  href="https://x.com/MigelAngel_ec"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 rounded-lg transition-colors"
                  aria-label={t('social.twitter')}
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>

                {/* Ko-fi */}
                <a
                  href="https://ko-fi.com/migelangelec"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 text-zinc-500 hover:text-pink-400 hover:bg-zinc-800 rounded-lg transition-colors"
                  aria-label={t('social.kofi')}
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.881 8.948c-.773-4.085-4.859-4.593-4.859-4.593H.723c-.604 0-.679.798-.679.798s-.082 7.324-.022 11.822c.164 2.424 2.586 2.672 2.586 2.672s8.267-.023 11.966-.049c2.438-.426 2.683-2.566 2.658-3.734 4.352.24 7.422-2.831 6.649-6.916zm-11.062 3.511c-1.246 1.453-4.011 3.976-4.011 3.976s-.121.119-.31.023c-.076-.057-.108-.09-.108-.09-.443-.441-3.368-3.049-4.034-3.954-.709-.965-1.041-2.7-.091-3.71.951-1.01 3.005-1.086 4.363.407 0 0 1.565-1.782 3.468-.963 1.904.82 1.832 3.011.723 4.311zm6.173.478c-.928.116-1.682.028-1.682.028V7.284h1.77s1.971.551 1.971 2.638c0 1.913-.985 2.667-2.059 3.015z" />
                  </svg>
                </a>
              </div>

              {/* Divider */}
              <div className="w-px h-6 bg-zinc-700" />

              {/* Language Switcher */}
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

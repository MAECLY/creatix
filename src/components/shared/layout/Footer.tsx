'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { SOURCE_REPO_URL } from '@/config/site';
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
                  href="/open-source"
                  className="text-sm text-zinc-400 hover:text-cyan-400 transition-colors"
                >
                  {t('openSource')}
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
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-2 gap-y-1 text-sm text-zinc-500">
              <span>{t('copyright', { year: currentYear })}</span>
              <span aria-hidden="true">•</span>
              {/* AGPL-3.0 §13: offer network users the Corresponding Source. */}
              <a
                href={SOURCE_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                title={t('sourceCodeLabel')}
                data-testid="footer-source-link"
                className="inline-flex items-center gap-1.5 hover:text-cyan-400 transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                </svg>
                {t('sourceCode')}
              </a>
              <span className="hidden md:inline" aria-hidden="true">•</span>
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

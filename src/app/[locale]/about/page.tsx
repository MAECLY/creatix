import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowUpRight, Mail } from 'lucide-react';
import { baseUrl, generatePageMetadata } from '@/lib/seo';
import { Link } from '@/i18n/routing';
import Header from '@/components/shared/layout/Header';
import { CONTACT_EMAIL, OWNER_NAME, PUBLISHER_NAME } from '@/config/site';
import { MAKER_LINKS, PORTFOLIO_URL, SIBLING_PRODUCTS, STUDIO_URL } from '@/config/maker';
import styles from './about.module.css';

type Props = {
  params: Promise<{ locale: string }>;
};

// Dates from the git history of the project.
const milestones = [
  { key: 'start', date: '2025-12-02' },
  { key: 'relaunch', date: '2026-10-18' },
] as const;

const promises = ['free', 'privacy', 'license'] as const;
const external = { target: '_blank', rel: 'noopener noreferrer' } as const;

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'about' });

  return generatePageMetadata({
    title: t('metaTitle'),
    description: t('metaDescription'),
    locale,
    path: '/about',
  });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('about');
  const lang = locale === 'es' ? 'es' : 'en';
  const studioHref = `${STUDIO_URL}/${lang}`;
  const month = new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric', timeZone: 'UTC' });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    url: `${baseUrl}/${locale}/about`,
    inLanguage: locale,
    mainEntity: {
      '@type': 'WebApplication',
      name: 'Creatix YT',
      url: `${baseUrl}/${locale}`,
      author: {
        '@type': 'Person',
        name: OWNER_NAME,
        url: PORTFOLIO_URL,
        image: `${baseUrl}/brand/miguel.webp`,
        sameAs: MAKER_LINKS.filter((link) => link.key !== 'portfolio').map((link) => link.href),
      },
      publisher: { '@type': 'Organization', name: PUBLISHER_NAME, url: STUDIO_URL },
    },
  };

  const lineage = [
    { key: 'maker', name: 'Miguel Angel', icon: '/brand/miguel-symbol.svg', href: PORTFOLIO_URL },
    { key: 'studio', name: PUBLISHER_NAME, icon: '/brand/maecly-symbol-dark.svg', href: studioHref },
    { key: 'product', name: 'Creatix YT', icon: '/brand/products/creatix.webp', href: null },
  ] as const;

  const newTab = <span className="sr-only"> {t('newTab')}</span>;

  return (
    <div className="min-h-screen bg-zinc-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />

      <main className={styles.page}>
        {/* The person */}
        <section className={styles.maker}>
          <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-12 lg:pt-20">
            <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
              <div>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-balance text-white">
                  {t('title')}
                </h1>
                <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-zinc-300 text-pretty">{t('intro')}</p>
                <ul aria-label={t('linksLabel')} className="mt-8 flex flex-wrap gap-2">
                  {MAKER_LINKS.map((link, index) => (
                    <li key={link.key}>
                      <a
                        href={link.href}
                        {...external}
                        className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3.5 text-sm font-semibold transition-colors ${
                          index === 0
                            ? 'bg-white text-zinc-950 hover:bg-zinc-200'
                            : 'border border-white/25 text-white hover:border-white/60'
                        }`}
                      >
                        {link.label}
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                        {newTab}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className={`${styles.portrait} mx-auto w-full max-w-sm lg:max-w-none`}>
                <span className={`${styles.half} ${styles.dev}`} aria-hidden="true" />
                <span className={`${styles.half} ${styles.creator}`} aria-hidden="true" />
                <Image
                  src="/brand/miguel.webp"
                  alt={t('photoAlt')}
                  width={960}
                  height={960}
                  priority
                  sizes="(min-width: 1024px) 440px, (min-width: 420px) 384px, 92vw"
                  className="aspect-square h-auto w-full object-cover"
                />
                <span className={styles.diamond} aria-hidden="true" />
              </div>
            </div>

            <ul
              aria-label={t('lineage.label')}
              className="mt-16 grid gap-6 border-t border-white/15 pt-8 sm:grid-cols-3"
            >
              {lineage.map((item) => (
                <li key={item.key} className="flex items-center gap-4">
                  <Image src={item.icon} alt="" width={52} height={52} className="size-13 shrink-0 rounded-xl" />
                  <div>
                    {item.href ? (
                      <a href={item.href} {...external} className="text-lg font-semibold text-white underline-offset-4 hover:underline">
                        {item.name}
                        {newTab}
                      </a>
                    ) : (
                      <span className="text-lg font-semibold text-white">{item.name}</span>
                    )}
                    <p className="text-sm text-zinc-300">{t(`lineage.${item.key}`)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* The reason */}
        <section className="mx-auto grid max-w-6xl gap-8 px-4 py-20 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:py-28">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-balance text-white">{t('story.title')}</h2>
          <div className="max-w-[65ch] space-y-5 text-lg leading-relaxed text-zinc-300 text-pretty">
            <p>{t('story.story1')}</p>
            <p>{t('story.story2')}</p>
            <p>{t('story.story3')}</p>
          </div>
        </section>

        {/* The studio */}
        <section className={styles.studio}>
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-balance">{t('studio.title')}</h2>
                <Image
                  src="/brand/maecly-wordmark-dark.svg"
                  alt="MAECLY"
                  width={220}
                  height={64}
                  className="mt-8 h-16 w-auto"
                />
                <p className="mt-8 max-w-[55ch] text-lg leading-relaxed text-pretty">{t('studio.description')}</p>
                <p className="mt-4 max-w-[55ch] leading-relaxed text-pretty">{t('studio.nameStory')}</p>
                <a
                  href={studioHref}
                  {...external}
                  className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#F2C230] px-5 font-semibold text-[#0A1012] transition-colors hover:bg-[#FFD100]"
                >
                  {t('studio.visit')}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                  {newTab}
                </a>
              </div>

              <div>
                <h3 className="text-xl font-semibold">{t('studio.productsTitle')}</h3>
                <ul className="-mx-3 mt-4 grid gap-1 sm:grid-cols-2">
                  {SIBLING_PRODUCTS.map((product) => (
                    <li key={product.slug}>
                      <a href={product[lang]} {...external} className={`${styles.sibling} flex h-full items-center gap-4 p-3`}>
                        <Image
                          src={`/brand/products/${product.slug}.webp`}
                          alt=""
                          width={48}
                          height={48}
                          className="size-12 shrink-0 rounded-xl"
                        />
                        <span>
                          <span className="block font-semibold">{product.name}</span>
                          <span className="block text-sm leading-snug text-[#D5DEDC]">
                            {t(`studio.products.${product.slug}`)}
                          </span>
                        </span>
                        {newTab}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* The product */}
        <section className="mx-auto grid max-w-6xl gap-16 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:py-28">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-balance text-white">{t('promises.title')}</h2>
            <dl className="mt-8 space-y-6">
              {promises.map((key) => (
                <div key={key}>
                  <dt className="text-lg font-semibold text-white">{t(`promises.${key}.title`)}</dt>
                  <dd className="mt-1 text-zinc-300">{t(`promises.${key}.description`)}</dd>
                </div>
              ))}
            </dl>
            <Link
              href="/open-source"
              className="mt-6 inline-flex min-h-11 items-center font-semibold text-cyan-400 underline underline-offset-4 hover:text-cyan-300"
            >
              {t('promises.licenseLink')}
            </Link>
          </div>

          <div>
            <h2 className="text-3xl font-bold tracking-tight text-balance text-white">{t('timeline.title')}</h2>
            <ol className="mt-8 space-y-6">
              {milestones.map((milestone) => (
                <li key={milestone.key}>
                  <time dateTime={milestone.date.slice(0, 7)} className="text-lg font-semibold text-white first-letter:uppercase inline-block">
                    {month.format(new Date(milestone.date))}
                  </time>
                  <p className="mt-1 max-w-[55ch] text-zinc-300">{t(`timeline.${milestone.key}`)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Contact */}
        <section className="border-t border-zinc-800">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white">{t('contactTitle')}</h2>
              <p className="mt-2 text-zinc-300">{t('contactDesc')}</p>
            </div>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex min-h-12 items-center gap-2 self-start rounded-lg border border-zinc-600 px-5 font-semibold text-white transition-colors hover:border-zinc-300 md:self-auto"
            >
              <Mail className="size-5" aria-hidden="true" />
              {CONTACT_EMAIL}
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}

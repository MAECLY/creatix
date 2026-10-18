import { ANONYMOUS_DAILY_ANALYSIS_LIMIT, AUTHENTICATED_DAILY_ANALYSIS_LIMIT } from '@/config/limits';
import { FAQ_CATEGORIES, type FAQCategory, type FAQEntry, type FAQLocalized } from '@/types/faq';

const ANON = ANONYMOUS_DAILY_ANALYSIS_LIMIT;
const AUTH = AUTHENTICATED_DAILY_ANALYSIS_LIMIT;

/** FAQ content for the free, open-source relaunch. Order = display order. */
export const FAQS: readonly FAQEntry[] = [
  {
    id: 'what-is-creatix',
    category: 'general',
    showOnHomepage: true,
    question: {
      es: '¿Qué es Creatix YT?',
      en: 'What is Creatix YT?',
    },
    answer: {
      es: 'Creatix YT es un conjunto de herramientas gratuitas y de código abierto para creadores de YouTube: analizador de canales, comparador, extractor de tags, generador de títulos, análisis de descripciones y comentarios, previsualizador de miniaturas, tendencias, calculadora de ingresos y análisis de anuncios.',
      en: 'Creatix YT is a free, open-source toolkit for YouTube creators: channel analyzer, channel comparison, tags extractor, title generator, description and comments analysis, thumbnail previewer, trending thumbnails, revenue calculator and ads analysis.',
    },
  },
  {
    id: 'is-it-free',
    category: 'general',
    showOnHomepage: true,
    question: {
      es: '¿De verdad es gratis?',
      en: 'Is it really free?',
    },
    answer: {
      es: 'Sí. Todas las herramientas y exportaciones son gratis para todo el mundo. No hay planes de pago, niveles premium ni anuncios. Los únicos límites diarios existen para proteger la cuota compartida de la API de YouTube.',
      en: 'Yes. Every tool and export is free for everyone. There are no paid plans, premium tiers or ads. The only daily limits exist to protect the shared YouTube API quota.',
    },
  },
  {
    id: 'need-account',
    category: 'general',
    showOnHomepage: true,
    question: {
      es: '¿Necesito una cuenta?',
      en: 'Do I need an account?',
    },
    answer: {
      es: `No. Puedes usar todas las herramientas sin registrarte. Con una cuenta (opcional) guardas tu historial y favoritos y puedes hacer más análisis de canal al día (${AUTH} en lugar de ${ANON}).`,
      en: `No. You can use every tool without signing up. An optional account keeps your history and bookmarks in sync and raises your daily channel analyses (${AUTH} instead of ${ANON}).`,
    },
  },
  {
    id: 'how-analyzer-works',
    category: 'channel-analyzer',
    showOnHomepage: true,
    question: {
      es: '¿Cómo funciona el analizador de canales?',
      en: 'How does the channel analyzer work?',
    },
    answer: {
      es: 'Pega la URL de un canal. Creatix consulta los datos públicos del canal y de sus vídeos con la API oficial de YouTube (Data API v3), te muestra el progreso en tiempo real y genera estadísticas mensuales, anuales, vídeos destacados e insights.',
      en: 'Paste a channel URL. Creatix reads the public channel and video data through the official YouTube Data API v3, streams the progress in real time and builds monthly and yearly stats, top videos and insights.',
    },
  },
  {
    id: 'daily-limit',
    category: 'channel-analyzer',
    showOnHomepage: false,
    question: {
      es: '¿Por qué hay un límite diario de análisis?',
      en: 'Why is there a daily analysis limit?',
    },
    answer: {
      es: `La API de YouTube tiene una cuota diaria compartida por todos los usuarios. Para que alcance para todos, se permiten ${ANON} análisis de canal al día sin cuenta y ${AUTH} con cuenta. El contador se reinicia a las 00:00 UTC.`,
      en: `The YouTube API has a daily quota shared by every user. To keep it fair, you get ${ANON} channel analyses per day without an account and ${AUTH} when signed in. The counter resets at 00:00 UTC.`,
    },
  },
  {
    id: 'url-formats',
    category: 'channel-analyzer',
    showOnHomepage: false,
    question: {
      es: '¿Qué formatos de URL acepta?',
      en: 'Which URL formats are supported?',
    },
    answer: {
      es: 'youtube.com/channel/ID, youtube.com/@handle, youtube.com/user/nombre y youtube.com/c/nombre.',
      en: 'youtube.com/channel/ID, youtube.com/@handle, youtube.com/user/name and youtube.com/c/name.',
    },
  },
  {
    id: 'exports',
    category: 'tools',
    showOnHomepage: true,
    question: {
      es: '¿Puedo exportar los resultados?',
      en: 'Can I export the results?',
    },
    answer: {
      es: 'Sí. Todas las herramientas permiten exportar a PDF, Excel (XLSX), CSV y TXT, para todos los usuarios.',
      en: 'Yes. Every tool can export to PDF, Excel (XLSX), CSV and TXT, for every user.',
    },
  },
  {
    id: 'revenue-estimates',
    category: 'tools',
    showOnHomepage: false,
    question: {
      es: '¿Los ingresos que muestra son reales?',
      en: 'Are the revenue figures real?',
    },
    answer: {
      es: 'No. La calculadora de ingresos y las métricas de monetización son estimaciones basadas en promedios de la industria (CPM/RPM por país y nicho). No son datos de YouTube.',
      en: 'No. The revenue calculator and monetization metrics are estimates based on industry averages (CPM/RPM by country and niche). They are not YouTube data.',
    },
  },
  {
    id: 'open-source-license',
    category: 'open-source',
    showOnHomepage: false,
    question: {
      es: '¿Creatix es de código abierto?',
      en: 'Is Creatix open source?',
    },
    answer: {
      es: 'Sí. El código se publica bajo la licencia AGPL-3.0: puedes estudiarlo, modificarlo y desplegar tu propia instancia. Si la distribuyes u ofreces una versión modificada a otras personas a través de la red, debes compartir su código con la misma licencia. El nombre y el logo de Creatix no están incluidos: un fork debe usar los suyos.',
      en: 'Yes. The code is released under the AGPL-3.0 license: you can study it, modify it and run your own instance. If you distribute it or offer a modified version to other people over a network, you must share its source under the same license. The Creatix name and logo are not included: a fork must use its own.',
    },
  },
  {
    id: 'how-to-help',
    category: 'open-source',
    showOnHomepage: false,
    question: {
      es: '¿Cómo puedo ayudar al proyecto?',
      en: 'How can I help the project?',
    },
    answer: {
      es: 'Compártelo con otros creadores, reporta errores, propón ideas desde el formulario de feedback o contribuye con código en el repositorio.',
      en: 'Share it with other creators, report bugs, suggest ideas through the feedback form or contribute code to the repository.',
    },
  },
  {
    id: 'data-stored',
    category: 'privacy',
    showOnHomepage: false,
    question: {
      es: '¿Qué datos guardáis?',
      en: 'What data do you store?',
    },
    answer: {
      es: 'Solo usamos datos públicos de YouTube y no guardamos estadísticas de canales ajenos más de 30 días. Si creas una cuenta guardamos tu email y tu historial, que puedes borrar cuando quieras. Para los límites diarios usamos tu IP de forma temporal.',
      en: 'We only use public YouTube data and never keep statistics of other channels for more than 30 days. If you create an account we store your email and your history, which you can delete at any time. Your IP is used temporarily for the daily limits.',
    },
  },
  {
    id: 'youtube-access',
    category: 'privacy',
    showOnHomepage: false,
    question: {
      es: '¿Accedéis a mi cuenta de YouTube?',
      en: 'Do you access my YouTube account?',
    },
    answer: {
      es: 'No. Creatix no pide permisos sobre tu cuenta de YouTube; solo lee información pública de los canales y vídeos.',
      en: 'No. Creatix never asks for permissions on your YouTube account; it only reads public channel and video information.',
    },
  },
  {
    id: 'channel-fails',
    category: 'technical',
    showOnHomepage: false,
    question: {
      es: '¿Por qué no carga un canal?',
      en: 'Why does a channel fail to load?',
    },
    answer: {
      es: 'Puede que la URL no sea correcta, que el canal sea privado o haya sido eliminado, o que se haya agotado la cuota diaria de la API de YouTube. Revisa la URL o inténtalo más tarde.',
      en: 'The URL may be wrong, the channel may be private or terminated, or the daily YouTube API quota may be exhausted. Check the URL or try again later.',
    },
  },
  {
    id: 'browsers',
    category: 'technical',
    showOnHomepage: false,
    question: {
      es: '¿Qué navegadores son compatibles?',
      en: 'Which browsers are supported?',
    },
    answer: {
      es: 'Cualquier navegador moderno (Chrome, Edge, Firefox, Safari), en escritorio o móvil. También puedes instalar Creatix como app (PWA).',
      en: 'Any modern browser (Chrome, Edge, Firefox, Safari), on desktop or mobile. You can also install Creatix as an app (PWA).',
    },
  },
];

export interface GetFaqsOptions {
  homepageOnly?: boolean;
  category?: FAQCategory;
}

/** FAQs resolved to one locale (anything but `es` falls back to English). */
export function getFaqs(locale: string, options: GetFaqsOptions = {}): FAQLocalized[] {
  const lang = locale === 'es' ? 'es' : 'en';
  return FAQS.filter((faq) => (!options.homepageOnly || faq.showOnHomepage) && (!options.category || faq.category === options.category)).map(
    (faq) => ({
      id: faq.id,
      category: faq.category,
      question: faq.question[lang],
      answer: faq.answer[lang],
      display_order: FAQS.indexOf(faq) + 1,
      show_on_homepage: faq.showOnHomepage,
    }),
  );
}

/** Categories that have at least one FAQ, in canonical order. */
export function getFaqCategories(): FAQCategory[] {
  return FAQ_CATEGORIES.filter((category) => FAQS.some((faq) => faq.category === category));
}

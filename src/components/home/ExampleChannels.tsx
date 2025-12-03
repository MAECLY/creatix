'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';

interface ExampleChannelsProps {
  onSelectChannel: (url: string) => void;
}

// Custom icon components for each channel
const MrBeastIcon = () => (
  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-400 via-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-green-500/30">
    <svg viewBox="0 0 24 24" className="w-7 h-7 text-white" fill="currentColor">
      {/* Beast/Monster eye icon */}
      <circle cx="12" cy="12" r="10" fill="currentColor" fillOpacity="0.2" />
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" fillOpacity="0.3"/>
      <circle cx="9" cy="10" r="2.5" fill="white" />
      <circle cx="15" cy="10" r="2.5" fill="white" />
      <circle cx="9" cy="10" r="1" fill="#0d9488" />
      <circle cx="15" cy="10" r="1" fill="#0d9488" />
      <path d="M12 17c2.5 0 4-1.5 4-2.5 0 0-1.5 1-4 1s-4-1-4-1c0 1 1.5 2.5 4 2.5z" fill="white" />
    </svg>
  </div>
);

const PewDiePieIcon = () => (
  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-500 via-red-600 to-rose-700 flex items-center justify-center shadow-lg shadow-red-500/30">
    <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none">
      {/* Wavy pattern - PewDiePie style */}
      <rect x="3" y="6" width="18" height="3" rx="1.5" fill="white" />
      <rect x="3" y="11" width="18" height="2" rx="1" fill="black" />
      <rect x="3" y="15" width="18" height="3" rx="1.5" fill="white" />
    </svg>
  </div>
);

const IbaiIcon = () => (
  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-purple-500/30">
    <svg viewBox="0 0 24 24" className="w-7 h-7 text-white" fill="currentColor">
      {/* Lightning bolt - gaming/streaming */}
      <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" fill="white" />
    </svg>
  </div>
);

const MKBHDIcon = () => (
  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-zinc-700 via-zinc-800 to-black flex items-center justify-center shadow-lg shadow-zinc-500/30 border border-red-500/50">
    <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none">
      {/* Tech/Play minimalist icon */}
      <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="1.5" fill="none" />
      <path d="M10 8l6 4-6 4V8z" fill="#ef4444" />
    </svg>
  </div>
);

const exampleChannels = [
  {
    name: 'MrBeast',
    handle: '@MrBeast',
    url: 'https://youtube.com/@MrBeast',
    subscribers: '340M',
    icon: MrBeastIcon,
    glowColor: 'group-hover:shadow-green-500/40',
  },
  {
    name: 'PewDiePie',
    handle: '@PewDiePie',
    url: 'https://youtube.com/@PewDiePie',
    subscribers: '111M',
    icon: PewDiePieIcon,
    glowColor: 'group-hover:shadow-red-500/40',
  },
  {
    name: 'Ibai',
    handle: '@IbaiLlanos',
    url: 'https://youtube.com/@IbaiLlanos',
    subscribers: '12M',
    icon: IbaiIcon,
    glowColor: 'group-hover:shadow-purple-500/40',
  },
  {
    name: 'MKBHD',
    handle: '@mkbhd',
    url: 'https://youtube.com/@mkbhd',
    subscribers: '19M',
    icon: MKBHDIcon,
    glowColor: 'group-hover:shadow-red-500/40',
  },
];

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

export default function ExampleChannels({ onSelectChannel }: ExampleChannelsProps) {
  const t = useTranslations('examples');

  return (
    <section className="py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center mb-10"
      >
        <h2 className="text-2xl md:text-3xl font-bold text-zinc-100 mb-3">
          {t('title')}
        </h2>
        <p className="text-zinc-400">
          {t('subtitle')}
        </p>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="flex flex-wrap justify-center gap-4"
      >
        {exampleChannels.map((channel) => {
          const IconComponent = channel.icon;
          return (
            <motion.button
              key={channel.handle}
              variants={itemVariants}
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectChannel(channel.url)}
              className={`group flex items-center gap-4 px-5 py-4 bg-zinc-800/50 backdrop-blur-sm rounded-2xl border border-zinc-700/50 transition-all duration-300 hover:bg-zinc-800/80 hover:border-zinc-600/50 shadow-lg hover:shadow-xl ${channel.glowColor}`}
            >
              <motion.div
                whileHover={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 0.5 }}
              >
                <IconComponent />
              </motion.div>
              <div className="text-left">
                <p className="text-base font-semibold text-zinc-100 group-hover:text-white transition-colors">
                  {channel.name}
                </p>
                <p className="text-sm text-zinc-500 group-hover:text-zinc-400 transition-colors">
                  {channel.subscribers} subs
                </p>
              </div>
              {/* Arrow indicator */}
              <motion.div
                className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity"
                initial={{ x: -10 }}
                whileHover={{ x: 0 }}
              >
                <svg className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </motion.div>
            </motion.button>
          );
        })}
      </motion.div>
    </section>
  );
}

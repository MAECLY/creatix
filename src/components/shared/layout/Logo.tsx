'use client';

import { Link } from '@/i18n/routing';
import { motion } from 'framer-motion';

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 sm:gap-3 group">
      {/* Icon Container - Responsive sizes */}
      <div className="relative w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11">
        {/* Animated glow ring */}
        <motion.div
          className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500"
          animate={{
            opacity: [0.5, 0.8, 0.5],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ filter: 'blur(8px)' }}
        />

        {/* Orbiting particles - Hidden on small screens for performance */}
        <motion.div
          className="absolute w-2 h-2 bg-cyan-400 rounded-full hidden sm:block"
          animate={{
            x: [0, 20, 0, -20, 0],
            y: [-20, 0, 20, 0, -20],
            opacity: [1, 0.5, 1, 0.5, 1],
            scale: [1, 0.8, 1, 0.8, 1],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{ top: '50%', left: '50%', marginTop: -4, marginLeft: -4 }}
        />

        <motion.div
          className="absolute w-1.5 h-1.5 bg-purple-400 rounded-full hidden sm:block"
          animate={{
            x: [0, -15, 0, 15, 0],
            y: [15, 0, -15, 0, 15],
            opacity: [0.8, 1, 0.8, 1, 0.8],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{ top: '50%', left: '50%', marginTop: -3, marginLeft: -3 }}
        />

        {/* Main icon */}
        <motion.div
          className="relative w-full h-full bg-gradient-to-br from-cyan-500 via-blue-600 to-purple-600 rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/25"
          whileHover={{ scale: 1.1, rotate: 5 }}
          transition={{ type: "spring", stiffness: 400, damping: 10 }}
        >
          {/* Inner glow */}
          <div className="absolute inset-0.5 bg-gradient-to-br from-white/20 to-transparent rounded-[6px] sm:rounded-[10px]" />

          {/* SVG Icon - Play button with chart */}
          <svg
            viewBox="0 0 32 32"
            fill="none"
            className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 relative z-10"
          >
            {/* Play button circle */}
            <circle
              cx="13"
              cy="16"
              r="10"
              fill="white"
              fillOpacity="0.15"
            />

            {/* Play triangle */}
            <motion.path
              d="M10 11L19 16L10 21V11Z"
              fill="white"
              initial={{ scale: 1 }}
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />

            {/* Analytics bars */}
            <motion.rect
              x="22"
              y="18"
              width="3"
              height="8"
              rx="1"
              fill="white"
              initial={{ height: 8, y: 18 }}
              animate={{ height: [8, 10, 8], y: [18, 16, 18] }}
              transition={{ duration: 1, repeat: Infinity, delay: 0 }}
            />
            <motion.rect
              x="27"
              y="12"
              width="3"
              height="14"
              rx="1"
              fill="white"
              initial={{ height: 14, y: 12 }}
              animate={{ height: [14, 16, 14], y: [12, 10, 12] }}
              transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
            />
          </svg>
        </motion.div>
      </div>

      {/* Text with shimmer effect - Responsive text sizes */}
      <div className="flex flex-col">
        <div className="relative overflow-hidden">
          <span className="text-sm sm:text-base md:text-lg font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent leading-tight">
            <span className="sm:hidden">YT Analytics</span>
            <span className="hidden sm:inline">YouTube Analytics</span>
          </span>
          {/* Shimmer overlay */}
          <motion.div
            className="absolute inset-0 w-full bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12"
            animate={{ x: ['-100%', '200%'] }}
            transition={{
              duration: 3,
              repeat: Infinity,
              repeatDelay: 2,
              ease: "easeInOut",
            }}
          />
        </div>
        <span className="text-[8px] sm:text-[9px] md:text-[10px] font-semibold text-zinc-400 uppercase tracking-[0.15em] sm:tracking-[0.2em] group-hover:text-cyan-400 transition-colors">
          Profile
        </span>
      </div>
    </Link>
  );
}

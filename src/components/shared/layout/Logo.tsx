'use client';

import { Link } from '@/i18n/routing';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useCallback, useMemo } from 'react';
import Particles, { initParticlesEngine } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';
import type { ISourceOptions, Engine } from '@tsparticles/engine';

// SVG paths for morphing icons representing different tools
const iconPaths = {
  // Play button (Channel Analyzer)
  play: 'M10 11L19 16L10 21V11Z',
  // Chart bars (Analytics)
  chart: 'M4 20h3V10H4v10zm6 0h3V4h-3v16zm6 0h3v-8h-3v8z',
  // Tag (Tags Extractor)
  tag: 'M17.63 5.84C17.27 5.33 16.67 5 16 5L5 5.01C3.9 5.01 3 5.9 3 7v10c0 1.1.9 1.99 2 1.99L16 19c.67 0 1.27-.33 1.63-.84L22 12l-4.37-6.16z',
  // Image frame (Thumbnails)
  thumbnail: 'M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z',
  // Dollar sign (Revenue)
  revenue: 'M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z',
};

const iconKeys = Object.keys(iconPaths) as (keyof typeof iconPaths)[];

export default function Logo() {
  const [init, setInit] = useState(false);
  const [currentIconIndex, setCurrentIconIndex] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 640;
  });

  // Listen for reduced motion preference changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Listen for resize events
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Initialize particles engine
  useEffect(() => {
    if (prefersReducedMotion) return;

    initParticlesEngine(async (engine: Engine) => {
      await loadSlim(engine);
    }).then(() => {
      setInit(true);
    });
  }, [prefersReducedMotion]);

  // Cycle through icons for morphing effect
  useEffect(() => {
    if (prefersReducedMotion) return;

    const interval = setInterval(() => {
      setCurrentIconIndex((prev) => (prev + 1) % iconKeys.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [prefersReducedMotion]);

  const particlesLoaded = useCallback(async () => {
    // Particles loaded
  }, []);

  // Particles configuration
  const particlesOptions: ISourceOptions = useMemo(
    () => ({
      fullScreen: { enable: false },
      fpsLimit: 60,
      particles: {
        number: {
          value: isMobile ? 15 : 40,
          density: {
            enable: true,
          },
        },
        color: {
          value: ['#00E5FF', '#06b6d4', '#3b82f6', '#7C3AED', '#a855f7'],
        },
        shape: {
          type: 'circle',
        },
        opacity: {
          value: { min: 0.3, max: 0.8 },
          animation: {
            enable: true,
            speed: 1,
            sync: false,
          },
        },
        size: {
          value: { min: 1, max: 3 },
        },
        links: {
          enable: true,
          distance: 50,
          color: '#3b82f6',
          opacity: 0.2,
          width: 1,
        },
        move: {
          enable: true,
          speed: 0.8,
          direction: 'none',
          random: true,
          straight: false,
          outModes: {
            default: 'bounce',
          },
        },
      },
      interactivity: {
        events: {
          onHover: {
            enable: true,
            mode: 'grab',
          },
        },
        modes: {
          grab: {
            distance: 100,
            links: {
              opacity: 0.5,
            },
          },
        },
      },
      detectRetina: true,
    }),
    [isMobile]
  );

  const currentPath = iconPaths[iconKeys[currentIconIndex]];

  return (
    <Link href="/" className="flex items-center gap-2 sm:gap-3 group">
      {/* Icon Container with 3D effects */}
      <div
        className="relative w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12"
        style={{
          perspective: '200px',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Particles background */}
        {init && !prefersReducedMotion && (
          <div className="absolute -inset-4 sm:-inset-6 pointer-events-none overflow-hidden rounded-2xl">
            <Particles
              id="logo-particles"
              particlesLoaded={particlesLoaded}
              options={particlesOptions}
              className="w-full h-full"
            />
          </div>
        )}

        {/* Animated glow ring with evolved colors */}
        <motion.div
          className="absolute inset-0 rounded-xl"
          style={{
            background:
              'linear-gradient(135deg, #00E5FF 0%, #06b6d4 25%, #3b82f6 50%, #7C3AED 75%, #a855f7 100%)',
            filter: 'blur(10px)',
          }}
          animate={
            prefersReducedMotion
              ? {}
              : {
                  opacity: [0.4, 0.7, 0.4],
                  scale: [1, 1.15, 1],
                }
          }
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        {/* Main icon with 3D hover effect */}
        <motion.div
          className="relative w-full h-full rounded-xl flex items-center justify-center shadow-xl"
          style={{
            background:
              'linear-gradient(135deg, #00E5FF 0%, #06b6d4 20%, #3b82f6 50%, #7C3AED 80%, #a855f7 100%)',
            boxShadow: `
              0 4px 6px -1px rgba(0, 229, 255, 0.2),
              0 10px 15px -3px rgba(59, 130, 246, 0.2),
              0 20px 25px -5px rgba(124, 58, 237, 0.15)
            `,
          }}
          whileHover={
            prefersReducedMotion
              ? {}
              : {
                  scale: 1.1,
                  rotateX: 10,
                  rotateY: -10,
                }
          }
          transition={{ type: 'spring', stiffness: 400, damping: 15 }}
        >
          {/* Inner glass effect */}
          <div className="absolute inset-0.5 bg-gradient-to-br from-white/25 to-transparent rounded-[10px]" />

          {/* Morphing SVG Icon */}
          <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6 sm:w-7 sm:h-7 relative z-10">
            <AnimatePresence mode="wait">
              <motion.path
                key={currentIconIndex}
                d={currentPath}
                fill="white"
                initial={prefersReducedMotion ? {} : { opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? {} : { opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.3 }}
              />
            </AnimatePresence>
          </svg>
        </motion.div>

        {/* Decorative orbiting dots - only on desktop */}
        {!prefersReducedMotion && !isMobile && (
          <>
            <motion.div
              className="absolute w-1.5 h-1.5 rounded-full"
              style={{
                background: '#00E5FF',
                boxShadow: '0 0 6px #00E5FF',
              }}
              animate={{
                x: [0, 25, 0, -25, 0],
                y: [-25, 0, 25, 0, -25],
                opacity: [1, 0.6, 1, 0.6, 1],
              }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: 'linear',
              }}
              initial={{ top: '50%', left: '50%', marginTop: -3, marginLeft: -3 }}
            />
            <motion.div
              className="absolute w-1 h-1 rounded-full"
              style={{
                background: '#7C3AED',
                boxShadow: '0 0 4px #7C3AED',
              }}
              animate={{
                x: [0, -18, 0, 18, 0],
                y: [18, 0, -18, 0, 18],
                opacity: [0.8, 1, 0.8, 1, 0.8],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'linear',
              }}
              initial={{ top: '50%', left: '50%', marginTop: -2, marginLeft: -2 }}
            />
          </>
        )}
      </div>

      {/* Text with enhanced shimmer effect */}
      <div className="flex flex-col">
        <div className="relative overflow-hidden">
          <span
            className="text-base sm:text-lg md:text-xl font-bold bg-clip-text text-transparent leading-tight"
            style={{
              backgroundImage:
                'linear-gradient(135deg, #00E5FF 0%, #06b6d4 25%, #3b82f6 50%, #7C3AED 75%, #a855f7 100%)',
            }}
          >
            Creatix YT
          </span>
          {/* Shimmer overlay */}
          {!prefersReducedMotion && (
            <motion.div
              className="absolute inset-0 w-full -skew-x-12"
              style={{
                background:
                  'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
              }}
              animate={{ x: ['-100%', '200%'] }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                repeatDelay: 3,
                ease: 'easeInOut',
              }}
            />
          )}
        </div>
        <span className="text-[7px] sm:text-[8px] md:text-[9px] font-semibold text-zinc-400 uppercase tracking-[0.12em] sm:tracking-[0.15em] group-hover:text-cyan-400 transition-colors whitespace-nowrap">
          Smart Creator Tools
        </span>
      </div>
    </Link>
  );
}

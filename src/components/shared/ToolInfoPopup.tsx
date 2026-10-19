'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Info, X, TrendingUp, Target, Lightbulb, ChevronLeft, ChevronRight } from 'lucide-react';

interface ToolInfoPopupProps {
  toolKey: string;
  className?: string;
}

// Icon mapping for each card position
const cardIcons = [
  <TrendingUp key="1" className="w-5 h-5" />,
  <Target key="2" className="w-5 h-5" />,
  <Lightbulb key="3" className="w-5 h-5" />,
];

// Animation variants
const popupVariants = {
  hidden: {
    opacity: 0,
    scale: 0.9,
    y: 10,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.2,
      ease: [0.25, 0.1, 0.25, 1] as const,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    y: 10,
    transition: { duration: 0.15 },
  },
};

const cardVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 50 : -50,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.1, 0.25, 1] as const,
    },
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 50 : -50,
    opacity: 0,
    transition: {
      duration: 0.2,
    },
  }),
};

export default function ToolInfoPopup({ toolKey, className = '' }: ToolInfoPopupProps) {
  const t = useTranslations('toolInfo');
  const [isOpen, setIsOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const touchStartRef = useRef<number | null>(null);
  const touchEndRef = useRef<number | null>(null);

  // Check if mobile on mount and resize
  useEffect(() => {
    requestAnimationFrame(() => {
      setMounted(true);
      setIsMobile(window.innerWidth < 768);
    });
    const checkMobile = () => {
      requestAnimationFrame(() => {
        setIsMobile(window.innerWidth < 768);
      });
    };
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Get card translations
  const cards = [
    {
      title: t(`${toolKey}.card1.title`),
      description: t(`${toolKey}.card1.description`),
    },
    {
      title: t(`${toolKey}.card2.title`),
      description: t(`${toolKey}.card2.description`),
    },
    {
      title: t(`${toolKey}.card3.title`),
      description: t(`${toolKey}.card3.description`),
    },
  ];

  // Navigate to next/previous slide
  const goToNextSlide = useCallback(() => {
    setDirection(1);
    setCurrentSlide((prev) => (prev + 1) % 3);
  }, []);

  const goToPrevSlide = useCallback(() => {
    setDirection(-1);
    setCurrentSlide((prev) => (prev - 1 + 3) % 3);
  }, []);

  // Navigate to specific slide
  const goToSlide = useCallback((index: number) => {
    setDirection(index > currentSlide ? 1 : -1);
    setCurrentSlide(index);
  }, [currentSlide]);

  // Touch handlers for swipe
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartRef.current = e.touches[0].clientX;
    touchEndRef.current = null;
    setIsPaused(true);
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    touchEndRef.current = e.touches[0].clientX;
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (touchStartRef.current === null || touchEndRef.current === null) {
      setIsPaused(false);
      return;
    }

    const distance = touchStartRef.current - touchEndRef.current;
    const minSwipeDistance = 50;

    if (Math.abs(distance) > minSwipeDistance) {
      if (distance > 0) {
        goToNextSlide();
      } else {
        goToPrevSlide();
      }
    }

    touchStartRef.current = null;
    touchEndRef.current = null;
    setIsPaused(false);
  }, [goToNextSlide, goToPrevSlide]);

  // Auto-advance carousel
  useEffect(() => {
    if (!isOpen || isPaused) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      setDirection(1);
      setCurrentSlide((prev) => (prev + 1) % 3);
    }, 4000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isOpen, isPaused]);

  // Close on click outside
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        popupRef.current &&
        !popupRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Lock body scroll on mobile when open
  useEffect(() => {
    if (isOpen && isMobile) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, isMobile]);

  // Reset slide when opening
  const prevIsOpenRef = useRef(isOpen);
  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current) {
      requestAnimationFrame(() => {
        setCurrentSlide(0);
        setDirection(0);
      });
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen]);

  // Popup content component
  const PopupContent = (
    <motion.div
      ref={popupRef}
      variants={popupVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="w-[calc(100vw-2rem)] max-w-sm bg-zinc-900/95 backdrop-blur-md border border-zinc-700/50 rounded-xl shadow-2xl shadow-black/40 overflow-hidden"
      onClick={(e) => e.stopPropagation()}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-700/50">
        <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
          {t('whyUse')}
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(false);
          }}
          className="p-1.5 rounded-full hover:bg-zinc-700/50 transition-colors"
          aria-label={t('close')}
        >
          <X className="w-4 h-4 text-zinc-500" />
        </button>
      </div>

      {/* Carousel */}
      <div className="relative h-36 overflow-hidden">
        {/* Navigation arrows for mobile */}
        {isMobile && (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                goToPrevSlide();
              }}
              className="absolute left-1 top-1/2 -translate-y-1/2 z-10 p-1.5 rounded-full bg-zinc-800/80 hover:bg-zinc-700 transition-colors"
              aria-label={t('prevSlide')}
            >
              <ChevronLeft className="w-4 h-4 text-zinc-400" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                goToNextSlide();
              }}
              className="absolute right-1 top-1/2 -translate-y-1/2 z-10 p-1.5 rounded-full bg-zinc-800/80 hover:bg-zinc-700 transition-colors"
              aria-label={t('nextSlide')}
            >
              <ChevronRight className="w-4 h-4 text-zinc-400" />
            </button>
          </>
        )}

        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentSlide}
            custom={direction}
            variants={cardVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className={`absolute inset-0 p-4 ${isMobile ? 'px-8' : 'px-4'}`}
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                {cardIcons[currentSlide]}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-zinc-100 mb-1">
                  {cards[currentSlide].title}
                </h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {cards[currentSlide].description}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Dots Navigation */}
      <div className="flex flex-col items-center gap-1 pb-3">
        <div className="flex items-center justify-center gap-2">
          {[0, 1, 2].map((index) => (
            <button
              key={index}
              onClick={(e) => {
                e.stopPropagation();
                goToSlide(index);
              }}
              className={`w-2 h-2 rounded-full transition-all duration-200 ${
                currentSlide === index
                  ? 'bg-cyan-500 w-4'
                  : 'bg-zinc-600 hover:bg-zinc-500'
              }`}
              aria-label={t('goToSlide', { number: index + 1 })}
            />
          ))}
        </div>
        {isMobile && (
          <span className="text-[10px] text-zinc-500">
            {t('swipe')}
          </span>
        )}
      </div>
    </motion.div>
  );

  return (
    <div className={`relative inline-flex ${className}`}>
      {/* Info Icon Button */}
      <button
        ref={buttonRef}
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className="p-1 rounded-full hover:bg-zinc-700/50 transition-colors group"
        aria-label={t('open')}
        aria-expanded={isOpen}
      >
        <Info className="w-4 h-4 text-zinc-500 group-hover:text-cyan-400 transition-colors" />
      </button>

      {/* Desktop/Tablet: Absolute positioned popup */}
      {!isMobile && (
        <AnimatePresence mode="wait">
          {isOpen && (
            <div className="absolute left-6 top-0 z-50">
              {PopupContent}
            </div>
          )}
        </AnimatePresence>
      )}

      {/* Mobile: Portal to body with backdrop */}
      {isMobile && mounted && isOpen && createPortal(
        <AnimatePresence mode="wait">
          <div className="fixed inset-0 z-[9999]">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsOpen(false)}
            />
            {/* Centered popup */}
            <div className="absolute inset-0 flex items-center justify-center p-4 pointer-events-none">
              <div className="pointer-events-auto">
                {PopupContent}
              </div>
            </div>
          </div>
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}

'use client';

import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';

interface Testimonial {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  country: string;
  countryFlag: string;
  quote: string;
  rating: number;
  tier: 'supporter' | 'pro' | 'vip';
  tool: string;
}

const testimonials: Testimonial[] = [
  {
    id: '1',
    name: 'Marcus Chen',
    handle: '@marcusplays',
    avatar: 'MC',
    country: 'United States',
    countryFlag: '🇺🇸',
    quote: 'The Channel Analyzer completely changed how I approach my content strategy. I discovered my gaming tutorials perform 3x better on weekends. Revenue jumped 40% in just 2 months!',
    rating: 5,
    tier: 'pro',
    tool: 'Channel Analyzer',
  },
  {
    id: '2',
    name: 'Sofia Rodriguez',
    handle: '@sofiacooks',
    avatar: 'SR',
    country: 'Mexico',
    countryFlag: '🇲🇽',
    quote: 'Finally, a tool that shows me exactly what my competitors are doing right. The channel comparison feature helped me identify gaps in my cooking content that I never noticed before.',
    rating: 5,
    tier: 'vip',
    tool: 'Channel Comparison',
  },
  {
    id: '3',
    name: 'James Wilson',
    handle: '@techwithjames',
    avatar: 'JW',
    country: 'United Kingdom',
    countryFlag: '🇬🇧',
    quote: 'The thumbnail previewer is incredibly useful. I can now see exactly how my thumbnails will look before publishing. My CTR improved from 4% to 7% after optimizing based on the previews.',
    rating: 4,
    tier: 'supporter',
    tool: 'Thumbnail Previewer',
  },
  {
    id: '4',
    name: 'Yuki Tanaka',
    handle: '@yukibeauty',
    avatar: 'YT',
    country: 'Japan',
    countryFlag: '🇯🇵',
    quote: 'The Tags Extractor saved me hours of research. I can see exactly which tags successful beauty channels use and adapt them for my own videos. Simple but so effective!',
    rating: 5,
    tier: 'pro',
    tool: 'Tags Extractor',
  },
  {
    id: '5',
    name: 'Lucas Schmidt',
    handle: '@lucasfinance',
    avatar: 'LS',
    country: 'Germany',
    countryFlag: '🇩🇪',
    quote: 'As a finance educator, the Revenue Calculator gave me realistic expectations. The estimates were surprisingly accurate when compared to my actual earnings. Great for planning!',
    rating: 4,
    tier: 'supporter',
    tool: 'Revenue Calculator',
  },
  {
    id: '6',
    name: 'Priya Sharma',
    handle: '@priyatravels',
    avatar: 'PS',
    country: 'India',
    countryFlag: '🇮🇳',
    quote: 'The Title Generator helped me understand what makes titles click-worthy. My travel vlogs went from 5K views to 50K views after applying the patterns it suggested. Absolutely worth it!',
    rating: 5,
    tier: 'vip',
    tool: 'Title Generator',
  },
  {
    id: '7',
    name: 'Alex Dubois',
    handle: '@alexfitness',
    avatar: 'AD',
    country: 'France',
    countryFlag: '🇫🇷',
    quote: 'The trending thumbnails feature shows me what\'s working right now in the fitness niche. I\'ve been able to stay ahead of trends and keep my content fresh. Very happy with my subscription!',
    rating: 5,
    tier: 'pro',
    tool: 'Trending Thumbnails',
  },
];

const tierGradients = {
  supporter: 'from-cyan-500/10 to-blue-500/10 border-cyan-500/20',
  pro: 'from-purple-500/10 to-pink-500/10 border-purple-500/20',
  vip: 'from-amber-500/10 to-orange-500/10 border-amber-500/20',
};

const tierColors = {
  supporter: 'text-cyan-400',
  pro: 'text-purple-400',
  vip: 'text-amber-400',
};

const tierLabels = {
  supporter: 'Supporter',
  pro: 'Pro',
  vip: 'VIP',
};

export default function TestimonialsSection() {
  const t = useTranslations('testimonials');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [direction, setDirection] = useState(0);

  const totalSlides = testimonials.length;

  const nextSlide = useCallback(() => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goToSlide = (index: number) => {
    setDirection(index > currentIndex ? 1 : -1);
    setCurrentIndex(index);
  };

  // Auto-advance carousel
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      nextSlide();
    }, 5000);

    return () => clearInterval(timer);
  }, [isPaused, nextSlide]);

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.9,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.4,
        ease: [0.4, 0, 0.2, 1] as const,
      },
    },
    exit: (direction: number) => ({
      x: direction > 0 ? -300 : 300,
      opacity: 0,
      scale: 0.9,
      transition: {
        duration: 0.4,
        ease: [0.4, 0, 1, 1] as const,
      },
    }),
  };

  const currentTestimonial = testimonials[currentIndex];

  return (
    <section className="py-16">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12"
      >
        <h2 className="text-2xl md:text-3xl font-bold text-zinc-100 mb-3">
          {t('title')}
        </h2>
        <p className="text-zinc-400 max-w-2xl mx-auto">
          {t('subtitle')}
        </p>
      </motion.div>

      {/* Carousel Container */}
      <div
        className="relative max-w-3xl mx-auto px-4"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Navigation Arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-zinc-800/80 border border-zinc-700 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-700 transition-all hover:scale-110"
          aria-label="Previous testimonial"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-zinc-800/80 border border-zinc-700 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-700 transition-all hover:scale-110"
          aria-label="Next testimonial"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Testimonial Card */}
        <div className="overflow-hidden px-8">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentTestimonial.id}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className={`relative p-8 rounded-2xl bg-gradient-to-br ${tierGradients[currentTestimonial.tier]} border backdrop-blur-sm`}
            >
              {/* Quote Icon */}
              <Quote className="absolute top-6 right-6 w-10 h-10 text-zinc-700/30" />

              {/* Tool Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-800/50 rounded-full text-xs text-zinc-400 mb-4">
                <span>Using:</span>
                <span className="text-zinc-200 font-medium">{currentTestimonial.tool}</span>
              </div>

              {/* Rating */}
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < currentTestimonial.rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'fill-zinc-700 text-zinc-700'
                    }`}
                  />
                ))}
              </div>

              {/* Quote */}
              <p className="text-zinc-200 mb-8 leading-relaxed text-lg">
                &ldquo;{currentTestimonial.quote}&rdquo;
              </p>

              {/* Author */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {/* Avatar */}
                  <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${tierGradients[currentTestimonial.tier]} flex items-center justify-center text-zinc-200 font-bold text-sm border border-zinc-600`}>
                    {currentTestimonial.avatar}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-zinc-100">{currentTestimonial.name}</p>
                      <span className="text-lg" title={currentTestimonial.country}>
                        {currentTestimonial.countryFlag}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-500">{currentTestimonial.handle}</p>
                  </div>
                </div>

                {/* Tier Badge */}
                <span className={`px-3 py-1.5 text-xs font-bold rounded-lg bg-gradient-to-r ${tierGradients[currentTestimonial.tier]} ${tierColors[currentTestimonial.tier]}`}>
                  {tierLabels[currentTestimonial.tier]}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Dots Navigation */}
        <div className="flex justify-center gap-2 mt-6">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`transition-all duration-300 rounded-full ${
                index === currentIndex
                  ? 'w-8 h-2 bg-cyan-500'
                  : 'w-2 h-2 bg-zinc-600 hover:bg-zinc-500'
              }`}
              aria-label={`Go to testimonial ${index + 1}`}
            />
          ))}
        </div>

        {/* Progress indicator */}
        <div className="mt-4 text-center text-xs text-zinc-500">
          {currentIndex + 1} / {totalSlides}
        </div>
      </div>
    </section>
  );
}

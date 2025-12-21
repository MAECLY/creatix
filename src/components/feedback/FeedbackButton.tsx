'use client';

import { useState, useEffect, useCallback, useSyncExternalStore } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import FeedbackModal from './FeedbackModal';

interface FeedbackButtonProps {
  isAuthenticated: boolean;
}

// Store for tracking if user has seen the feedback button
const STORAGE_KEY = 'feedback-button-seen';

function subscribeToStorage(callback: () => void) {
  window.addEventListener('storage', callback);
  return () => window.removeEventListener('storage', callback);
}

function getSnapshot(): boolean {
  return localStorage.getItem(STORAGE_KEY) === 'true';
}

function getServerSnapshot(): boolean {
  return true; // Default to "seen" on server to avoid flash
}

export default function FeedbackButton({ isAuthenticated }: FeedbackButtonProps) {
  const t = useTranslations('feedback');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  // Use useSyncExternalStore to read from localStorage without lint warnings
  const hasSeenButton = useSyncExternalStore(subscribeToStorage, getSnapshot, getServerSnapshot);

  // Auto-mark as seen after 10 seconds
  useEffect(() => {
    if (hasSeenButton) return;

    const timer = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, 'true');
      // Trigger storage event to update state
      window.dispatchEvent(new Event('storage'));
    }, 10000);

    return () => clearTimeout(timer);
  }, [hasSeenButton]);

  const markAsSeen = useCallback(() => {
    localStorage.setItem(STORAGE_KEY, 'true');
    window.dispatchEvent(new Event('storage'));
  }, []);

  // Don't render for unauthenticated users
  if (!isAuthenticated) {
    return null;
  }

  return (
    <>
      {/* Floating Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <div className="relative">
          {/* Tooltip */}
          <AnimatePresence>
            {showTooltip && (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap"
              >
                <div className="bg-zinc-800 text-white text-sm px-3 py-2 rounded-lg shadow-lg border border-zinc-700">
                  {t('button.tooltip')}
                  <div className="absolute left-full top-1/2 -translate-y-1/2 border-8 border-transparent border-l-zinc-800" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Button */}
          <motion.button
            onClick={() => {
              setIsModalOpen(true);
              if (!hasSeenButton) {
                markAsSeen();
              }
            }}
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
            className="relative w-14 h-14 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all hover:scale-110 flex items-center justify-center"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            aria-label={t('button.label')}
          >
            {/* Pulse animation for first-time viewers */}
            {!hasSeenButton && (
              <span className="absolute inset-0 rounded-full bg-cyan-500 animate-ping opacity-30" />
            )}

            {/* Lightbulb Icon */}
            <svg
              className="w-6 h-6 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
              />
            </svg>
          </motion.button>
        </div>
      </div>

      {/* Modal */}
      <FeedbackModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}

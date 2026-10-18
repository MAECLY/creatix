'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { ValidationState } from '@/hooks/useCompareValidation';

interface ChannelInputProps {
  id: string;
  index: number;
  url: string;
  onChange: (url: string) => void;
  onRemove?: () => void;
  validationState: ValidationState;
  errorKey: string | null;
  disabled?: boolean;
}

export default function ChannelInput({
  index,
  url,
  onChange,
  onRemove,
  validationState,
  errorKey,
  disabled = false,
}: ChannelInputProps) {
  const t = useTranslations('insights');
  const tErrors = useTranslations('errors');

  const getBorderClass = () => {
    switch (validationState) {
      case 'valid':
        return 'border-green-500 focus:border-green-500 focus:ring-green-500/20';
      case 'invalid':
        return 'border-red-500 focus:border-red-500 focus:ring-red-500/20';
      default:
        return 'border-zinc-700 focus:border-cyan-500 focus:ring-cyan-500/20';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-1"
    >
      <div className="flex items-center gap-3">
        <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full text-white text-sm font-bold">
          {index + 1}
        </span>
        <input
          type="url"
          value={url}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://youtube.com/@channel"
          className={`flex-1 px-4 py-3 bg-zinc-800 border rounded-xl text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 transition-colors ${getBorderClass()}`}
          disabled={disabled}
        />
        {onRemove && (
          <button
            onClick={onRemove}
            className="p-2 text-zinc-500 hover:text-red-400 transition-colors"
            disabled={disabled}
            title={t('compare.removeChannel')}
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
      {validationState === 'invalid' && errorKey && (
        <p className="ml-11 text-sm text-red-400">{tErrors(errorKey)}</p>
      )}
    </motion.div>
  );
}

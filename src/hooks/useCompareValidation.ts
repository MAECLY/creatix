'use client';

import { useState, useCallback } from 'react';
import { isYouTubeUrl, validateYouTubeChannelUrl } from '@/lib/validation';
import { extractChannelId } from '@/lib/youtube';

export type ValidationState = 'neutral' | 'valid' | 'invalid';

export interface ChannelValidation {
  validationState: ValidationState;
  errorKey: string | null;
}

interface ChannelInput {
  id: string;
  url: string;
}

function normalizeChannelIdentifier(url: string): string | null {
  if (!url.trim()) return null;
  const result = extractChannelId(url);
  if (!result) return null;
  return `${result.type}:${result.value.toLowerCase()}`;
}

export function useCompareValidation() {
  const [validations, setValidations] = useState<Map<string, ChannelValidation>>(
    new Map()
  );

  const validateChannel = useCallback(
    (id: string, url: string, allChannels: ChannelInput[]) => {
      if (!url.trim()) {
        setValidations((prev) => {
          const next = new Map(prev);
          next.set(id, { validationState: 'neutral', errorKey: null });
          return next;
        });
        return;
      }

      if (!isYouTubeUrl(url)) {
        setValidations((prev) => {
          const next = new Map(prev);
          next.set(id, { validationState: 'invalid', errorKey: 'notYouTubeUrl' });
          return next;
        });
        return;
      }

      const currentIdentifier = normalizeChannelIdentifier(url);
      if (!currentIdentifier) {
        setValidations((prev) => {
          const next = new Map(prev);
          next.set(id, { validationState: 'valid', errorKey: null });
          return next;
        });
        return;
      }

      const otherChannels = allChannels.filter((c) => c.id !== id && c.url.trim());
      const isDuplicate = otherChannels.some((c) => {
        const otherIdentifier = normalizeChannelIdentifier(c.url);
        return otherIdentifier === currentIdentifier;
      });

      if (isDuplicate) {
        setValidations((prev) => {
          const next = new Map(prev);
          next.set(id, { validationState: 'invalid', errorKey: 'duplicateChannel' });
          return next;
        });
        return;
      }

      setValidations((prev) => {
        const next = new Map(prev);
        next.set(id, { validationState: 'valid', errorKey: null });
        return next;
      });
    },
    []
  );

  const validateAllForSubmit = useCallback(
    (channels: ChannelInput[]): boolean => {
      let allValid = true;
      const newValidations = new Map<string, ChannelValidation>();
      const seenIdentifiers = new Map<string, string>();

      for (const channel of channels) {
        const validation = validateYouTubeChannelUrl(channel.url);

        if (!validation.isValid) {
          newValidations.set(channel.id, {
            validationState: 'invalid',
            errorKey: validation.errorKey || 'invalidUrl',
          });
          allValid = false;
          continue;
        }

        const identifier = normalizeChannelIdentifier(channel.url);
        if (identifier) {
          const existingId = seenIdentifiers.get(identifier);
          if (existingId) {
            newValidations.set(channel.id, {
              validationState: 'invalid',
              errorKey: 'duplicateChannel',
            });
            allValid = false;
            continue;
          }
          seenIdentifiers.set(identifier, channel.id);
        }

        newValidations.set(channel.id, {
          validationState: 'valid',
          errorKey: null,
        });
      }

      setValidations(newValidations);
      return allValid;
    },
    []
  );

  const resetValidation = useCallback((id: string) => {
    setValidations((prev) => {
      const next = new Map(prev);
      next.set(id, { validationState: 'neutral', errorKey: null });
      return next;
    });
  }, []);

  const resetAll = useCallback(() => {
    setValidations(new Map());
  }, []);

  const getValidation = useCallback(
    (id: string): ChannelValidation => {
      return validations.get(id) || { validationState: 'neutral', errorKey: null };
    },
    [validations]
  );

  return {
    validations,
    validateChannel,
    validateAllForSubmit,
    resetValidation,
    resetAll,
    getValidation,
  };
}

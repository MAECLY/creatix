import { useState, useCallback } from 'react';
import { isYouTubeUrl, validateYouTubeChannelUrl } from '@/lib/validation';
import { isBareChannelRef } from '@/lib/youtube';

export type ValidationState = 'neutral' | 'valid' | 'invalid';

export function useUrlValidation() {
  const [validationState, setValidationState] = useState<ValidationState>('neutral');
  const [errorKey, setErrorKey] = useState<string | null>(null);

  // Real-time validation (while typing)
  const validateRealTime = useCallback((url: string) => {
    if (!url.trim()) {
      setValidationState('neutral');
      setErrorKey(null);
      return;
    }

    if (isYouTubeUrl(url) || isBareChannelRef(url)) {
      setValidationState('valid');
      setErrorKey(null);
    } else {
      setValidationState('invalid');
      setErrorKey('notYouTubeUrl');
    }
  }, []);

  // Full validation (on submit)
  const validateFull = useCallback((url: string): boolean => {
    const result = validateYouTubeChannelUrl(url);
    if (!result.isValid) {
      setValidationState('invalid');
      setErrorKey(result.errorKey || 'invalidUrl');
      return false;
    }
    setValidationState('valid');
    setErrorKey(null);
    return true;
  }, []);

  const reset = useCallback(() => {
    setValidationState('neutral');
    setErrorKey(null);
  }, []);

  return {
    validationState,
    errorKey,
    validateRealTime,
    validateFull,
    reset,
  };
}

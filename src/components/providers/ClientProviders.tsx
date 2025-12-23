'use client';

import { type ReactNode } from 'react';
import { PremiumProvider } from '@/contexts/PremiumContext';

interface ClientProvidersProps {
  children: ReactNode;
}

/**
 * Client-side providers wrapper.
 * Wraps the app with context providers that need to be on the client side.
 */
export default function ClientProviders({ children }: ClientProvidersProps) {
  return (
    <PremiumProvider>
      {children}
    </PremiumProvider>
  );
}

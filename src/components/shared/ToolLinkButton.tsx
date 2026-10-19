'use client';

import type { ReactNode } from 'react';
import { Link } from '@/i18n/routing';

interface ToolLinkButtonProps {
  href: string;
  children: ReactNode;
  className?: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  icon?: ReactNode;
}

const BASE = 'inline-flex items-center gap-2 font-medium rounded-lg transition-all';

const VARIANTS: Record<NonNullable<ToolLinkButtonProps['variant']>, string> = {
  primary:
    'px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white',
  secondary:
    'px-3 py-1.5 bg-zinc-800 hover:bg-cyan-600 text-zinc-300 hover:text-white border border-zinc-700 hover:border-cyan-500',
  ghost: 'px-2 py-1 text-zinc-400 hover:text-cyan-400 hover:bg-zinc-800',
};

/** Cross-tool link styled as a button (every tool is free, nothing is gated). */
export default function ToolLinkButton({
  href,
  children,
  className = '',
  variant = 'secondary',
  icon,
}: ToolLinkButtonProps) {
  return (
    <Link href={href} className={`${BASE} ${VARIANTS[variant]} ${className}`}>
      {icon}
      {children}
    </Link>
  );
}

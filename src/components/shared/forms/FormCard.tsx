'use client';

import { ReactNode } from 'react';

interface FormCardProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export default function FormCard({ title, description, children, className = '' }: FormCardProps) {
  return (
    <div className={`bg-zinc-800/50 rounded-xl p-6 border border-zinc-700/50 ${className}`}>
      <h2 className="text-lg font-semibold text-white mb-1">{title}</h2>
      {description && (
        <p className="text-sm text-zinc-400 mb-4">{description}</p>
      )}
      {!description && <div className="mb-4" />}
      {children}
    </div>
  );
}

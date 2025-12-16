'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  CROPPING_CONTEXTS,
  getSafeZoneDimensions,
  type CroppingContext,
} from '@/lib/croppingContexts';

interface CroppingPreviewProps {
  thumbnailUrl: string | null;
}

export default function CroppingPreview({ thumbnailUrl }: CroppingPreviewProps) {
  const t = useTranslations('tools.thumbnailPreviewer.croppingPreview');
  const [showSafeZones, setShowSafeZones] = useState(true);

  if (!thumbnailUrl) {
    return (
      <div className="text-center py-12 text-zinc-500">
        {t('noThumbnail')}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-zinc-200">
          {t('title')}
        </h3>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showSafeZones}
            onChange={(e) => setShowSafeZones(e.target.checked)}
            className="w-4 h-4 rounded border-zinc-600 bg-zinc-800 text-cyan-500 focus:ring-cyan-500 focus:ring-offset-zinc-900"
          />
          <span className="text-sm text-zinc-400">{t('showSafeZones')}</span>
        </label>
      </div>

      {/* Context Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {CROPPING_CONTEXTS.map((context) => (
          <ContextCard
            key={context.id}
            context={context}
            thumbnailUrl={thumbnailUrl}
            showSafeZone={showSafeZones}
          />
        ))}
      </div>

      {/* Tips */}
      <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
        <h4 className="font-medium text-zinc-200 mb-3 flex items-center gap-2">
          <svg className="w-5 h-5 text-cyan-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          {t('tips.title')}
        </h4>
        <ul className="space-y-2 text-sm text-zinc-400">
          <li className="flex items-start gap-2">
            <span className="text-cyan-500 mt-1">•</span>
            {t('tips.tip1')}
          </li>
          <li className="flex items-start gap-2">
            <span className="text-cyan-500 mt-1">•</span>
            {t('tips.tip2')}
          </li>
          <li className="flex items-start gap-2">
            <span className="text-cyan-500 mt-1">•</span>
            {t('tips.tip3')}
          </li>
        </ul>
      </div>
    </div>
  );
}

// Context Card Component
function ContextCard({
  context,
  thumbnailUrl,
  showSafeZone,
}: {
  context: CroppingContext;
  thumbnailUrl: string;
  showSafeZone: boolean;
}) {
  const t = useTranslations('tools.thumbnailPreviewer.croppingPreview.contexts');
  const safeZone = getSafeZoneDimensions(context.width, context.height);

  // Calculate display size (scaled for better visibility)
  const displayWidth = Math.min(context.width * context.scale * 1.2, 320);
  const displayHeight = (displayWidth / context.width) * context.height;

  return (
    <div className="p-4 bg-zinc-800 rounded-lg border border-zinc-700">
      {/* Header */}
      <div className="mb-3">
        <h4 className="font-medium text-zinc-200">{t(context.nameKey)}</h4>
        <p className="text-xs text-zinc-500">
          {context.width} × {context.height}px
        </p>
      </div>

      {/* Preview Container */}
      <div
        className="relative mx-auto overflow-hidden rounded-md bg-zinc-900"
        style={{
          width: displayWidth,
          height: displayHeight,
        }}
      >
        {/* Thumbnail Image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumbnailUrl}
          alt={t(context.nameKey)}
          className="w-full h-full object-cover"
        />

        {/* Safe Zone Overlay */}
        {showSafeZone && (
          <div
            className="absolute border-2 border-dashed border-cyan-500/70 pointer-events-none"
            style={{
              left: `${(safeZone.offsetX / context.width) * 100}%`,
              top: `${(safeZone.offsetY / context.height) * 100}%`,
              width: `${(safeZone.width / context.width) * 100}%`,
              height: `${(safeZone.height / context.height) * 100}%`,
            }}
          >
            {/* Corner indicators */}
            <div className="absolute -top-1 -left-1 w-2 h-2 bg-cyan-500 rounded-full" />
            <div className="absolute -top-1 -right-1 w-2 h-2 bg-cyan-500 rounded-full" />
            <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-cyan-500 rounded-full" />
            <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-cyan-500 rounded-full" />
          </div>
        )}

        {/* Danger zones (edges that might be cropped) */}
        {showSafeZone && (
          <>
            {/* Top edge */}
            <div
              className="absolute top-0 left-0 right-0 bg-red-500/20 pointer-events-none"
              style={{ height: `${(safeZone.offsetY / context.height) * 100}%` }}
            />
            {/* Bottom edge */}
            <div
              className="absolute bottom-0 left-0 right-0 bg-red-500/20 pointer-events-none"
              style={{ height: `${(safeZone.offsetY / context.height) * 100}%` }}
            />
            {/* Left edge */}
            <div
              className="absolute top-0 left-0 bottom-0 bg-red-500/20 pointer-events-none"
              style={{ width: `${(safeZone.offsetX / context.width) * 100}%` }}
            />
            {/* Right edge */}
            <div
              className="absolute top-0 right-0 bottom-0 bg-red-500/20 pointer-events-none"
              style={{ width: `${(safeZone.offsetX / context.width) * 100}%` }}
            />
          </>
        )}
      </div>

      {/* Description */}
      <p className="text-xs text-zinc-500 mt-3 text-center">
        {t(context.descriptionKey)}
      </p>
    </div>
  );
}

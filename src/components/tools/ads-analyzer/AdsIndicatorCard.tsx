'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import type { VideoAdsDetection, AdsIndicator } from '@/types/ads-analyzer';

interface AdsIndicatorCardProps {
  detection: VideoAdsDetection;
}

export default function AdsIndicatorCard({ detection }: AdsIndicatorCardProps) {
  const t = useTranslations('tools.adsAnalyzer.detector');
  const tc = useTranslations('toolConnections');
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);

  const handleViewThumbnail = () => {
    router.push(`/tools/thumbnail-previewer?v=${detection.video.id}`);
  };

  const handleExtractTags = () => {
    router.push(`/tools/tags-extractor?v=${detection.video.id}&mode=single`);
  };

  const getProbabilityColor = (probability: number) => {
    if (probability >= 60) return 'text-red-400';
    if (probability >= 40) return 'text-amber-400';
    return 'text-green-400';
  };

  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case 'high':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'medium':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      default:
        return 'bg-green-500/20 text-green-400 border-green-500/30';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'text-red-400 bg-red-500/10';
      case 'medium':
        return 'text-amber-400 bg-amber-500/10';
      default:
        return 'text-blue-400 bg-blue-500/10';
    }
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-zinc-800/50 rounded-lg border border-zinc-700 overflow-hidden">
      <div className="p-4">
        <div className="flex gap-4">
          {/* Thumbnail */}
          <div className="flex-shrink-0 w-32 h-20 bg-zinc-700 rounded overflow-hidden relative">
            {detection.video.thumbnailUrl ? (
              <Image
                src={detection.video.thumbnailUrl}
                alt={detection.video.title}
                fill
                className="object-cover"
                unoptimized
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <svg className="w-8 h-8 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
            )}
            <span className="absolute bottom-1 right-1 px-1 py-0.5 bg-black/80 rounded text-xs text-white">
              {formatDuration(detection.video.durationSeconds)}
            </span>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h4 className="text-white font-medium line-clamp-2 mb-2">{detection.video.title}</h4>
            <div className="flex flex-wrap gap-2 text-sm text-zinc-400">
              <span>{detection.video.viewCount.toLocaleString()} {t('views')}</span>
              <span>·</span>
              <span>{detection.video.likeCount.toLocaleString()} {t('likes')}</span>
              <span>·</span>
              <span>{detection.video.commentCount.toLocaleString()} {t('comments')}</span>
            </div>
          </div>

          {/* Probability */}
          <div className="flex-shrink-0 text-center">
            <div className={`text-2xl font-bold ${getProbabilityColor(detection.paidPromotionProbability)}`}>
              {detection.paidPromotionProbability}%
            </div>
            <span className={`inline-block mt-1 px-2 py-0.5 rounded text-xs font-medium border ${getConfidenceColor(detection.confidenceLevel)}`}>
              {t(`confidence.${detection.confidenceLevel}`)}
            </span>
          </div>
        </div>

        {/* Quick Indicators */}
        <div className="mt-3 flex flex-wrap gap-2">
          {detection.indicators.slice(0, 3).map((indicator, index) => (
            <span
              key={index}
              className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(indicator.severity)}`}
            >
              {t(`indicators.${indicator.type}`)}
            </span>
          ))}
          {detection.indicators.length > 3 && (
            <span className="px-2 py-1 bg-zinc-700 rounded text-xs text-zinc-400">
              +{detection.indicators.length - 3} {t('more')}
            </span>
          )}
        </div>

        {/* Expand Button */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-3 flex items-center gap-1 text-sm text-zinc-400 hover:text-white transition-colors"
        >
          {expanded ? t('showLess') : t('showMore')}
          <svg
            className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-zinc-700 pt-4">
          {/* Analysis Text */}
          <div className="p-3 bg-zinc-800 rounded-lg">
            <p className="text-sm text-zinc-300">{detection.analysis}</p>
          </div>

          {/* All Indicators */}
          <div>
            <h5 className="text-sm font-medium text-zinc-300 mb-3">{t('allIndicators')}</h5>
            <div className="space-y-3">
              {detection.indicators.map((indicator, index) => (
                <IndicatorRow key={index} indicator={indicator} />
              ))}
            </div>
          </div>

          {/* Tool Connection Buttons */}
          <div className="flex flex-wrap gap-2 pt-2">
            <button
              onClick={handleViewThumbnail}
              className="flex items-center gap-2 px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {tc('viewThumbnail')}
            </button>
            <button
              onClick={handleExtractTags}
              className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              {tc('extractTags')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function IndicatorRow({ indicator }: { indicator: AdsIndicator }) {
  const t = useTranslations('tools.adsAnalyzer.detector');

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'medium':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      default:
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    }
  };

  // Get translated description with value interpolation
  const getDescription = () => {
    try {
      return t(`indicatorDescriptions.${indicator.type}`, { value: indicator.value.toFixed(2) });
    } catch {
      return indicator.description;
    }
  };

  return (
    <div className="flex items-start gap-3 p-3 bg-zinc-800/50 rounded-lg">
      <span className={`px-2 py-0.5 rounded text-xs font-medium border ${getSeverityBadge(indicator.severity)}`}>
        {t(`severity.${indicator.severity}`)}
      </span>
      <div className="flex-1">
        <p className="text-sm text-white font-medium">{t(`indicators.${indicator.type}`)}</p>
        <p className="text-xs text-zinc-400 mt-1">{getDescription()}</p>
        <div className="flex gap-4 mt-2 text-xs">
          <span className="text-zinc-500">
            {t('value')}: <span className="text-zinc-300">{indicator.value.toFixed(2)}</span>
          </span>
          <span className="text-zinc-500">
            {t('expected')}: <span className="text-zinc-300">
              {indicator.expectedRange.min.toFixed(2)} - {indicator.expectedRange.max.toFixed(2)}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}

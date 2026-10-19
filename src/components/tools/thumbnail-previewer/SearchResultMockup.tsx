'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import type { ThumbnailComparison, ThumbnailData } from '@/types/thumbnail';
import { extractVideoId, getThumbnailUrls, getAvailableResolutions } from '@/lib/thumbnail';
import { formatCompactNumber } from '@/lib/i18n/format';
import { formatMockupViews, normalizeMockupAgo } from '@/lib/thumbnail-mockup';

/** View count used by the faded placeholder cards of the home feed. */
const PLACEHOLDER_VIEWS = 123_000;

interface SearchResultMockupProps {
  thumbnailUrl: string;
  comparisons: ThumbnailComparison[];
  onAddComparison: (thumbnail: ThumbnailData, label?: string) => void;
  onRemoveComparison: (id: string) => void;
}

export default function SearchResultMockup({
  thumbnailUrl,
  comparisons,
  onAddComparison,
  onRemoveComparison,
}: SearchResultMockupProps) {
  const t = useTranslations('tools.thumbnailPreviewer.mockup');
  const tComparison = useTranslations('tools.thumbnailPreviewer.comparison');
  const tInput = useTranslations('tools.thumbnailPreviewer');
  const tCommon = useTranslations('common');
  const locale = useLocale();

  const [title, setTitle] = useState(t('defaultTitle'));
  const [channelName, setChannelName] = useState(t('defaultChannel'));
  const [views, setViews] = useState(t('defaultViews'));
  const [uploadedAgo, setUploadedAgo] = useState(t('defaultUploadedAgo'));

  // The inputs hold raw values; every card adds the localized wording once.
  const viewsText = formatMockupViews(views, locale);
  const agoText = normalizeMockupAgo(uploadedAgo);
  const viewsMeta = viewsText ? t('metaViews', { views: viewsText }) : '';
  const agoMeta = agoText ? t('metaUploadedAgo', { time: agoText }) : '';
  const metaLine = [viewsMeta, agoMeta].filter(Boolean).join(' • ');
  const placeholderMeta = [
    t('metaViews', { views: formatCompactNumber(PLACEHOLDER_VIEWS, locale) }),
    t('metaUploadedAgo', { time: t('placeholderAgo') }),
  ].join(' • ');

  // Comparison input state
  const [compareUrl, setCompareUrl] = useState('');
  const [loadingComparison, setLoadingComparison] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddComparisonUrl = async () => {
    if (!compareUrl.trim()) return;
    setLoadingComparison(true);
    try {
      const videoId = extractVideoId(compareUrl);
      if (!videoId) {
        alert(tCommon('invalidUrl'));
        return;
      }
      const urls = getThumbnailUrls(videoId);
      const availableResolutions = await getAvailableResolutions(videoId);
      onAddComparison({ videoId, urls, availableResolutions }, `${tComparison('thumbnail')} ${comparisons.length + 2}`);
      setCompareUrl('');
    } catch {
      alert(tCommon('errorLoadingThumbnail'));
    } finally {
      setLoadingComparison(false);
    }
  };

  const handleComparisonFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      onAddComparison(
        {
          customImage: dataUrl,
          urls: {
            default: dataUrl,
            mqdefault: dataUrl,
            hqdefault: dataUrl,
            sddefault: dataUrl,
            maxresdefault: dataUrl,
          },
          availableResolutions: ['maxresdefault'],
        },
        `${tComparison('thumbnail')} ${comparisons.length + 2}`
      );
    };
    reader.readAsDataURL(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const getThumbnailUrl = (comp: ThumbnailComparison) => {
    if (comp.thumbnail.customImage) return comp.thumbnail.customImage;
    return comp.thumbnail.urls.hqdefault || comp.thumbnail.urls.maxresdefault;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-zinc-200">{t('title')}</h3>
        <p className="text-sm text-zinc-400 mt-1">{t('subtitle')}</p>
      </div>

      {/* Editable Fields */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4 bg-zinc-800/50 rounded-lg">
        <div>
          <label className="block text-xs text-zinc-500 mb-1">{t('videoTitle')}</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-500 mb-1">{t('channelName')}</label>
          <input
            type="text"
            value={channelName}
            onChange={(e) => setChannelName(e.target.value)}
            className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>
        <div>
          <label htmlFor="mockup-views" className="block text-xs text-zinc-500 mb-1">{t('viewsLabel')}</label>
          <input
            id="mockup-views"
            inputMode="numeric"
            type="text"
            value={views}
            onChange={(e) => setViews(e.target.value)}
            className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
            placeholder={t('defaultViews')}
          />
        </div>
        <div>
          <label htmlFor="mockup-uploaded-ago" className="block text-xs text-zinc-500 mb-1">{t('uploadedAgoLabel')}</label>
          <input
            id="mockup-uploaded-ago"
            type="text"
            value={uploadedAgo}
            onChange={(e) => setUploadedAgo(e.target.value)}
            className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
            placeholder={t('defaultUploadedAgo')}
          />
        </div>
      </div>

      {/* Device Previews Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mobile Preview */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-zinc-400 text-sm font-medium">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            {t('mobile')}
          </div>
          <div className="bg-zinc-950 rounded-xl p-3 border border-zinc-800">
            <div className="relative w-full aspect-video rounded-lg overflow-hidden mb-3">
              <Image src={thumbnailUrl} alt={t('thumbnailAlt')} fill className="object-cover" unoptimized />
              <div className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-black/80 rounded text-white text-xs font-medium">12:34</div>
            </div>
            <div className="flex gap-3">
              <div className="w-9 h-9 bg-zinc-700 rounded-full flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <h3 className="text-white font-medium text-sm line-clamp-2 mb-1">{title}</h3>
                <p className="text-zinc-500 text-xs" data-testid="mockup-meta-mobile">
                  {[channelName, metaLine].filter(Boolean).join(' • ')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Preview */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-zinc-400 text-sm font-medium">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            {t('desktop')}
          </div>
          <div className="bg-zinc-950 rounded-xl p-4 border border-zinc-800">
            <div className="flex gap-4">
              <div className="relative w-48 aspect-video flex-shrink-0 rounded-lg overflow-hidden">
                <Image src={thumbnailUrl} alt={t('thumbnailAlt')} fill className="object-cover" unoptimized />
                <div className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-black/80 rounded text-white text-xs font-medium">12:34</div>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-white font-medium text-base line-clamp-2 mb-1">{title}</h3>
                <p className="text-zinc-400 text-xs mb-1" data-testid="mockup-meta-desktop">{metaLine}</p>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-5 h-5 bg-zinc-700 rounded-full" />
                  <span className="text-zinc-400 text-xs">{channelName}</span>
                </div>
                <p className="text-zinc-500 text-xs line-clamp-1">{t('sampleDescription')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Home Feed Grid */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-zinc-400 text-sm font-medium">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          {t('homeFeed')}
        </div>
        <div className="bg-zinc-950 rounded-xl p-4 border border-zinc-800">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={i === 0 ? '' : 'opacity-40'}>
                <div className="relative w-full aspect-video rounded-lg overflow-hidden mb-2">
                  <Image src={thumbnailUrl} alt={t('thumbnailAlt')} fill className="object-cover" unoptimized />
                  <div className="absolute bottom-1 right-1 px-1 py-0.5 bg-black/80 rounded text-white text-[10px] font-medium">12:34</div>
                </div>
                <div className="flex gap-2">
                  <div className="w-7 h-7 bg-zinc-700 rounded-full flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-medium text-xs line-clamp-2 mb-0.5">{i === 0 ? title : t('otherVideo')}</h3>
                    <p className="text-zinc-500 text-[10px]">{i === 0 ? channelName : t('channel')}</p>
                    <p className="text-zinc-500 text-[10px]" data-testid={i === 0 ? 'mockup-meta-feed' : undefined}>
                      {i === 0 ? metaLine : placeholderMeta}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* A/B Comparison Section */}
      <div className="space-y-4 pt-4 border-t border-zinc-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-zinc-300 font-medium">
            <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            {tComparison('title')}
          </div>
        </div>

        {/* Add Comparison Input */}
        <div className="flex gap-2">
          <input
            type="text"
            value={compareUrl}
            onChange={(e) => setCompareUrl(e.target.value)}
            placeholder={tInput('inputPlaceholder')}
            className="flex-1 px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
          <button
            onClick={handleAddComparisonUrl}
            disabled={loadingComparison || !compareUrl.trim()}
            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-zinc-700 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
          >
            {loadingComparison ? '...' : tComparison('addThumbnail')}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleComparisonFileUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
          </button>
        </div>

        {/* Comparison Grid */}
        {comparisons.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Main Thumbnail */}
            <div className="bg-zinc-800/50 rounded-xl p-3 border border-cyan-500/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-cyan-400">{tComparison('mainThumbnail')}</span>
              </div>
              <div className="relative w-full aspect-video rounded-lg overflow-hidden mb-2">
                <Image src={thumbnailUrl} alt={t('mainThumbnailAlt')} fill className="object-cover" unoptimized />
                <div className="absolute bottom-1 right-1 px-1 py-0.5 bg-black/80 rounded text-white text-xs font-medium">12:34</div>
              </div>
              <div className="flex gap-2">
                <div className="w-6 h-6 bg-zinc-700 rounded-full" />
                <div className="flex-1 min-w-0">
                  <p className="text-white text-xs line-clamp-1">{title}</p>
                  <p className="text-zinc-500 text-[10px]">{channelName}</p>
                  <p className="text-zinc-500 text-[10px]">{metaLine}</p>
                </div>
              </div>
            </div>

            {/* Comparison Thumbnails */}
            {comparisons.map((comp, index) => (
              <div key={comp.id} className="bg-zinc-800/50 rounded-xl p-3 border border-zinc-700/50 relative group">
                <button
                  onClick={() => onRemoveComparison(comp.id)}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 hover:bg-red-400 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
                >
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-zinc-400">{comp.label || `${tComparison('thumbnail')} ${index + 2}`}</span>
                </div>
                <div className="relative w-full aspect-video rounded-lg overflow-hidden mb-2">
                  <Image src={getThumbnailUrl(comp)} alt={t('comparisonThumbnailAlt')} fill className="object-cover" unoptimized />
                  <div className="absolute bottom-1 right-1 px-1 py-0.5 bg-black/80 rounded text-white text-xs font-medium">12:34</div>
                </div>
                <div className="flex gap-2">
                  <div className="w-6 h-6 bg-zinc-700 rounded-full" />
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-xs line-clamp-1">{title}</p>
                    <p className="text-zinc-500 text-[10px]">{channelName}</p>
                    <p className="text-zinc-500 text-[10px]">{metaLine}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

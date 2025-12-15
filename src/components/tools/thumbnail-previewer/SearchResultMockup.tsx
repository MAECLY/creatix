'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';

interface SearchResultMockupProps {
  thumbnailUrl: string;
}

export default function SearchResultMockup({ thumbnailUrl }: SearchResultMockupProps) {
  const t = useTranslations('tools.thumbnailPreviewer.mockup');

  const [title, setTitle] = useState('Amazing Video Title That Catches Your Attention');
  const [channelName, setChannelName] = useState('Your Channel Name');
  const [views, setViews] = useState('1.2M');
  const [uploadedAgo, setUploadedAgo] = useState('2 days');

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-zinc-200">{t('title')}</h3>
        <p className="text-sm text-zinc-400 mt-1">{t('subtitle')}</p>
      </div>

      {/* Editable Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-zinc-800/50 rounded-lg">
        <div>
          <label className="block text-xs text-zinc-500 mb-1">
            {t('videoTitle')}
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-500 mb-1">
            {t('channelName')}
          </label>
          <input
            type="text"
            value={channelName}
            onChange={(e) => setChannelName(e.target.value)}
            className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-500 mb-1">
            {t('views')}
          </label>
          <input
            type="text"
            value={views}
            onChange={(e) => setViews(e.target.value)}
            className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
            placeholder="1.2M"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-500 mb-1">
            {t('uploadedAgo')}
          </label>
          <input
            type="text"
            value={uploadedAgo}
            onChange={(e) => setUploadedAgo(e.target.value)}
            className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
            placeholder="2 days"
          />
        </div>
      </div>

      {/* YouTube Search Results Preview */}
      <div className="space-y-4">
        <h4 className="text-md font-medium text-zinc-300">Desktop Search Result</h4>
        <div className="bg-zinc-950 rounded-lg p-4 border border-zinc-800">
          <div className="flex gap-4">
            {/* Thumbnail */}
            <div className="relative w-80 aspect-video flex-shrink-0 rounded-lg overflow-hidden">
              <Image
                src={thumbnailUrl}
                alt="Thumbnail preview"
                fill
                className="object-cover"
                unoptimized
              />
              {/* Duration badge */}
              <div className="absolute bottom-1 right-1 px-1 py-0.5 bg-black/80 rounded text-white text-xs font-medium">
                12:34
              </div>
            </div>
            {/* Info */}
            <div className="flex-1 min-w-0">
              <h3 className="text-white font-medium text-lg line-clamp-2 mb-1">
                {title}
              </h3>
              <p className="text-zinc-400 text-sm mb-2">
                {views} {t('views')} • {uploadedAgo} {t('uploadedAgo')}
              </p>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 bg-zinc-700 rounded-full" />
                <span className="text-zinc-400 text-sm">{channelName}</span>
              </div>
              <p className="text-zinc-500 text-sm line-clamp-2">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                Sed do eiusmod tempor incididunt ut labore...
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Search Result */}
      <div className="space-y-4">
        <h4 className="text-md font-medium text-zinc-300">Mobile Search Result</h4>
        <div className="max-w-sm bg-zinc-950 rounded-lg p-3 border border-zinc-800">
          {/* Thumbnail */}
          <div className="relative w-full aspect-video rounded-lg overflow-hidden mb-3">
            <Image
              src={thumbnailUrl}
              alt="Thumbnail preview"
              fill
              className="object-cover"
              unoptimized
            />
            {/* Duration badge */}
            <div className="absolute bottom-1 right-1 px-1 py-0.5 bg-black/80 rounded text-white text-xs font-medium">
              12:34
            </div>
          </div>
          {/* Info */}
          <div className="flex gap-3">
            <div className="w-9 h-9 bg-zinc-700 rounded-full flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <h3 className="text-white font-medium text-sm line-clamp-2 mb-1">
                {title}
              </h3>
              <p className="text-zinc-500 text-xs">
                {channelName} • {views} {t('views')} • {uploadedAgo}
              </p>
            </div>
            <button className="text-zinc-500 self-start">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Home Feed Preview */}
      <div className="space-y-4">
        <h4 className="text-md font-medium text-zinc-300">Home Feed Grid</h4>
        <div className="bg-zinc-950 rounded-lg p-4 border border-zinc-800">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className={i === 1 ? '' : 'opacity-40'}>
                {/* Thumbnail */}
                <div className="relative w-full aspect-video rounded-lg overflow-hidden mb-2">
                  <Image
                    src={thumbnailUrl}
                    alt="Thumbnail preview"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                  <div className="absolute bottom-1 right-1 px-1 py-0.5 bg-black/80 rounded text-white text-xs font-medium">
                    12:34
                  </div>
                </div>
                {/* Info */}
                <div className="flex gap-3">
                  <div className="w-9 h-9 bg-zinc-700 rounded-full flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-medium text-sm line-clamp-2 mb-1">
                      {i === 1 ? title : 'Other Video Title'}
                    </h3>
                    <p className="text-zinc-500 text-xs">
                      {i === 1 ? channelName : 'Other Channel'}
                    </p>
                    <p className="text-zinc-500 text-xs">
                      {i === 1 ? `${views} ${t('views')}` : '500K views'} • {i === 1 ? uploadedAgo : '1 week'} ago
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

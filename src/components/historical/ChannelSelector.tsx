'use client';

import { useTranslations } from 'next-intl';
import { ChevronDown, Loader2 } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface ChannelOption {
  channel_id: string;
  channel_title: string;
  channel_thumbnail: string;
}

interface ChannelSelectorProps {
  channels: ChannelOption[];
  selectedChannel: string | null;
  onSelect: (channelId: string) => void;
  loading?: boolean;
}

export default function ChannelSelector({
  channels,
  selectedChannel,
  onSelect,
  loading = false,
}: ChannelSelectorProps) {
  const t = useTranslations('historical');
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedChannelInfo = channels.find((c) => c.channel_id === selectedChannel);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center gap-3 p-4 bg-zinc-800/50 rounded-xl border border-zinc-700">
        <Loader2 className="w-5 h-5 text-zinc-400 animate-spin" />
        <span className="text-zinc-400">{t('loadingChannels')}</span>
      </div>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <label className="block text-sm font-medium text-zinc-400 mb-2">
        {t('selectChannel')}
      </label>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 bg-zinc-800 hover:bg-zinc-700/80 rounded-xl border border-zinc-700 transition-colors"
      >
        {selectedChannelInfo ? (
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selectedChannelInfo.channel_thumbnail}
              alt={selectedChannelInfo.channel_title}
              className="w-8 h-8 rounded-full"
            />
            <span className="text-zinc-100">{selectedChannelInfo.channel_title}</span>
          </div>
        ) : (
          <span className="text-zinc-500">{t('selectChannelPlaceholder')}</span>
        )}
        <ChevronDown
          className={`w-5 h-5 text-zinc-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && channels.length > 0 && (
        <div className="absolute z-10 w-full mt-2 bg-zinc-800 rounded-xl border border-zinc-700 shadow-xl overflow-hidden">
          <div className="max-h-64 overflow-y-auto">
            {channels.map((channel) => (
              <button
                key={channel.channel_id}
                onClick={() => {
                  onSelect(channel.channel_id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3 p-3 hover:bg-zinc-700 transition-colors ${
                  selectedChannel === channel.channel_id ? 'bg-zinc-700/50' : ''
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={channel.channel_thumbnail}
                  alt={channel.channel_title}
                  className="w-8 h-8 rounded-full"
                />
                <span className="text-zinc-100 text-left truncate">
                  {channel.channel_title}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

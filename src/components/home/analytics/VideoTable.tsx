'use client';

import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { YouTubeVideo, formatDuration } from '@/lib/youtube';
import { format } from 'date-fns';
import { useLocaleFormat } from '@/hooks/useLocaleFormat';

interface VideoTableProps {
  videos: YouTubeVideo[];
}

type SortKey = 'publishedAt' | 'viewCount' | 'durationSeconds' | 'title';
type SortOrder = 'asc' | 'desc';

function SortIcon({ active, order }: { active: boolean; order: SortOrder }) {
  return (
    <span className={`ml-1 ${active ? 'text-cyan-400' : 'text-zinc-600'}`}>
      {active ? (order === 'asc' ? '↑' : '↓') : '↕'}
    </span>
  );
}

export default function VideoTable({ videos }: VideoTableProps) {
  const t = useTranslations('table');
  const { formatNumber, dateLocale } = useLocaleFormat();
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('publishedAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const filteredAndSortedVideos = useMemo(() => {
    let result = [...videos];

    // Filter by search
    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter((v) => v.title.toLowerCase().includes(searchLower));
    }

    // Sort
    result.sort((a, b) => {
      let comparison = 0;
      switch (sortKey) {
        case 'publishedAt':
          comparison = new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime();
          break;
        case 'viewCount':
          comparison = a.viewCount - b.viewCount;
          break;
        case 'durationSeconds':
          comparison = a.durationSeconds - b.durationSeconds;
          break;
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [videos, search, sortKey, sortOrder]);

  const paginatedVideos = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedVideos.slice(start, start + itemsPerPage);
  }, [filteredAndSortedVideos, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedVideos.length / itemsPerPage);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('desc');
    }
    setCurrentPage(1);
  };

  return (
    <div className="bg-zinc-800/50 rounded-2xl border border-zinc-700/50 overflow-hidden">
      {/* Header with search */}
      <div className="p-3 sm:p-4 border-b border-zinc-700/50">
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center justify-between">
          <h3 className="text-base sm:text-lg font-semibold text-zinc-200">
            {t('allVideos', { count: filteredAndSortedVideos.length })}
          </h3>
          <input
            type="text"
            placeholder={t('searchByTitle')}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full sm:w-64 px-3 sm:px-4 py-2 bg-zinc-700 border border-zinc-600 rounded-lg text-sm text-zinc-200 placeholder-zinc-400 focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Mobile Sort Options */}
        <div className="flex md:hidden flex-wrap gap-2 mt-3">
          <span className="text-xs text-zinc-400">{t('sortBy')}</span>
          {[
            { key: 'publishedAt' as SortKey, label: t('date') },
            { key: 'viewCount' as SortKey, label: t('views') },
            { key: 'durationSeconds' as SortKey, label: t('duration') },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => handleSort(item.key)}
              className={`px-2 py-1 text-xs rounded ${
                sortKey === item.key
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                  : 'bg-zinc-700 text-zinc-400 border border-zinc-600'
              }`}
            >
              {item.label}
              {sortKey === item.key && (sortOrder === 'asc' ? ' ↑' : ' ↓')}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-zinc-900/50">
              <th className="px-4 py-3 text-left text-sm font-medium text-zinc-400">#</th>
              <th
                className="px-4 py-3 text-left text-sm font-medium text-zinc-400 cursor-pointer hover:text-zinc-200"
                onClick={() => handleSort('title')}
              >
                {t('title')}
                <SortIcon active={sortKey === 'title'} order={sortOrder} />
              </th>
              <th
                className="px-4 py-3 text-right text-sm font-medium text-zinc-400 cursor-pointer hover:text-zinc-200"
                onClick={() => handleSort('viewCount')}
              >
                {t('views')}
                <SortIcon active={sortKey === 'viewCount'} order={sortOrder} />
              </th>
              <th
                className="px-4 py-3 text-right text-sm font-medium text-zinc-400 cursor-pointer hover:text-zinc-200"
                onClick={() => handleSort('durationSeconds')}
              >
                {t('duration')}
                <SortIcon active={sortKey === 'durationSeconds'} order={sortOrder} />
              </th>
              <th
                className="px-4 py-3 text-right text-sm font-medium text-zinc-400 cursor-pointer hover:text-zinc-200"
                onClick={() => handleSort('publishedAt')}
              >
                {t('date')}
                <SortIcon active={sortKey === 'publishedAt'} order={sortOrder} />
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedVideos.map((video, index) => (
              <tr
                key={video.id}
                className="border-t border-zinc-700/30 hover:bg-zinc-700/30 transition-colors"
              >
                <td className="px-4 py-3 text-sm text-zinc-500">
                  {(currentPage - 1) * itemsPerPage + index + 1}
                </td>
                <td className="px-4 py-3">
                  <a
                    href={`https://youtube.com/watch?v=${video.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-zinc-200 hover:text-cyan-400 transition-colors line-clamp-2"
                  >
                    {video.title}
                  </a>
                </td>
                <td className="px-4 py-3 text-right text-sm text-cyan-400 font-medium">
                  {formatNumber(video.viewCount)}
                </td>
                <td className="px-4 py-3 text-right text-sm text-zinc-400">
                  {formatDuration(video.durationSeconds)}
                </td>
                <td className="px-4 py-3 text-right text-sm text-zinc-400">
                  {format(new Date(video.publishedAt), 'dd MMM yyyy', { locale: dateLocale })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden divide-y divide-zinc-700/30">
        {paginatedVideos.map((video, index) => (
          <div key={video.id} className="p-3 hover:bg-zinc-700/20 transition-colors">
            <div className="flex items-start gap-3">
              <span className="text-xs text-zinc-500 font-medium min-w-[24px]">
                {(currentPage - 1) * itemsPerPage + index + 1}
              </span>
              <div className="flex-1 min-w-0">
                <a
                  href={`https://youtube.com/watch?v=${video.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-zinc-200 hover:text-cyan-400 transition-colors line-clamp-2 font-medium"
                >
                  {video.title}
                </a>
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs">
                  <span className="text-cyan-400 font-medium">
                    {t('viewsCount', { views: formatNumber(video.viewCount) })}
                  </span>
                  <span className="text-zinc-400">
                    {formatDuration(video.durationSeconds)}
                  </span>
                  <span className="text-zinc-500">
                    {format(new Date(video.publishedAt), 'dd MMM yyyy', { locale: dateLocale })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="p-3 sm:p-4 border-t border-zinc-700/50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-zinc-400 text-center sm:text-left">
            {t('pageRange', {
              start: (currentPage - 1) * itemsPerPage + 1,
              end: Math.min(currentPage * itemsPerPage, filteredAndSortedVideos.length),
              total: filteredAndSortedVideos.length,
            })}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 bg-zinc-700 rounded text-xs sm:text-sm text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-600 transition-colors"
            >
              {t('prev')}
            </button>
            <span className="px-3 py-1.5 text-xs sm:text-sm text-zinc-400">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 bg-zinc-700 rounded text-xs sm:text-sm text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-600 transition-colors"
            >
              {t('next')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { TagEffectiveness } from '@/types/tags';

interface TagEffectivenessTableProps {
  tags: TagEffectiveness[];
}

type SortKey = 'tag' | 'usageCount' | 'viewsPerUse';
type SortOrder = 'asc' | 'desc';

// Extracted outside to avoid creating component during render
function SortIcon({
  columnKey,
  sortKey,
  sortOrder,
}: {
  columnKey: SortKey;
  sortKey: SortKey;
  sortOrder: SortOrder;
}) {
  if (sortKey !== columnKey) {
    return (
      <svg className="w-4 h-4 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
      </svg>
    );
  }
  return sortOrder === 'asc' ? (
    <svg className="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
    </svg>
  ) : (
    <svg className="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  );
}

export function TagEffectivenessTable({ tags }: TagEffectivenessTableProps) {
  const t = useTranslations('tools.tagsExtractor');
  const [sortKey, setSortKey] = useState<SortKey>('viewsPerUse');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toLocaleString();
  };

  const sortedTags = [...tags].sort((a, b) => {
    let comparison = 0;
    switch (sortKey) {
      case 'tag':
        comparison = a.tag.localeCompare(b.tag);
        break;
      case 'usageCount':
        comparison = a.usageCount - b.usageCount;
        break;
      case 'viewsPerUse':
        comparison = a.viewsPerUse - b.viewsPerUse;
        break;
    }
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const totalPages = Math.ceil(sortedTags.length / itemsPerPage);
  const paginatedTags = sortedTags.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('desc');
    }
    setCurrentPage(1);
  };

  if (tags.length === 0) {
    return (
      <div className="p-6 text-center text-zinc-500">
        {t('noEffectivenessData')}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-zinc-700">
              <th className="text-left py-3 px-4">
                <button
                  onClick={() => handleSort('tag')}
                  className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
                >
                  {t('effectiveness.tag')}
                  <SortIcon columnKey="tag" sortKey={sortKey} sortOrder={sortOrder} />
                </button>
              </th>
              <th className="text-right py-3 px-4">
                <button
                  onClick={() => handleSort('usageCount')}
                  className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors ml-auto"
                >
                  {t('effectiveness.usageCount')}
                  <SortIcon columnKey="usageCount" sortKey={sortKey} sortOrder={sortOrder} />
                </button>
              </th>
              <th className="text-right py-3 px-4">
                <button
                  onClick={() => handleSort('viewsPerUse')}
                  className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors ml-auto"
                >
                  {t('effectiveness.avgViews')}
                  <SortIcon columnKey="viewsPerUse" sortKey={sortKey} sortOrder={sortOrder} />
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedTags.map((tag, index) => {
              const rank = (currentPage - 1) * itemsPerPage + index + 1;
              const isTopPerformer = rank <= 3 && sortKey === 'viewsPerUse' && sortOrder === 'desc';

              return (
                <tr
                  key={tag.tag}
                  className="border-b border-zinc-800 hover:bg-zinc-800/50 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      {isTopPerformer && (
                        <span className={`w-5 h-5 flex items-center justify-center rounded-full text-xs font-bold ${
                          rank === 1
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : rank === 2
                            ? 'bg-zinc-400/20 text-zinc-300'
                            : 'bg-amber-700/20 text-amber-600'
                        }`}>
                          {rank}
                        </span>
                      )}
                      <span className="text-white">{tag.tag}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right text-zinc-400">
                    {tag.usageCount}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className={isTopPerformer ? 'text-cyan-400 font-medium' : 'text-zinc-300'}>
                      {formatNumber(tag.viewsPerUse)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-zinc-500">
            {t('showing')} {(currentPage - 1) * itemsPerPage + 1}-
            {Math.min(currentPage * itemsPerPage, sortedTags.length)} {t('of')}{' '}
            {sortedTags.length}
          </p>
          <div className="flex gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

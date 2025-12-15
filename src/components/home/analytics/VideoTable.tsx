'use client';

import { useState, useMemo } from 'react';
import { YouTubeVideo, formatNumber, formatDuration } from '@/lib/youtube';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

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
      <div className="p-4 border-b border-zinc-700/50">
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <h3 className="text-lg font-semibold text-zinc-200">
            Todos los Videos ({filteredAndSortedVideos.length})
          </h3>
          <input
            type="text"
            placeholder="Buscar por titulo..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full sm:w-64 px-4 py-2 bg-zinc-700 border border-zinc-600 rounded-lg text-zinc-200 placeholder-zinc-400 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-zinc-900/50">
              <th className="px-4 py-3 text-left text-sm font-medium text-zinc-400">#</th>
              <th
                className="px-4 py-3 text-left text-sm font-medium text-zinc-400 cursor-pointer hover:text-zinc-200"
                onClick={() => handleSort('title')}
              >
                Titulo
                <SortIcon active={sortKey === 'title'} order={sortOrder} />
              </th>
              <th
                className="px-4 py-3 text-right text-sm font-medium text-zinc-400 cursor-pointer hover:text-zinc-200"
                onClick={() => handleSort('viewCount')}
              >
                Vistas
                <SortIcon active={sortKey === 'viewCount'} order={sortOrder} />
              </th>
              <th
                className="px-4 py-3 text-right text-sm font-medium text-zinc-400 cursor-pointer hover:text-zinc-200"
                onClick={() => handleSort('durationSeconds')}
              >
                Duracion
                <SortIcon active={sortKey === 'durationSeconds'} order={sortOrder} />
              </th>
              <th
                className="px-4 py-3 text-right text-sm font-medium text-zinc-400 cursor-pointer hover:text-zinc-200"
                onClick={() => handleSort('publishedAt')}
              >
                Fecha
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
                  {format(new Date(video.publishedAt), 'dd MMM yyyy', { locale: es })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="p-4 border-t border-zinc-700/50 flex items-center justify-between">
          <p className="text-sm text-zinc-400">
            Mostrando {(currentPage - 1) * itemsPerPage + 1} -{' '}
            {Math.min(currentPage * itemsPerPage, filteredAndSortedVideos.length)} de{' '}
            {filteredAndSortedVideos.length}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 bg-zinc-700 rounded text-sm text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-600"
            >
              Anterior
            </button>
            <span className="px-3 py-1 text-sm text-zinc-400">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 bg-zinc-700 rounded text-sm text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-600"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

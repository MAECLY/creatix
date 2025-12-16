'use client';

import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { useTranslations } from 'next-intl';
import { Type, Hash, Smile, LetterText, Sparkles } from 'lucide-react';
import { EnhancedChannelData, CHANNEL_COLORS } from '@/types/compare';

interface TitleAnalysisProps {
  channels: EnhancedChannelData[];
}

export default function TitleAnalysis({ channels }: TitleAnalysisProps) {
  const t = useTranslations('comparePage.titleAnalysis');
  // Prepare title length comparison data
  const titleLengthData = channels.map((ch, i) => ({
    name: ch.title.length > 12 ? ch.title.substring(0, 12) + '...' : ch.title,
    value: ch.titlePatterns.avgLength,
    color: CHANNEL_COLORS[i % CHANNEL_COLORS.length],
  }));

  // Prepare pattern comparison data
  const patternData = [
    {
      pattern: t('emojis'),
      patternKey: 'emojis',
      ...Object.fromEntries(
        channels.map((ch, i) => [`ch${i}`, ch.titlePatterns.hasEmoji])
      ),
    },
    {
      pattern: t('numbers'),
      patternKey: 'numbers',
      ...Object.fromEntries(
        channels.map((ch, i) => [`ch${i}`, ch.titlePatterns.hasNumbers])
      ),
    },
    {
      pattern: t('allCaps'),
      patternKey: 'allCaps',
      ...Object.fromEntries(
        channels.map((ch, i) => [`ch${i}`, ch.titlePatterns.hasAllCaps])
      ),
    },
  ];

  const getPatternIcon = (patternKey: string) => {
    switch (patternKey) {
      case 'emojis':
        return <Smile className="w-4 h-4 text-yellow-400" />;
      case 'numbers':
        return <Hash className="w-4 h-4 text-blue-400" />;
      case 'allCaps':
        return <LetterText className="w-4 h-4 text-red-400" />;
      default:
        return <Type className="w-4 h-4 text-zinc-400" />;
    }
  };

  const getPatternDescription = (patternKey: string) => {
    switch (patternKey) {
      case 'emojis':
        return t('emojisTip');
      case 'numbers':
        return t('numbersTip');
      case 'allCaps':
        return t('capsTip');
      default:
        return '';
    }
  };

  return (
    <div className="bg-zinc-800/50 rounded-2xl border border-zinc-700/50 overflow-hidden">
      <div className="p-5 border-b border-zinc-700/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center">
            <Type className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold text-zinc-100">{t('title')}</h3>
              <span className="text-xs bg-violet-500/20 text-violet-300 px-2 py-0.5 rounded-full">PRO</span>
            </div>
            <p className="text-sm text-zinc-400">{t('subtitle')}</p>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {/* Title Length Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-zinc-900/30 rounded-xl p-4">
            <h4 className="text-sm font-medium text-zinc-300 mb-4">{t('avgTitleLength')}</h4>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={titleLengthData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                <XAxis
                  type="number"
                  tick={{ fill: '#a1a1aa', fontSize: 11 }}
                  domain={[0, 'dataMax + 10']}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fill: '#a1a1aa', fontSize: 11 }}
                  width={80}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#27272a', border: '1px solid #3f3f46' }}
                  labelStyle={{ color: '#f4f4f5' }}
                  formatter={(value) => [`${(value as number).toFixed(0)} ${t('characters')}`, t('avgLength')]}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {titleLengthData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <p className="text-xs text-zinc-500 mt-2">
              {t('optimalLength')}
            </p>
          </div>

          {/* Pattern Usage Comparison */}
          <div className="bg-zinc-900/30 rounded-xl p-4">
            <h4 className="text-sm font-medium text-zinc-300 mb-4">{t('titlePatternUsage')}</h4>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={patternData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                <XAxis dataKey="pattern" tick={{ fill: '#a1a1aa', fontSize: 11 }} />
                <YAxis
                  tick={{ fill: '#a1a1aa', fontSize: 11 }}
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#27272a', border: '1px solid #3f3f46' }}
                  labelStyle={{ color: '#f4f4f5' }}
                  formatter={(value) => [`${(value as number).toFixed(1)}%`, t('usage')]}
                />
                {channels.map((ch, i) => (
                  <Bar
                    key={ch.id}
                    dataKey={`ch${i}`}
                    name={ch.title.length > 10 ? ch.title.substring(0, 10) + '...' : ch.title}
                    fill={CHANNEL_COLORS[i % CHANNEL_COLORS.length]}
                    radius={[4, 4, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pattern Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {patternData.map((pattern) => (
            <motion.div
              key={pattern.patternKey}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-zinc-900/30 rounded-xl p-4"
            >
              <div className="flex items-center gap-2 mb-3">
                {getPatternIcon(pattern.patternKey)}
                <span className="text-sm font-medium text-zinc-200">{pattern.pattern}</span>
              </div>
              <div className="space-y-2">
                {channels.map((ch, i) => (
                  <div key={ch.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: CHANNEL_COLORS[i % CHANNEL_COLORS.length] }}
                      />
                      <span className="text-xs text-zinc-400 truncate max-w-[100px]">
                        {ch.title}
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-zinc-100">
                      {(Number(pattern[`ch${i}` as keyof typeof pattern]) || 0).toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-zinc-500 mt-3">{getPatternDescription(pattern.patternKey)}</p>
            </motion.div>
          ))}
        </div>

        {/* Common Words */}
        <div className="bg-zinc-900/30 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <h4 className="text-sm font-medium text-zinc-300">{t('mostUsedWords')}</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {channels.map((ch, i) => (
              <div key={ch.id} className="space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: CHANNEL_COLORS[i % CHANNEL_COLORS.length] }}
                  />
                  <span className="text-xs font-medium text-zinc-300 truncate">
                    {ch.title}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ch.titlePatterns.commonWords.slice(0, 8).map((word, wi) => (
                    <span
                      key={wi}
                      className="text-xs px-2 py-1 rounded-full bg-zinc-800 text-zinc-300"
                      style={{
                        borderColor: CHANNEL_COLORS[i % CHANNEL_COLORS.length],
                        borderWidth: '1px',
                      }}
                    >
                      {word.word}
                      <span className="text-zinc-500 ml-1">({word.count})</span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Insights */}
        <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-xl p-4 border border-cyan-500/20">
          <h4 className="text-sm font-medium text-zinc-200 mb-2">{t('titleOptimizationTips')}</h4>
          <ul className="space-y-2 text-sm text-zinc-400">
            {channels.length >= 2 && (
              <>
                <li>
                  {titleLengthData.reduce((max, ch) => ch.value > max.value ? ch : max).name}{' '}
                  {t('usesLongestTitles')} ({Math.max(...titleLengthData.map(d => d.value)).toFixed(0)} {t('characters')})
                </li>
                {channels.some(ch => ch.titlePatterns.hasEmoji > 30) && (
                  <li>
                    {t('emojisCtrTip')}
                  </li>
                )}
                {channels.some(ch => ch.titlePatterns.hasNumbers > 30) && (
                  <li>
                    {t('numbersPerformTip')}
                  </li>
                )}
                <li>
                  {t('keepUnder60')}
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}

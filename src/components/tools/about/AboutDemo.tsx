'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Check, Copy, TrendingUp, Users, Eye, Video } from 'lucide-react';

type BadgeType = 'FREE' | 'SUPPORTER' | 'PRO' | 'VIP';

interface AboutDemoProps {
  toolKey: string;
  requiredTier: BadgeType;
  demoTitle: string;
  demoDescription: string;
}

const tierColors: Record<BadgeType, { text: string; bg: string; border: string }> = {
  FREE: {
    text: 'text-emerald-400',
    bg: 'bg-emerald-500/20',
    border: 'border-emerald-500/30',
  },
  SUPPORTER: {
    text: 'text-cyan-400',
    bg: 'bg-cyan-500/20',
    border: 'border-cyan-500/30',
  },
  PRO: {
    text: 'text-purple-400',
    bg: 'bg-purple-500/20',
    border: 'border-purple-500/30',
  },
  VIP: {
    text: 'text-amber-400',
    bg: 'bg-amber-500/20',
    border: 'border-amber-500/30',
  },
};

// Demo: Channel Analyzer - Stats Preview
function DemoChannelAnalyzer({ colors }: { colors: typeof tierColors.FREE }) {
  const stats = [
    { label: 'Videos', value: '1,247', trend: '+12%' },
    { label: 'Total Views', value: '45.2M', trend: '+8%' },
    { label: 'Avg Views', value: '36.2K', trend: '+5%' },
  ];

  const monthlyData = [
    { month: 'Oct', videos: 12, views: '1.2M' },
    { month: 'Nov', videos: 15, views: '1.8M' },
    { month: 'Dec', videos: 18, views: '2.1M' },
  ];

  return (
    <div className="space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-3">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`p-3 rounded-lg ${colors.bg} ${colors.border} border`}
          >
            <p className="text-xs text-zinc-400">{stat.label}</p>
            <p className={`text-lg font-bold ${colors.text}`}>{stat.value}</p>
            <p className="text-xs text-emerald-400">{stat.trend}</p>
          </motion.div>
        ))}
      </div>

      {/* Mini Monthly Table */}
      <div className="bg-zinc-800 rounded-lg overflow-hidden">
        <div className="grid grid-cols-3 gap-2 p-2 bg-zinc-700/50 text-xs text-zinc-400 font-medium">
          <span>Month</span>
          <span className="text-center">Videos</span>
          <span className="text-right">Views</span>
        </div>
        {monthlyData.map((row, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.1 }}
            className="grid grid-cols-3 gap-2 p-2 text-sm border-t border-zinc-700/50"
          >
            <span className="text-zinc-300">{row.month}</span>
            <span className={`text-center ${colors.text}`}>{row.videos}</span>
            <span className="text-right text-zinc-300">{row.views}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// Demo: Ads Analyzer - Ad Score Cards
function DemoAdsAnalyzer({ colors }: { colors: typeof tierColors.SUPPORTER }) {
  const videos = [
    { title: 'Product Review: Best Headphones 2024', score: 92, indicators: ['disclosure', 'brand', 'affiliate'] },
    { title: 'My Morning Routine', score: 15, indicators: [] },
    { title: 'HONEST Review - New iPhone', score: 78, indicators: ['brand', 'review'] },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-red-400';
    if (score >= 40) return 'text-yellow-400';
    return 'text-green-400';
  };

  const getScoreBg = (score: number) => {
    if (score >= 70) return 'bg-red-500/20';
    if (score >= 40) return 'bg-yellow-500/20';
    return 'bg-green-500/20';
  };

  return (
    <div className="space-y-3">
      {videos.map((video, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.15 }}
          className="p-4 bg-zinc-800 rounded-lg flex items-center gap-4"
        >
          <div className={`w-14 h-14 rounded-lg ${getScoreBg(video.score)} flex items-center justify-center shrink-0`}>
            <span className={`text-xl font-bold ${getScoreColor(video.score)}`}>{video.score}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-zinc-200 text-sm font-medium truncate">{video.title}</p>
            <div className="flex gap-1.5 mt-1.5 flex-wrap">
              {video.indicators.length > 0 ? (
                video.indicators.map((ind) => (
                  <span key={ind} className={`text-xs px-2 py-0.5 rounded ${colors.bg} ${colors.text}`}>
                    {ind}
                  </span>
                ))
              ) : (
                <span className="text-xs text-zinc-500">No ads detected</span>
              )}
            </div>
          </div>
          <div className={`px-2 py-1 rounded text-xs font-medium ${video.score >= 70 ? 'bg-red-500/20 text-red-400' : video.score >= 40 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-green-500/20 text-green-400'}`}>
            {video.score >= 70 ? 'Likely Paid' : video.score >= 40 ? 'Possible' : 'Organic'}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// Demo: Thumbnail Previewer - Search mockup
function DemoSearchMockup() {
  const [title, setTitle] = useState('10 Tips to Grow Your YouTube Channel Fast');

  return (
    <div className="space-y-4">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-500"
        placeholder="Edit title..."
      />
      <div className="bg-zinc-800 rounded-lg p-4 flex gap-4">
        <div className="w-40 h-24 bg-gradient-to-br from-red-500 to-pink-600 rounded-lg flex items-center justify-center">
          <Play className="w-10 h-10 text-white" />
        </div>
        <div className="flex-1">
          <h4 className="text-white font-medium line-clamp-2 mb-1">{title}</h4>
          <p className="text-zinc-500 text-sm">YT Creator • 125K views • 2 days ago</p>
        </div>
      </div>
    </div>
  );
}

// Demo: Trending Thumbnails - Grid
function DemoTrendingGrid({ colors }: { colors: typeof tierColors.SUPPORTER }) {
  const thumbnails = [
    { category: 'Gaming', views: '1.2M' },
    { category: 'Music', views: '5.4M' },
    { category: 'Tech', views: '890K' },
    { category: 'Vlogs', views: '2.1M' },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {thumbnails.map((thumb, i) => (
        <motion.div
          key={i}
          whileHover={{ scale: 1.03 }}
          className="relative group cursor-pointer"
        >
          <div
            className={`aspect-video rounded-lg ${
              i === 0
                ? 'bg-gradient-to-br from-purple-600 to-blue-600'
                : i === 1
                  ? 'bg-gradient-to-br from-red-500 to-orange-500'
                  : i === 2
                    ? 'bg-gradient-to-br from-green-500 to-emerald-600'
                    : 'bg-gradient-to-br from-pink-500 to-rose-600'
            }`}
          />
          <span
            className={`absolute top-2 right-2 px-2 py-0.5 text-xs font-medium rounded ${colors.bg} ${colors.text}`}
          >
            {thumb.category}
          </span>
          <div className="absolute bottom-2 left-2 flex items-center gap-1 text-white text-xs bg-black/60 px-1.5 py-0.5 rounded">
            <Eye className="w-3 h-3" />
            {thumb.views}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// Demo: Title Generator - Pattern Analysis
function DemoPatternAnalysis() {
  const titles = [
    { text: '10 TIPS to DOUBLE Your Views', patterns: ['number', 'caps'] },
    { text: 'Why I Quit My Job to Be a YouTuber', patterns: ['story'] },
    { text: 'How to Edit Videos FAST! (2024 Tutorial)', patterns: ['howTo', 'year'] },
  ];

  const patternStyles: Record<string, string> = {
    number: 'text-cyan-400 font-bold',
    caps: 'text-yellow-400 font-bold',
    story: 'text-pink-400',
    howTo: 'text-green-400',
    year: 'text-purple-400',
  };

  return (
    <div className="space-y-3">
      {titles.map((item, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
          className="p-3 bg-zinc-800 rounded-lg"
        >
          <p className="text-zinc-300 text-sm">
            {item.text.split(' ').map((word, j) => {
              const isNumber = /^\d+$/.test(word);
              const isCaps = word === word.toUpperCase() && word.length > 2;
              const isYear = /^\(?20\d{2}\)?$/.test(word);
              const style = isNumber
                ? patternStyles.number
                : isCaps
                  ? patternStyles.caps
                  : isYear
                    ? patternStyles.year
                    : '';
              return (
                <span key={j} className={style}>
                  {word}{' '}
                </span>
              );
            })}
          </p>
          <div className="flex gap-2 mt-2">
            {item.patterns.map((p) => (
              <span key={p} className="text-xs px-2 py-0.5 bg-zinc-700 rounded text-zinc-400">
                {p}
              </span>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// Demo: Tags Extractor - Clickable tags
function DemoTagsCloud({ colors }: { colors: typeof tierColors.SUPPORTER }) {
  const [copiedTag, setCopiedTag] = useState<string | null>(null);
  const tags = [
    'youtube tips',
    'grow channel',
    'algorithm',
    'thumbnails',
    'SEO',
    'viral',
    'subscribers',
    'monetization',
  ];

  const handleCopy = (tag: string) => {
    setCopiedTag(tag);
    setTimeout(() => setCopiedTag(null), 1500);
  };

  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <motion.button
          key={tag}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => handleCopy(tag)}
          className={`px-3 py-1.5 rounded-full text-sm transition-all ${
            copiedTag === tag
              ? `${colors.bg} ${colors.text} ${colors.border} border`
              : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
          }`}
        >
          {copiedTag === tag ? (
            <span className="flex items-center gap-1">
              <Check className="w-3 h-3" /> Copied!
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <Copy className="w-3 h-3 opacity-50" /> {tag}
            </span>
          )}
        </motion.button>
      ))}
    </div>
  );
}

// Demo: Revenue Calculator - Mini calculator
function DemoMiniCalculator({ colors }: { colors: typeof tierColors.SUPPORTER }) {
  const [views, setViews] = useState(100000);
  const [country, setCountry] = useState('US');

  const cpmRates: Record<string, number> = { US: 4.5, UK: 3.8, ES: 1.5, MX: 0.8, IN: 0.3 };
  const cpm = cpmRates[country] || 2;
  const revenue = (views / 1000) * cpm;

  return (
    <div className="space-y-4">
      <div>
        <label className="text-sm text-zinc-400 mb-1 block">Monthly Views</label>
        <input
          type="range"
          min="10000"
          max="1000000"
          step="10000"
          value={views}
          onChange={(e) => setViews(Number(e.target.value))}
          className="w-full accent-cyan-500"
        />
        <p className={`text-lg font-medium ${colors.text}`}>{views.toLocaleString()} views</p>
      </div>
      <div>
        <label className="text-sm text-zinc-400 mb-1 block">Primary Audience</label>
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
        >
          <option value="US">United States</option>
          <option value="UK">United Kingdom</option>
          <option value="ES">Spain</option>
          <option value="MX">Mexico</option>
          <option value="IN">India</option>
        </select>
      </div>
      <div className={`p-4 rounded-lg ${colors.bg} ${colors.border} border`}>
        <p className="text-zinc-400 text-sm">Estimated Monthly Revenue</p>
        <p className={`text-2xl font-bold ${colors.text}`}>
          ${revenue.toFixed(0)} - ${(revenue * 1.5).toFixed(0)}
        </p>
        <p className="text-xs text-zinc-500 mt-1">CPM: ${cpm.toFixed(2)}</p>
      </div>
    </div>
  );
}

// Demo: Comments Analyzer - Sentiment and insights
function DemoCommentsAnalyzer({ colors }: { colors: typeof tierColors.PRO }) {
  const sentimentData = [
    { label: 'Positive', value: 68, color: 'bg-green-500' },
    { label: 'Neutral', value: 22, color: 'bg-yellow-500' },
    { label: 'Negative', value: 10, color: 'bg-red-500' },
  ];

  const insights = [
    { icon: '❤️', label: 'Top Emotion', value: 'Love' },
    { icon: '🌍', label: 'Languages', value: '5 detected' },
    { icon: '🛡️', label: 'Spam', value: '3% filtered' },
  ];

  const topComments = [
    { text: 'This video changed my perspective completely!', sentiment: 'positive', likes: 234 },
    { text: 'Can you make a follow-up video on this topic?', sentiment: 'neutral', likes: 89 },
  ];

  return (
    <div className="space-y-4">
      {/* Sentiment Bar */}
      <div className="space-y-2">
        <p className="text-sm text-zinc-400">Sentiment Distribution</p>
        <div className="h-4 rounded-full overflow-hidden flex">
          {sentimentData.map((item, i) => (
            <motion.div
              key={i}
              initial={{ width: 0 }}
              animate={{ width: `${item.value}%` }}
              transition={{ delay: i * 0.2, duration: 0.8 }}
              className={`${item.color} h-full`}
            />
          ))}
        </div>
        <div className="flex justify-between text-xs text-zinc-400">
          {sentimentData.map((item) => (
            <span key={item.label} className="flex items-center gap-1">
              <span className={`w-2 h-2 rounded-full ${item.color}`} />
              {item.label} {item.value}%
            </span>
          ))}
        </div>
      </div>

      {/* Quick Insights */}
      <div className="grid grid-cols-3 gap-3">
        {insights.map((insight, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + i * 0.1 }}
            className={`p-3 rounded-lg ${colors.bg} ${colors.border} border text-center`}
          >
            <span className="text-xl">{insight.icon}</span>
            <p className="text-xs text-zinc-400 mt-1">{insight.label}</p>
            <p className={`text-sm font-medium ${colors.text}`}>{insight.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Sample Comments */}
      <div className="space-y-2">
        <p className="text-sm text-zinc-400">Top Comments</p>
        {topComments.map((comment, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8 + i * 0.15 }}
            className={`p-3 rounded-lg border ${
              comment.sentiment === 'positive'
                ? 'bg-green-500/10 border-green-500/30'
                : 'bg-zinc-800 border-zinc-700'
            }`}
          >
            <p className="text-zinc-300 text-sm">{comment.text}</p>
            <div className="flex items-center gap-2 mt-2 text-xs text-zinc-500">
              <span className="flex items-center gap-1">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                </svg>
                {comment.likes}
              </span>
              <span className={`px-1.5 py-0.5 rounded ${
                comment.sentiment === 'positive' ? 'bg-green-500/20 text-green-400' : 'bg-zinc-700 text-zinc-400'
              }`}>
                {comment.sentiment}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// Demo: Description Analyzer - SEO Score
function DemoDescriptionAnalyzer({ colors }: { colors: typeof tierColors.FREE }) {
  const scoreComponents = [
    { label: 'Length', score: 18, max: 20, tip: '450 words' },
    { label: 'Keywords', score: 16, max: 20, tip: '2.3% density' },
    { label: 'Links', score: 12, max: 15, tip: '3 links found' },
    { label: 'Hashtags', score: 8, max: 10, tip: '4 hashtags' },
    { label: 'Timestamps', score: 15, max: 15, tip: '6 chapters' },
    { label: 'CTAs', score: 14, max: 20, tip: 'Subscribe, Like' },
  ];

  const totalScore = scoreComponents.reduce((sum, c) => sum + c.score, 0);
  const maxScore = scoreComponents.reduce((sum, c) => sum + c.max, 0);

  return (
    <div className="space-y-4">
      {/* Main Score */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center p-6 bg-zinc-800 rounded-xl"
      >
        <div className="relative inline-flex items-center justify-center">
          <svg className="w-32 h-32 transform -rotate-90">
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              className="text-zinc-700"
            />
            <motion.circle
              cx="64"
              cy="64"
              r="56"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              className={colors.text}
              initial={{ strokeDasharray: '0 352' }}
              animate={{ strokeDasharray: `${(totalScore / maxScore) * 352} 352` }}
              transition={{ duration: 1, delay: 0.3 }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className={`text-3xl font-bold ${colors.text}`}
            >
              {totalScore}
            </motion.span>
            <span className="text-xs text-zinc-500">/ {maxScore}</span>
          </div>
        </div>
        <p className="mt-2 text-sm text-zinc-400">SEO Score: <span className={colors.text}>Good</span></p>
      </motion.div>

      {/* Score Breakdown */}
      <div className="grid grid-cols-2 gap-3">
        {scoreComponents.map((component, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 + i * 0.1 }}
            className="p-3 bg-zinc-800 rounded-lg"
          >
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-zinc-400">{component.label}</span>
              <span className={`text-xs font-medium ${colors.text}`}>{component.score}/{component.max}</span>
            </div>
            <div className="h-1.5 bg-zinc-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(component.score / component.max) * 100}%` }}
                transition={{ delay: 0.5 + i * 0.1, duration: 0.5 }}
                className={`h-full ${component.score / component.max >= 0.8 ? 'bg-green-500' : component.score / component.max >= 0.5 ? 'bg-yellow-500' : 'bg-red-500'}`}
              />
            </div>
            <p className="text-[10px] text-zinc-500 mt-1">{component.tip}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// Demo: Channel Compare - Mini comparison
function DemoCompareCards() {
  const channels = [
    { name: 'Channel A', subs: 250000, views: 45000000, videos: 320 },
    { name: 'Channel B', subs: 180000, views: 62000000, videos: 580 },
  ];

  const maxSubs = Math.max(...channels.map((c) => c.subs));
  const maxViews = Math.max(...channels.map((c) => c.views));

  return (
    <div className="grid grid-cols-2 gap-4">
      {channels.map((channel, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.2 }}
          className="p-4 bg-zinc-800 rounded-lg"
        >
          <h4 className="text-white font-medium mb-3">{channel.name}</h4>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs text-zinc-400 mb-1">
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" /> Subs
                </span>
                <span>{(channel.subs / 1000).toFixed(0)}K</span>
              </div>
              <div className="h-2 bg-zinc-700 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(channel.subs / maxSubs) * 100}%` }}
                  transition={{ delay: 0.5 + i * 0.2, duration: 0.8 }}
                  className={`h-full ${i === 0 ? 'bg-cyan-500' : 'bg-purple-500'}`}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-zinc-400 mb-1">
                <span className="flex items-center gap-1">
                  <Eye className="w-3 h-3" /> Views
                </span>
                <span>{(channel.views / 1000000).toFixed(0)}M</span>
              </div>
              <div className="h-2 bg-zinc-700 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(channel.views / maxViews) * 100}%` }}
                  transition={{ delay: 0.7 + i * 0.2, duration: 0.8 }}
                  className={`h-full ${i === 0 ? 'bg-cyan-500' : 'bg-purple-500'}`}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-zinc-400 mb-1">
                <span className="flex items-center gap-1">
                  <Video className="w-3 h-3" /> Videos
                </span>
                <span>{channel.videos}</span>
              </div>
              <div className="h-2 bg-zinc-700 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(channel.videos / Math.max(...channels.map((c) => c.videos))) * 100}%` }}
                  transition={{ delay: 0.9 + i * 0.2, duration: 0.8 }}
                  className={`h-full ${i === 0 ? 'bg-cyan-500' : 'bg-purple-500'}`}
                />
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// Main component
export default function AboutDemo({ toolKey, requiredTier, demoTitle, demoDescription }: AboutDemoProps) {
  const colors = tierColors[requiredTier];

  const renderDemo = () => {
    switch (toolKey) {
      case 'channelAnalyzer':
        return <DemoChannelAnalyzer colors={colors} />;
      case 'adsAnalyzer':
        return <DemoAdsAnalyzer colors={colors} />;
      case 'thumbnailPreviewer':
        return <DemoSearchMockup />;
      case 'trendingThumbnails':
        return <DemoTrendingGrid colors={colors} />;
      case 'titleGenerator':
        return <DemoPatternAnalysis />;
      case 'tagsExtractor':
        return <DemoTagsCloud colors={colors} />;
      case 'revenueCalculator':
        return <DemoMiniCalculator colors={colors} />;
      case 'channelCompare':
        return <DemoCompareCards />;
      case 'commentsAnalyzer':
        return <DemoCommentsAnalyzer colors={colors} />;
      case 'descriptionAnalyzer':
        return <DemoDescriptionAnalyzer colors={colors} />;
      default:
        return null;
    }
  };

  return (
    <section className="py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center mb-8"
      >
        <div className={`inline-flex items-center gap-2 px-3 py-1 mb-4 rounded-full ${colors.bg} ${colors.border} border`}>
          <TrendingUp className={`w-4 h-4 ${colors.text}`} />
          <span className={`text-sm font-medium ${colors.text}`}>Demo</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-zinc-100 mb-2">{demoTitle}</h2>
        <p className="text-zinc-400">{demoDescription}</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className={`p-6 bg-zinc-900 rounded-2xl border ${colors.border}`}
      >
        {renderDemo()}
      </motion.div>
    </section>
  );
}

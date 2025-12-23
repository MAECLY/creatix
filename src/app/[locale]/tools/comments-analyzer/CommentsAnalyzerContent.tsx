'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import type { PremiumTier } from '@/lib/kofi';
import type { EnhancedAnalysisResult } from '@/lib/comments-enhanced';

// Tab components
import SentimentTab from '@/components/tools/comments-analyzer/SentimentTab';
import EngagementTab from '@/components/tools/comments-analyzer/EngagementTab';
import TopicsTab from '@/components/tools/comments-analyzer/TopicsTab';
import LanguageTab from '@/components/tools/comments-analyzer/LanguageTab';
import QualityTab from '@/components/tools/comments-analyzer/QualityTab';
import EmojiTab from '@/components/tools/comments-analyzer/EmojiTab';
import ActionCenterTab from '@/components/tools/comments-analyzer/ActionCenterTab';
import TierLockedButton from '@/components/shared/premium/TierLockedButton';
import { Tag, FileText, Search, Image as ImageIcon } from 'lucide-react';
import ExportMenu from '@/components/shared/ExportMenu';
import { exportCommentsCSV, exportCommentsKeywordsCSV, exportTopFansCSV } from '@/lib/export-csv';
import { exportCommentsAnalyzerTxt } from '@/lib/export-txt';
import { exportCommentsAnalyzerPdf } from '@/lib/export-pdf';
import { exportCommentsAnalyzerXlsx } from '@/lib/export-xlsx';
import { useLocale } from 'next-intl';

interface CommentsAnalyzerContentProps {
  hasBasicAccess: boolean;
  hasAdvancedAccess: boolean;
  tier: PremiumTier;
  initialVideoId?: string;
  initialChannelId?: string;
  initialMode?: 'video' | 'channel';
}

type AnalysisMode = 'video' | 'channel';
type TabId = 'sentiment' | 'engagement' | 'topics' | 'language' | 'quality' | 'emoji' | 'actions';

const TABS: { id: TabId; labelKey: string; icon: string; vipOnly: boolean }[] = [
  { id: 'sentiment', labelKey: 'tabs.sentiment', icon: 'heart', vipOnly: false },
  { id: 'engagement', labelKey: 'tabs.engagement', icon: 'trending-up', vipOnly: false },
  { id: 'topics', labelKey: 'tabs.topics', icon: 'hash', vipOnly: true },
  { id: 'language', labelKey: 'tabs.language', icon: 'globe', vipOnly: true },
  { id: 'quality', labelKey: 'tabs.quality', icon: 'shield', vipOnly: true },
  { id: 'emoji', labelKey: 'tabs.emoji', icon: 'smile', vipOnly: true },
  { id: 'actions', labelKey: 'tabs.actions', icon: 'zap', vipOnly: true },
];

export default function CommentsAnalyzerContent({
  hasBasicAccess,
  hasAdvancedAccess,
  tier,
  initialVideoId,
  initialChannelId,
  initialMode,
}: CommentsAnalyzerContentProps) {
  const t = useTranslations('tools.commentsAnalyzer');
  const tExport = useTranslations('premium.export');
  const tAbout = useTranslations('toolsAbout');
  const tConn = useTranslations('toolConnections');
  const locale = useLocale() as 'es' | 'en';

  // Determine PDF tier (pro can export PDF, vip gets thumbnails)
  const pdfTier: 'pro' | 'vip' = hasAdvancedAccess ? 'vip' : 'pro';

  const [mode, setMode] = useState<AnalysisMode>(initialMode || 'video');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EnhancedAnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('sentiment');

  // Extract video/channel ID from URL
  const extractId = useCallback((inputUrl: string, inputMode: AnalysisMode): string | null => {
    try {
      const urlObj = new URL(inputUrl);

      if (inputMode === 'video') {
        // YouTube video URL formats
        if (urlObj.hostname.includes('youtube.com')) {
          return urlObj.searchParams.get('v');
        }
        if (urlObj.hostname === 'youtu.be') {
          return urlObj.pathname.slice(1);
        }
      } else {
        // Channel URL formats
        if (urlObj.pathname.startsWith('/@')) {
          return urlObj.pathname.slice(2); // Handle
        }
        if (urlObj.pathname.startsWith('/channel/')) {
          return urlObj.pathname.split('/')[2]; // Channel ID
        }
        if (urlObj.pathname.startsWith('/c/')) {
          return urlObj.pathname.split('/')[2]; // Custom URL
        }
      }
    } catch {
      // Not a valid URL, might be just an ID
      return inputUrl.trim();
    }
    return null;
  }, []);

  // Fetch analysis
  const fetchAnalysis = useCallback(async () => {
    if (!url.trim()) {
      setError(t('errors.emptyUrl'));
      return;
    }

    const id = extractId(url, mode);
    if (!id) {
      setError(t('errors.invalidUrl'));
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/youtube/comments-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          ...(mode === 'video' ? { videoId: id } : { channelId: id }),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || t('errors.fetchFailed'));
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.unknown'));
    } finally {
      setLoading(false);
    }
  }, [url, mode, extractId, t]);

  // Auto-load if initial params provided
  useEffect(() => {
    if (initialVideoId) {
      setMode('video');
      setUrl(`https://youtube.com/watch?v=${initialVideoId}`);
    } else if (initialChannelId) {
      setMode('channel');
      setUrl(initialChannelId);
    }
  }, [initialVideoId, initialChannelId]);

  // Reset when mode changes
  const handleModeChange = (newMode: AnalysisMode) => {
    setMode(newMode);
    setUrl('');
    setError(null);
    setResult(null);
  };

  const renderTabContent = () => {
    if (!result) return null;

    switch (activeTab) {
      case 'sentiment':
        return <SentimentTab data={result} />;
      case 'engagement':
        return <EngagementTab data={result} />;
      case 'topics':
        return hasAdvancedAccess && result.topics ? (
          <TopicsTab data={result} />
        ) : (
          <VipLockedContent />
        );
      case 'language':
        return hasAdvancedAccess && result.languages ? (
          <LanguageTab data={result} />
        ) : (
          <VipLockedContent />
        );
      case 'quality':
        return hasAdvancedAccess && result.spamAnalysis ? (
          <QualityTab data={result} />
        ) : (
          <VipLockedContent />
        );
      case 'emoji':
        return hasAdvancedAccess && result.emojiAnalysis ? (
          <EmojiTab data={result} />
        ) : (
          <VipLockedContent />
        );
      case 'actions':
        return hasAdvancedAccess && result.actionItems ? (
          <ActionCenterTab data={result} />
        ) : (
          <VipLockedContent />
        );
      default:
        return null;
    }
  };

  // Premium gate
  if (!hasBasicAccess) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center py-16">
          <div className="w-20 h-20 mx-auto mb-6 bg-zinc-800 rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-white mb-4">{t('premiumRequired.title')}</h2>
          <p className="text-zinc-400 mb-8 max-w-md mx-auto">{t('premiumRequired.description')}</p>
          <Link
            href="/support?highlight=pro&tool=commentsAnalyzer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-medium rounded-lg transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
            {t('premiumRequired.cta')}
          </Link>
          <p className="text-zinc-500 text-sm mt-4">
            {t('currentTier')}: <span className="text-zinc-400 capitalize">{tier}</span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white">{t('title')}</h1>
          <span className="px-2 py-1 text-xs font-semibold bg-cyan-500/20 text-cyan-400 rounded">
            PRO+
          </span>
          {hasAdvancedAccess && (
            <span className="px-2 py-1 text-xs font-semibold bg-amber-500/20 text-amber-400 rounded">
              VIP
            </span>
          )}
        </div>
        <p className="text-zinc-400 text-lg">{t('description')}</p>
        <Link
          href="/tools/comments-analyzer/about"
          className="inline-flex items-center gap-1 mt-2 text-sm text-zinc-500 hover:text-cyan-400 transition-colors"
        >
          {tAbout('learnMore')}
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Link>
      </div>

      {/* Input Section */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 mb-8">
        {/* Mode Toggle */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => handleModeChange('video')}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
              mode === 'video'
                ? 'bg-cyan-600 text-white'
                : 'bg-zinc-800 text-zinc-400 hover:text-white'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {t('mode.video')}
            </div>
          </button>
          <button
            onClick={() => handleModeChange('channel')}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
              mode === 'channel'
                ? 'bg-cyan-600 text-white'
                : 'bg-zinc-800 text-zinc-400 hover:text-white'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              {t('mode.channel')}
            </div>
          </button>
        </div>

        {/* URL Input */}
        <div className="flex gap-3">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchAnalysis()}
            placeholder={mode === 'video' ? t('placeholder.video') : t('placeholder.channel')}
            className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
          <button
            onClick={fetchAnalysis}
            disabled={loading || !url.trim()}
            className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 disabled:bg-zinc-700 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            {loading ? (
              <>
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                {t('analyzing')}
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                {t('analyze')}
              </>
            )}
          </button>
        </div>

        {/* Mode Description */}
        <p className="text-zinc-500 text-sm mt-3">
          {mode === 'video' ? t('modeDescription.video') : t('modeDescription.channel')}
        </p>

        {/* Error */}
        {error && (
          <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400">
            {error}
          </div>
        )}
      </div>

      {/* Results */}
      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Summary Card with Export */}
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 mb-6">
              <div className="flex flex-wrap items-center justify-between gap-6">
                <div className="flex flex-wrap items-center gap-6">
                  <div>
                    <p className="text-zinc-500 text-sm">{t('summary.totalComments')}</p>
                    <p className="text-3xl font-bold text-white">{result.totalComments.toLocaleString()}</p>
                  </div>
                  <div className="w-px h-12 bg-zinc-700" />
                  <div>
                    <p className="text-zinc-500 text-sm">{t('summary.overallSentiment')}</p>
                    <p className={`text-2xl font-bold capitalize ${
                      result.overallSentiment === 'positive' ? 'text-green-400' :
                      result.overallSentiment === 'negative' ? 'text-red-400' : 'text-yellow-400'
                    }`}>
                      {t(`sentiment.${result.overallSentiment}`)}
                    </p>
                  </div>
                  <div className="w-px h-12 bg-zinc-700" />
                  <div>
                    <p className="text-zinc-500 text-sm">{t('summary.avgScore')}</p>
                    <p className="text-2xl font-bold text-white">{result.averageSentimentScore.toFixed(2)}</p>
                  </div>
                  <div className="w-px h-12 bg-zinc-700" />
                  <div>
                    <p className="text-zinc-500 text-sm">{t('summary.mode')}</p>
                    <p className="text-lg font-medium text-zinc-300 capitalize">{result.mode}</p>
                  </div>
                </div>
                {/* Export Menu */}
                <ExportMenu
                  options={[
                    {
                      id: 'csv-comments',
                      label: tExport('comments'),
                      format: 'csv',
                      action: () => exportCommentsCSV(result),
                    },
                    {
                      id: 'csv-keywords',
                      label: tExport('keywords'),
                      format: 'csv',
                      action: () => exportCommentsKeywordsCSV(result),
                    },
                    {
                      id: 'csv-topfans',
                      label: tExport('topFans'),
                      format: 'csv',
                      action: () => exportTopFansCSV(result),
                    },
                    {
                      id: 'txt-report',
                      label: tExport('fullReport'),
                      format: 'txt',
                      action: () => exportCommentsAnalyzerTxt(result),
                    },
                    {
                      id: 'pdf-report',
                      label: tExport('fullReport'),
                      format: 'pdf',
                      action: async () => {
                        await exportCommentsAnalyzerPdf(result, { tier: pdfTier, locale });
                      },
                    },
                    {
                      id: 'xlsx-full',
                      label: tExport('fullReport'),
                      format: 'xlsx',
                      action: async () => {
                        await exportCommentsAnalyzerXlsx(result, locale);
                      },
                    },
                  ]}
                />
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl overflow-hidden">
              {/* Tab Navigation */}
              <div className="flex overflow-x-auto border-b border-zinc-800">
                {TABS.map((tab) => {
                  const isLocked = tab.vipOnly && !hasAdvancedAccess;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors ${
                        activeTab === tab.id
                          ? 'text-cyan-400 border-b-2 border-cyan-400 bg-cyan-500/5'
                          : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
                      } ${isLocked ? 'opacity-60' : ''}`}
                    >
                      <TabIcon icon={tab.icon} />
                      {t(tab.labelKey)}
                      {isLocked && (
                        <svg className="w-3.5 h-3.5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Tab Content */}
              <div className="p-6">
                {renderTabContent()}
              </div>
            </div>

            {/* Tool Connections */}
            <div className="mt-8 p-6 bg-gradient-to-br from-zinc-900 to-zinc-800 rounded-2xl border border-zinc-700">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                  <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">{tConn('discoverMore')}</h2>
                  <p className="text-sm text-zinc-400">{tConn('discoverMoreDesc')}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Tags Extractor */}
                <TierLockedButton
                  requiredTier="pro"
                  featureName={tConn('extractTags')}
                  featureDescription={tConn('extractTagsDesc')}
                  href={mode === 'video' && result.videoBreakdown?.[0]?.videoId
                    ? `/tools/tags-extractor?v=${result.videoBreakdown[0].videoId}&mode=single`
                    : `/tools/tags-extractor?channel=${encodeURIComponent(url)}`
                  }
                  variant="secondary"
                  icon={<Tag className="w-4 h-4" />}
                  showBadge
                  className="justify-start text-left"
                >
                  {tConn('extractTags')}
                </TierLockedButton>

                {/* Title Generator */}
                <TierLockedButton
                  requiredTier="supporter"
                  featureName={tConn('analyzeTitles')}
                  featureDescription={tConn('analyzeTitlesDesc')}
                  href={`/tools/title-generator?channel=${encodeURIComponent(url)}`}
                  variant="secondary"
                  icon={<FileText className="w-4 h-4" />}
                  showBadge
                  className="justify-start text-left"
                >
                  {tConn('analyzeTitles')}
                </TierLockedButton>

                {/* Thumbnail Previewer */}
                {result.videoBreakdown?.[0]?.videoId && (
                  <TierLockedButton
                    requiredTier="supporter"
                    featureName={tConn('analyzeThumbnail')}
                    featureDescription={tConn('analyzeThumbnailDesc')}
                    href={`/tools/thumbnail-previewer?v=${result.videoBreakdown[0].videoId}`}
                    variant="secondary"
                    icon={<ImageIcon className="w-4 h-4" />}
                    showBadge
                    className="justify-start text-left"
                  >
                    {tConn('analyzeThumbnail')}
                  </TierLockedButton>
                )}

                {/* Ads Analyzer */}
                <TierLockedButton
                  requiredTier="pro"
                  featureName={tConn('findBestVideos')}
                  featureDescription={tConn('findBestVideosDesc')}
                  href={`/tools/ads-analyzer?channel=${encodeURIComponent(url)}&tab=selector`}
                  variant="secondary"
                  icon={<Search className="w-4 h-4" />}
                  showBadge
                  className="justify-start text-left"
                >
                  {tConn('findBestVideos')}
                </TierLockedButton>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Tab Icon Component
function TabIcon({ icon }: { icon: string }) {
  switch (icon) {
    case 'heart':
      return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>;
    case 'trending-up':
      return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>;
    case 'hash':
      return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" /></svg>;
    case 'globe':
      return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
    case 'shield':
      return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>;
    case 'smile':
      return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
    case 'zap':
      return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>;
    default:
      return null;
  }
}

// VIP Locked Content
function VipLockedContent() {
  const t = useTranslations('tools.commentsAnalyzer');

  return (
    <div className="text-center py-12">
      <div className="w-16 h-16 mx-auto mb-4 bg-amber-500/10 rounded-full flex items-center justify-center">
        <svg className="w-8 h-8 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
        </svg>
      </div>
      <h3 className="text-xl font-bold text-white mb-2">{t('vipRequired.title')}</h3>
      <p className="text-zinc-400 mb-6 max-w-sm mx-auto">{t('vipRequired.description')}</p>
      <Link
        href="/support?highlight=vip&tool=commentsAnalyzer"
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-medium rounded-lg transition-all"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
        {t('vipRequired.cta')}
      </Link>
    </div>
  );
}

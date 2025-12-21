/**
 * Spam Detection Utility
 *
 * Detects spam, bot-like, and low-quality comments using heuristics.
 * No external API required.
 */

import emojiRegex from 'emoji-regex';

export interface SpamComment {
  id: string;
  text: string;
  authorDisplayName: string;
  reasons: string[];
  spamScore: number; // 0-100, higher = more likely spam
}

export interface SpamAnalysis {
  totalSpamDetected: number;
  spamPercentage: number;
  spamByType: {
    promotional: number;
    duplicate: number;
    linkSpam: number;
    emojiSpam: number;
    lowQuality: number;
    botLike: number;
  };
  topSpamComments: SpamComment[];
  cleanCommentPercentage: number;
}

interface CommentInput {
  id: string;
  text: string;
  authorDisplayName: string;
  authorProfileImageUrl: string;
  likeCount: number;
  replyCount: number;
  publishedAt: string;
}

// Promotional patterns
const PROMOTIONAL_PATTERNS = [
  /check\s*(out)?\s*my\s*(channel|video|content)/i,
  /sub\s*(scribe)?\s*(to)?\s*my\s*channel/i,
  /subscribe\s*back/i,
  /sub4sub/i,
  /follow\s*me/i,
  /check\s*my\s*bio/i,
  /link\s*in\s*(my)?\s*(bio|description)/i,
  /i\s*make\s*videos\s*(about|on)/i,
  /new\s*video\s*(is)?\s*out/i,
  /watch\s*my\s*(latest|new)/i,
  /plz\s*sub(scribe)?/i,
  /support\s*my\s*channel/i,
];

// Bot-like patterns
const BOT_PATTERNS = [
  /^(first|second|third|\d+(st|nd|rd|th))!?\s*$/i, // "First!" comments
  /^nice\s*video\s*!*$/i,
  /^great\s*video\s*!*$/i,
  /^good\s*video\s*!*$/i,
  /^love\s*(it|this)\s*!*$/i,
  /^amazing\s*!*$/i,
  /^wow\s*!*$/i,
  /^cool\s*!*$/i,
  /^(hi|hey|hello)\s*$/i,
];

// Generic low-quality patterns
const LOW_QUALITY_PATTERNS = [
  /^.{1,5}$/, // Very short comments (1-5 chars)
  /^[!?.\s]+$/, // Only punctuation
  /^(lol|lmao|haha|hehe|ok|yes|no|maybe|idk|k)\s*$/i,
];

/**
 * Detect if comment contains promotional content
 */
function isPromotional(text: string): boolean {
  return PROMOTIONAL_PATTERNS.some(pattern => pattern.test(text));
}

/**
 * Detect if comment appears bot-like
 */
function isBotLike(text: string): boolean {
  return BOT_PATTERNS.some(pattern => pattern.test(text));
}

/**
 * Detect if comment is low quality
 */
function isLowQuality(text: string): boolean {
  return LOW_QUALITY_PATTERNS.some(pattern => pattern.test(text));
}

/**
 * Detect excessive link spam
 */
function hasExcessiveLinks(text: string): boolean {
  const urlPattern = /https?:\/\/\S+/gi;
  const matches = text.match(urlPattern);
  return matches !== null && matches.length > 1;
}

/**
 * Detect excessive emoji spam
 */
function hasExcessiveEmojis(text: string): boolean {
  const regex = emojiRegex();
  const emojis = text.match(regex) || [];
  const emojiCount = emojis.length;
  const textLength = text.replace(regex, '').trim().length;

  // More than 50% emojis
  if (emojiCount > 0 && textLength < emojiCount * 2) {
    return true;
  }

  // More than 10 emojis in a row
  if (emojiCount > 10) {
    return true;
  }

  return false;
}

/**
 * Calculate spam score for a comment
 */
function calculateSpamScore(comment: CommentInput): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = 0;

  const text = comment.text;

  // Promotional content (high spam indicator)
  if (isPromotional(text)) {
    score += 40;
    reasons.push('Promotional content');
  }

  // Excessive links
  if (hasExcessiveLinks(text)) {
    score += 30;
    reasons.push('Excessive links');
  }

  // Bot-like patterns
  if (isBotLike(text)) {
    score += 25;
    reasons.push('Bot-like pattern');
  }

  // Low quality
  if (isLowQuality(text)) {
    score += 20;
    reasons.push('Low quality content');
  }

  // Emoji spam
  if (hasExcessiveEmojis(text)) {
    score += 15;
    reasons.push('Excessive emojis');
  }

  // All caps (shouting)
  if (text === text.toUpperCase() && text.length > 20) {
    score += 10;
    reasons.push('All caps');
  }

  // Very long comment (potential copypasta)
  if (text.length > 2000) {
    score += 10;
    reasons.push('Unusually long');
  }

  // Default avatar (not always indicative, but worth noting)
  if (!comment.authorProfileImageUrl ||
      comment.authorProfileImageUrl.includes('default')) {
    score += 5;
    reasons.push('Default avatar');
  }

  return {
    score: Math.min(100, score),
    reasons,
  };
}

/**
 * Detect duplicate comments
 */
function findDuplicates(comments: CommentInput[]): Set<string> {
  const textCounts: Record<string, string[]> = {};

  comments.forEach(comment => {
    // Normalize text for comparison
    const normalized = comment.text.toLowerCase().trim().replace(/\s+/g, ' ');
    if (normalized.length < 10) return; // Skip very short comments

    if (!textCounts[normalized]) {
      textCounts[normalized] = [];
    }
    textCounts[normalized].push(comment.id);
  });

  const duplicateIds = new Set<string>();

  Object.values(textCounts)
    .filter(ids => ids.length > 1)
    .forEach(ids => {
      // Mark all but the first as duplicates
      ids.slice(1).forEach(id => duplicateIds.add(id));
    });

  return duplicateIds;
}

/**
 * Analyze comments for spam
 */
export function detectSpam(comments: CommentInput[]): SpamAnalysis {
  if (comments.length === 0) {
    return {
      totalSpamDetected: 0,
      spamPercentage: 0,
      spamByType: {
        promotional: 0,
        duplicate: 0,
        linkSpam: 0,
        emojiSpam: 0,
        lowQuality: 0,
        botLike: 0,
      },
      topSpamComments: [],
      cleanCommentPercentage: 100,
    };
  }

  // Find duplicates
  const duplicateIds = findDuplicates(comments);

  const spamByType = {
    promotional: 0,
    duplicate: duplicateIds.size,
    linkSpam: 0,
    emojiSpam: 0,
    lowQuality: 0,
    botLike: 0,
  };

  const spamComments: SpamComment[] = [];

  comments.forEach(comment => {
    const { score, reasons } = calculateSpamScore(comment);

    // Check duplicate
    if (duplicateIds.has(comment.id)) {
      reasons.push('Duplicate comment');
    }

    // Count by type
    if (isPromotional(comment.text)) spamByType.promotional++;
    if (hasExcessiveLinks(comment.text)) spamByType.linkSpam++;
    if (hasExcessiveEmojis(comment.text)) spamByType.emojiSpam++;
    if (isLowQuality(comment.text)) spamByType.lowQuality++;
    if (isBotLike(comment.text)) spamByType.botLike++;

    // Consider spam if score >= 30 or is duplicate
    if (score >= 30 || duplicateIds.has(comment.id)) {
      spamComments.push({
        id: comment.id,
        text: comment.text,
        authorDisplayName: comment.authorDisplayName,
        reasons,
        spamScore: Math.max(score, duplicateIds.has(comment.id) ? 30 : 0),
      });
    }
  });

  // Sort by spam score
  spamComments.sort((a, b) => b.spamScore - a.spamScore);

  const totalSpam = spamComments.length;
  const total = comments.length;

  return {
    totalSpamDetected: totalSpam,
    spamPercentage: Math.round((totalSpam / total) * 100),
    spamByType,
    topSpamComments: spamComments.slice(0, 10),
    cleanCommentPercentage: Math.round(((total - totalSpam) / total) * 100),
  };
}

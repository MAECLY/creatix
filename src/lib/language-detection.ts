/**
 * Language Detection Utility
 *
 * Uses franc to detect languages in comments.
 */

import { franc } from 'franc';

// Language code to name mapping (common languages)
const LANGUAGE_NAMES: Record<string, string> = {
  eng: 'English',
  spa: 'Spanish',
  por: 'Portuguese',
  fra: 'French',
  deu: 'German',
  ita: 'Italian',
  nld: 'Dutch',
  rus: 'Russian',
  jpn: 'Japanese',
  kor: 'Korean',
  zho: 'Chinese',
  ara: 'Arabic',
  hin: 'Hindi',
  tur: 'Turkish',
  pol: 'Polish',
  vie: 'Vietnamese',
  tha: 'Thai',
  ind: 'Indonesian',
  ukr: 'Ukrainian',
  ces: 'Czech',
  ell: 'Greek',
  ron: 'Romanian',
  hun: 'Hungarian',
  swe: 'Swedish',
  nor: 'Norwegian',
  dan: 'Danish',
  fin: 'Finnish',
  heb: 'Hebrew',
  und: 'Unknown',
};

// Region hints based on language
const LANGUAGE_REGIONS: Record<string, string[]> = {
  eng: ['United States', 'United Kingdom', 'Canada', 'Australia'],
  spa: ['Spain', 'Mexico', 'Argentina', 'Colombia'],
  por: ['Brazil', 'Portugal'],
  fra: ['France', 'Canada', 'Belgium'],
  deu: ['Germany', 'Austria', 'Switzerland'],
  ita: ['Italy'],
  rus: ['Russia'],
  jpn: ['Japan'],
  kor: ['South Korea'],
  zho: ['China', 'Taiwan', 'Hong Kong'],
  ara: ['Saudi Arabia', 'UAE', 'Egypt'],
  hin: ['India'],
  tur: ['Turkey'],
  pol: ['Poland'],
  vie: ['Vietnam'],
  tha: ['Thailand'],
  ind: ['Indonesia'],
};

export interface LanguageData {
  code: string;
  name: string;
  count: number;
  percentage: number;
  regions: string[];
}

export interface LanguageResult {
  primaryLanguage: LanguageData;
  allLanguages: LanguageData[];
  multilingualScore: number; // 0-100, higher = more diverse
  regionHints: string[];
}

/**
 * Detect language of a single text
 */
function detectLanguage(text: string): string {
  // Skip very short texts
  if (text.length < 20) {
    return 'und';
  }

  try {
    const langCode = franc(text);
    return langCode || 'und';
  } catch {
    return 'und';
  }
}

/**
 * Analyze languages across all comments
 */
export function detectLanguages(texts: string[]): LanguageResult {
  if (texts.length === 0) {
    return {
      primaryLanguage: {
        code: 'und',
        name: 'Unknown',
        count: 0,
        percentage: 0,
        regions: [],
      },
      allLanguages: [],
      multilingualScore: 0,
      regionHints: [],
    };
  }

  // Detect language for each text
  const langCounts: Record<string, number> = {};

  texts.forEach(text => {
    const lang = detectLanguage(text);
    langCounts[lang] = (langCounts[lang] || 0) + 1;
  });

  // Remove 'und' (unknown) for primary language calculation
  const knownLangCounts = { ...langCounts };
  delete knownLangCounts['und'];

  // Sort languages by count
  const sortedLangs = Object.entries(langCounts)
    .sort(([, a], [, b]) => b - a);

  const total = texts.length;

  // Build language data
  const allLanguages: LanguageData[] = sortedLangs
    .filter(([code]) => code !== 'und')
    .slice(0, 10)
    .map(([code, count]) => ({
      code,
      name: LANGUAGE_NAMES[code] || code,
      count,
      percentage: Math.round((count / total) * 100),
      regions: LANGUAGE_REGIONS[code] || [],
    }));

  // Primary language
  const primaryLangCode = Object.keys(knownLangCounts).length > 0
    ? Object.entries(knownLangCounts).sort(([, a], [, b]) => b - a)[0][0]
    : 'und';

  const primaryLanguage: LanguageData = {
    code: primaryLangCode,
    name: LANGUAGE_NAMES[primaryLangCode] || primaryLangCode,
    count: langCounts[primaryLangCode] || 0,
    percentage: Math.round(((langCounts[primaryLangCode] || 0) / total) * 100),
    regions: LANGUAGE_REGIONS[primaryLangCode] || [],
  };

  // Calculate multilingual score (0-100)
  // Higher score = more language diversity
  const uniqueLangs = Object.keys(knownLangCounts).length;
  const multilingualScore = Math.min(100, Math.round((uniqueLangs / 5) * 100));

  // Collect region hints from top languages
  const regionHints = allLanguages
    .slice(0, 3)
    .flatMap(lang => lang.regions.slice(0, 2))
    .slice(0, 5);

  return {
    primaryLanguage,
    allLanguages,
    multilingualScore,
    regionHints,
  };
}

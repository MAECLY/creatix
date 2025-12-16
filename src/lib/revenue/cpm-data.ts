import type {
  Country,
  NicheMultiplier,
  FormatMultiplier,
  NicheCategory,
} from '@/types/revenue';

// CPM data by country tier (USD per 1000 views)
// Sources: Industry averages, creator reports 2024
export const COUNTRIES: Country[] = [
  // Tier 1 - High CPM ($8-15)
  { code: 'US', name: 'United States', nameEs: 'Estados Unidos', tier: 'tier1', cpmRange: { min: 8, max: 15 } },
  { code: 'CA', name: 'Canada', nameEs: 'Canadá', tier: 'tier1', cpmRange: { min: 7, max: 14 } },
  { code: 'GB', name: 'United Kingdom', nameEs: 'Reino Unido', tier: 'tier1', cpmRange: { min: 7, max: 13 } },
  { code: 'AU', name: 'Australia', nameEs: 'Australia', tier: 'tier1', cpmRange: { min: 7, max: 14 } },
  { code: 'DE', name: 'Germany', nameEs: 'Alemania', tier: 'tier1', cpmRange: { min: 6, max: 12 } },
  { code: 'NO', name: 'Norway', nameEs: 'Noruega', tier: 'tier1', cpmRange: { min: 8, max: 16 } },
  { code: 'SE', name: 'Sweden', nameEs: 'Suecia', tier: 'tier1', cpmRange: { min: 7, max: 14 } },
  { code: 'CH', name: 'Switzerland', nameEs: 'Suiza', tier: 'tier1', cpmRange: { min: 8, max: 16 } },
  { code: 'NL', name: 'Netherlands', nameEs: 'Países Bajos', tier: 'tier1', cpmRange: { min: 6, max: 12 } },
  { code: 'DK', name: 'Denmark', nameEs: 'Dinamarca', tier: 'tier1', cpmRange: { min: 7, max: 13 } },

  // Tier 2 - Medium CPM ($3-7)
  { code: 'FR', name: 'France', nameEs: 'Francia', tier: 'tier2', cpmRange: { min: 4, max: 8 } },
  { code: 'ES', name: 'Spain', nameEs: 'España', tier: 'tier2', cpmRange: { min: 3, max: 6 } },
  { code: 'IT', name: 'Italy', nameEs: 'Italia', tier: 'tier2', cpmRange: { min: 3, max: 7 } },
  { code: 'JP', name: 'Japan', nameEs: 'Japón', tier: 'tier2', cpmRange: { min: 4, max: 8 } },
  { code: 'KR', name: 'South Korea', nameEs: 'Corea del Sur', tier: 'tier2', cpmRange: { min: 3, max: 7 } },
  { code: 'SG', name: 'Singapore', nameEs: 'Singapur', tier: 'tier2', cpmRange: { min: 4, max: 8 } },
  { code: 'NZ', name: 'New Zealand', nameEs: 'Nueva Zelanda', tier: 'tier2', cpmRange: { min: 4, max: 8 } },
  { code: 'IE', name: 'Ireland', nameEs: 'Irlanda', tier: 'tier2', cpmRange: { min: 4, max: 9 } },
  { code: 'BE', name: 'Belgium', nameEs: 'Bélgica', tier: 'tier2', cpmRange: { min: 4, max: 8 } },
  { code: 'AT', name: 'Austria', nameEs: 'Austria', tier: 'tier2', cpmRange: { min: 4, max: 9 } },
  { code: 'PT', name: 'Portugal', nameEs: 'Portugal', tier: 'tier2', cpmRange: { min: 2, max: 5 } },
  { code: 'PL', name: 'Poland', nameEs: 'Polonia', tier: 'tier2', cpmRange: { min: 2, max: 5 } },
  { code: 'CZ', name: 'Czech Republic', nameEs: 'República Checa', tier: 'tier2', cpmRange: { min: 2, max: 5 } },
  { code: 'HU', name: 'Hungary', nameEs: 'Hungría', tier: 'tier2', cpmRange: { min: 2, max: 4 } },

  // Tier 3 - Low CPM ($0.5-2)
  { code: 'MX', name: 'Mexico', nameEs: 'México', tier: 'tier3', cpmRange: { min: 1, max: 3 } },
  { code: 'BR', name: 'Brazil', nameEs: 'Brasil', tier: 'tier3', cpmRange: { min: 0.8, max: 2.5 } },
  { code: 'AR', name: 'Argentina', nameEs: 'Argentina', tier: 'tier3', cpmRange: { min: 0.5, max: 2 } },
  { code: 'CO', name: 'Colombia', nameEs: 'Colombia', tier: 'tier3', cpmRange: { min: 0.5, max: 2 } },
  { code: 'CL', name: 'Chile', nameEs: 'Chile', tier: 'tier3', cpmRange: { min: 0.8, max: 2.5 } },
  { code: 'PE', name: 'Peru', nameEs: 'Perú', tier: 'tier3', cpmRange: { min: 0.5, max: 1.5 } },
  { code: 'IN', name: 'India', nameEs: 'India', tier: 'tier3', cpmRange: { min: 0.3, max: 1.5 } },
  { code: 'ID', name: 'Indonesia', nameEs: 'Indonesia', tier: 'tier3', cpmRange: { min: 0.3, max: 1.2 } },
  { code: 'PH', name: 'Philippines', nameEs: 'Filipinas', tier: 'tier3', cpmRange: { min: 0.3, max: 1 } },
  { code: 'TH', name: 'Thailand', nameEs: 'Tailandia', tier: 'tier3', cpmRange: { min: 0.4, max: 1.5 } },
  { code: 'VN', name: 'Vietnam', nameEs: 'Vietnam', tier: 'tier3', cpmRange: { min: 0.3, max: 1 } },
  { code: 'MY', name: 'Malaysia', nameEs: 'Malasia', tier: 'tier3', cpmRange: { min: 0.5, max: 2 } },
  { code: 'TR', name: 'Turkey', nameEs: 'Turquía', tier: 'tier3', cpmRange: { min: 0.4, max: 1.5 } },
  { code: 'RU', name: 'Russia', nameEs: 'Rusia', tier: 'tier3', cpmRange: { min: 0.3, max: 1.2 } },
  { code: 'UA', name: 'Ukraine', nameEs: 'Ucrania', tier: 'tier3', cpmRange: { min: 0.2, max: 0.8 } },
  { code: 'EG', name: 'Egypt', nameEs: 'Egipto', tier: 'tier3', cpmRange: { min: 0.2, max: 0.8 } },
  { code: 'ZA', name: 'South Africa', nameEs: 'Sudáfrica', tier: 'tier3', cpmRange: { min: 0.5, max: 2 } },
  { code: 'NG', name: 'Nigeria', nameEs: 'Nigeria', tier: 'tier3', cpmRange: { min: 0.2, max: 0.8 } },
];

// Niche multipliers (relative to base CPM)
export const NICHE_MULTIPLIERS: NicheMultiplier[] = [
  { id: 'finance', labelKey: 'finance', multiplier: 2.5 },
  { id: 'business', labelKey: 'business', multiplier: 2.2 },
  { id: 'tech', labelKey: 'tech', multiplier: 1.8 },
  { id: 'education', labelKey: 'education', multiplier: 1.5 },
  { id: 'health', labelKey: 'health', multiplier: 1.4 },
  { id: 'travel', labelKey: 'travel', multiplier: 1.2 },
  { id: 'food', labelKey: 'food', multiplier: 1.0 },
  { id: 'lifestyle', labelKey: 'lifestyle', multiplier: 0.9 },
  { id: 'sports', labelKey: 'sports', multiplier: 0.85 },
  { id: 'news', labelKey: 'news', multiplier: 0.8 },
  { id: 'gaming', labelKey: 'gaming', multiplier: 0.75 },
  { id: 'entertainment', labelKey: 'entertainment', multiplier: 0.7 },
  { id: 'music', labelKey: 'music', multiplier: 0.6 },
  { id: 'other', labelKey: 'other', multiplier: 0.8 },
];

// Content format multipliers
export const FORMAT_MULTIPLIERS: FormatMultiplier[] = [
  {
    id: 'shorts',
    labelKey: 'shorts',
    multiplier: 0.05, // Shorts have very low RPM
    description: 'formatDescShorts',
  },
  {
    id: 'regular',
    labelKey: 'regular',
    multiplier: 1.0, // Base RPM (8-20 min videos)
    description: 'formatDescRegular',
  },
  {
    id: 'long',
    labelKey: 'long',
    multiplier: 1.3, // 20+ min videos can have mid-rolls
    description: 'formatDescLong',
  },
];

// Helper functions
export function getCountryByCode(code: string): Country | undefined {
  return COUNTRIES.find((c) => c.code === code);
}

export function getCountriesByTier(tier: Country['tier']): Country[] {
  return COUNTRIES.filter((c) => c.tier === tier);
}

export function getNicheMultiplier(niche: NicheCategory): number {
  return NICHE_MULTIPLIERS.find((n) => n.id === niche)?.multiplier ?? 0.8;
}

export function getFormatMultiplier(format: FormatMultiplier['id']): number {
  return FORMAT_MULTIPLIERS.find((f) => f.id === format)?.multiplier ?? 1.0;
}

// Base CPM for calculations (average of tier 2)
export const BASE_CPM = 4.0;

/**
 * Who makes Creatix: the person, the studio and its other products.
 * Brand files in /public/brand come from the MAECLY kit (maecly.com/en/brand)
 * and from miguel.maecly.com. Do not redraw or recolour them.
 */
export const PORTFOLIO_URL = 'https://miguel.maecly.com';
export const STUDIO_URL = 'https://maecly.com';

export const MAKER_LINKS = [
  { key: 'portfolio', label: 'miguel.maecly.com', href: PORTFOLIO_URL },
  { key: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@MigelAngelEC' },
  { key: 'github', label: 'GitHub', href: 'https://github.com/MigelAngelEC' },
  { key: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/miguel-angel-esparza-calero-88ba49142/' },
  { key: 'x', label: 'X', href: 'https://x.com/MigelAngel_ec' },
] as const;

/** Other MAECLY products with a public site. `slug` is also the message key and icon name. */
export const SIBLING_PRODUCTS = [
  { slug: 'coverly-roms', name: 'Coverly ROMs', en: 'https://coverly-roms.maecly.com/en/', es: 'https://coverly-roms.maecly.com/' },
  { slug: 'coverly-shelf', name: 'Coverly Shelf', en: 'https://coverly-shelf.maecly.com/en/', es: 'https://coverly-shelf.maecly.com/' },
  { slug: 'pluryprint', name: 'Pluryprint', en: 'https://pluryprint.maecly.com/en/', es: 'https://pluryprint.maecly.com/' },
  { slug: 'pluryfact', name: 'Pluryfact', en: 'https://pluryfact.maecly.com/en/', es: 'https://pluryfact.maecly.com/' },
  { slug: 'versorium', name: 'Versorium', en: 'https://versorium.maecly.com/en/', es: 'https://versorium.maecly.com/' },
  { slug: 'gaming-toggles', name: 'Gaming Toggles for PC', en: 'https://gaming-toggles.maecly.com/en/', es: 'https://gaming-toggles.maecly.com/' },
  { slug: 'image-transform-lite', name: 'Image Transform Lite', en: 'https://image-lite.maecly.com/en', es: 'https://image-lite.maecly.com/es' },
  { slug: 'vpn-fix', name: 'VPN Fix', en: 'https://vpn-fix.maecly.com', es: 'https://vpn-fix.maecly.com' },
] as const;

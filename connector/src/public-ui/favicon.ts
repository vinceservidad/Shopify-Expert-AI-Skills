/** Crawlable site icons hosted on the canonical origin (>= 48x48 for Google Search;
 *  replaces the inline 32x32 data:image/png blob to keep HTML responses lean). */
export const FAVICON_ICO_URL = 'https://mktskills.com/favicon.ico';
export const FAVICON_PNG_URL = 'https://mktskills.com/icon-192.png';
export const FAVICON_LINKS =
  `<link rel="icon" href="${FAVICON_ICO_URL}" sizes="48x48">` +
  `<link rel="icon" type="image/png" href="${FAVICON_PNG_URL}" sizes="192x192">`;

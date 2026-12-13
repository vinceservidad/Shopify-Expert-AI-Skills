import { APP_HOME_SCRIPT, HERO_SCRIPT, PUBLIC_STYLES, SEQUENCE_SCRIPT, THEME_SCRIPT, renderHelpPage, renderLlmsFullTxt, renderLlmsTxt, renderPrivacyPage, renderProductPage, renderReferencePage, renderSitemap, renderSkillPage, type PublicPageConfig } from './public-pages.js';
import { ogImageBytes } from './public-ui/og-image.js';
import { FONT_LICENSES, fontBytes } from './public-ui/fonts.js';

// Cloudflare Web Analytics (owner-approved 2026-10-01): the zone injects its beacon into these pages, served
// from a versioned path under beacon.min.js/, and it reports to /cdn-cgi/rum on this origin. Nothing else is added.
export const WEB_ANALYTICS_BEACON = 'https://static.cloudflareinsights.com/beacon.min.js';
export const PUBLIC_PAGE_CSP = `default-src 'none'; style-src 'self'; script-src 'self' ${WEB_ANALYTICS_BEACON} ${WEB_ANALYTICS_BEACON}/; connect-src 'self'; img-src 'self' data:; font-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`;
export const SECURITY_HEADERS = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': PUBLIC_PAGE_CSP };

// Plain text displays inline in browsers (text/markdown is downloaded) and is read by every agent and crawler.
export const LLMS_CONTENT_TYPE = 'text/plain; charset=utf-8';

// Fonts are cached for a year as immutable: a changed font file must ship under a new file name.
// The OFL licence texts are served beside them at /shopify-va/assets/fonts/license-*.txt.
export const FONT_CACHE_CONTROL = 'public, max-age=31536000, immutable';
export const PUBLIC_DOC_CACHE_CONTROL = 'public, max-age=300, stale-while-revalidate=86400';

export const CANONICAL_SITE_ORIGIN = 'https://mktskills.com';
export const CANONICAL_SITE_HOST = 'mktskills.com';
export const MCP_ROBOTS_TXT = 'User-agent: *\nDisallow: /\n';
export const NOINDEX_ROBOTS_HEADER = 'noindex, nofollow';

export type PublicRouteResponse = {
  body: string | Uint8Array<ArrayBuffer>;
  contentType: string;
  cacheControl: string;
  etag: string;
};

export type McpPublicRouteResult =
  | { kind: 'redirect'; status: 301; location: string }
  | { kind: 'content'; content: PublicRouteResponse; extraHeaders: Record<string, string> };

const STATIC_ASSET_CACHE = 'public, max-age=86400, stale-while-revalidate=604800';
const UTF8 = new TextEncoder();

/** Deterministic weak ETag computed synchronously without Node crypto so it runs in all Workers. */
export function weakEtag(body: string | Uint8Array): string {
  const bytes = typeof body === 'string' ? UTF8.encode(body) : body;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i]!;
    h1 = Math.imul(h1 ^ b, 0x01000193);
    h2 = Math.imul(h2 ^ b ^ (i & 0xff), 0x85ebca6b);
  }
  const hex = `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
  return `W/"${bytes.length.toString(16)}-${hex}"`;
}

/** RFC 9110 weak comparison for If-None-Match headers (supports *, single tag, and comma-separated lists). */
export function etagMatches(ifNoneMatch: string | null | undefined, etag: string): boolean {
  if (!ifNoneMatch) return false;
  const trimmed = ifNoneMatch.trim();
  if (!trimmed) return false;
  if (trimmed === '*') return true;
  const normalize = (tag: string) => tag.trim().replace(/^W\//, '');
  const target = normalize(etag);
  return trimmed.split(',').some(candidate => normalize(candidate) === target);
}

/** Rewrite an HTML document's robots meta tag to noindex, nofollow when served from a non-canonical host. */
export function applyNoIndexHtml(html: string): string {
  return html.replace(/<meta\b[^>]*\bname=["']robots["'][^>]*>/i, '<meta name="robots" content="noindex, nofollow">');
}

function routeResponse(body: string | Uint8Array<ArrayBuffer>, contentType: string, cacheControl: string): PublicRouteResponse {
  return { body, contentType, cacheControl, etag: weakEtag(body) };
}

/** These public pages contain guides and release state, never merchant credentials or store results. */
export function publicContent(path: string, config: PublicPageConfig): PublicRouteResponse | undefined {
  if (['/assets/public.css', '/shopify-va/assets/public.css'].includes(path)) return routeResponse(PUBLIC_STYLES, 'text/css; charset=utf-8', STATIC_ASSET_CACHE);
  if (['/assets/theme.js', '/shopify-va/assets/theme.js'].includes(path)) return routeResponse(THEME_SCRIPT, 'text/javascript; charset=utf-8', STATIC_ASSET_CACHE);
  if (['/assets/hero.js', '/shopify-va/assets/hero.js'].includes(path)) return routeResponse(HERO_SCRIPT, 'text/javascript; charset=utf-8', STATIC_ASSET_CACHE);
  if (['/assets/sequence.js', '/shopify-va/assets/sequence.js'].includes(path)) return routeResponse(SEQUENCE_SCRIPT, 'text/javascript; charset=utf-8', STATIC_ASSET_CACHE);
  const font = /^(?:\/shopify-va)?\/assets\/fonts\/([a-z0-9-]+\.(?:woff2|txt))$/.exec(path)?.[1];
  if (font) {
    const bytes = fontBytes(font);
    if (bytes) return routeResponse(bytes, 'font/woff2', FONT_CACHE_CONTROL);
    const license = font.startsWith('license-') && Object.hasOwn(FONT_LICENSES, font.replace(/^license-/, 'LICENSE-')) ? FONT_LICENSES[font.replace(/^license-/, 'LICENSE-')] : undefined;
    if (license) return routeResponse(license, 'text/plain; charset=utf-8', 'public, max-age=86400');
    return undefined;
  }
  if (path === '/assets/app-home.js') return routeResponse(APP_HOME_SCRIPT, 'text/javascript; charset=utf-8', STATIC_ASSET_CACHE);
  if (['/og-shopify-va.png', '/shopify-va/og-shopify-va.png'].includes(path)) {
    return routeResponse(ogImageBytes(), 'image/png', 'public, max-age=86400');
  }
  if (['/llms.txt', '/shopify-va/llms.txt'].includes(path)) {
    return routeResponse(renderLlmsTxt(config), LLMS_CONTENT_TYPE, PUBLIC_DOC_CACHE_CONTROL);
  }
  if (['/llms-full.txt', '/shopify-va/llms-full.txt'].includes(path)) {
    return routeResponse(renderLlmsFullTxt(config), LLMS_CONTENT_TYPE, PUBLIC_DOC_CACHE_CONTROL);
  }
  if (['/', '/shopify-va'].includes(path)) return routeResponse(renderProductPage(config), 'text/html; charset=utf-8', PUBLIC_DOC_CACHE_CONTROL);
  if (['/help', '/setup', '/shopify-va/setup'].includes(path)) return routeResponse(renderHelpPage(config), 'text/html; charset=utf-8', PUBLIC_DOC_CACHE_CONTROL);
  if (['/privacy', '/shopify-va/privacy'].includes(path)) return routeResponse(renderPrivacyPage(config), 'text/html; charset=utf-8', PUBLIC_DOC_CACHE_CONTROL);
  if (path === '/shopify-va/sitemap.xml') return routeResponse(renderSitemap(), 'application/xml; charset=utf-8', PUBLIC_DOC_CACHE_CONTROL);
  // One page per skill and per reference file; an unknown slug or file name falls through to the caller's 404.
  const skillPage = /^\/shopify-va\/skills\/([a-z0-9-]+)(?:\/references\/([a-z0-9-]+))?$/.exec(path);
  if (skillPage) {
    const body = skillPage[2] ? renderReferencePage(skillPage[1]!, skillPage[2], config) : renderSkillPage(skillPage[1]!, config);
    return body ? routeResponse(body, 'text/html; charset=utf-8', PUBLIC_DOC_CACHE_CONTROL) : undefined;
  }
  return undefined;
}

// Normalize trailing slashes on /shopify-va/ and nested /shopify-va/.../ routes to their canonical
// non-trailing-slash path, only when the normalized target is a valid route.
export function trailingSlashRedirectPath(pathname: string, config: PublicPageConfig): string | undefined {
  if (!pathname.startsWith('/shopify-va/') || !pathname.endsWith('/')) return undefined;
  const normalized = pathname.replace(/\/+$/, '');
  if (normalized === '/shopify-va/help') return '/shopify-va/setup';
  return publicContent(normalized, config) ? normalized : undefined;
}

/**
 * Resolve public GET/HEAD requests on the MCP connector Worker, blocking duplicate indexing on
 * non-canonical hosts (`shopify-mcp.mktskills.com`, `*.workers.dev`) via 301s, Disallow robots.txt,
 * and X-Robots-Tag / meta noindex.
 */
export function resolveMcpPublicRoute(url: URL, config: PublicPageConfig): McpPublicRouteResult | undefined {
  const isCanonicalSite = url.hostname.toLowerCase() === CANONICAL_SITE_HOST;
  if (!isCanonicalSite) {
    if (url.pathname === '/robots.txt') {
      return { kind: 'content', content: routeResponse(MCP_ROBOTS_TXT, 'text/plain; charset=utf-8', PUBLIC_DOC_CACHE_CONTROL), extraHeaders: {} };
    }
    if ((url.pathname === '/shopify-va' || url.pathname.startsWith('/shopify-va/')) && !url.pathname.startsWith('/shopify-va/assets/')) {
      const normalizedPath = url.pathname.replace(/\/+$/, '') || '/';
      return { kind: 'redirect', status: 301, location: `${CANONICAL_SITE_ORIGIN}${normalizedPath}${url.search}` };
    }
    const content = publicContent(url.pathname, config);
    if (!content) return undefined;
    const body = content.contentType.startsWith('text/html') && typeof content.body === 'string'
      ? applyNoIndexHtml(content.body)
      : content.body;
    const etag = body === content.body ? content.etag : weakEtag(body);
    return {
      kind: 'content',
      content: { ...content, body, etag },
      extraHeaders: { 'X-Robots-Tag': NOINDEX_ROBOTS_HEADER },
    };
  }
  if (url.pathname === '/shopify-va/help' || url.pathname === '/shopify-va/help/') {
    return { kind: 'redirect', status: 301, location: `${url.origin}/shopify-va/setup${url.search}` };
  }
  const redirectPath = trailingSlashRedirectPath(url.pathname, config);
  if (redirectPath) {
    return { kind: 'redirect', status: 301, location: `${url.origin}${redirectPath}${url.search}` };
  }
  const content = publicContent(url.pathname, config);
  return content ? { kind: 'content', content, extraHeaders: {} } : undefined;
}

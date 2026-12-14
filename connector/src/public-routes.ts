import { APP_HOME_SCRIPT, HERO_SCRIPT, PUBLIC_STYLES, SEQUENCE_SCRIPT, THEME_SCRIPT, renderHelpPage, renderLlmsFullTxt, renderLlmsTxt, renderPrivacyPage, renderProductPage, renderReferencePage, renderSitemap, renderSkillPage, skillPagePaths, type PublicPageConfig } from './public-pages.js';
import { ogImageBytes } from './public-ui/og-image.js';
import { FONT_FILES_BASE64, FONT_LICENSES, fontBytes } from './public-ui/fonts.js';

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
  bodyBytes: Uint8Array<ArrayBuffer>;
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
  const bodyBytes = typeof body === 'string' ? UTF8.encode(body) : body;
  return { body, bodyBytes, contentType, cacheControl, etag: weakEtag(bodyBytes) };
}

const KNOWN_SHOPIFY_VA_PATHS: ReadonlySet<string> = (() => {
  const { skills, references } = skillPagePaths();
  return new Set<string>([
    '/shopify-va',
    '/shopify-va/setup',
    '/shopify-va/privacy',
    '/shopify-va/llms.txt',
    '/shopify-va/llms-full.txt',
    '/shopify-va/sitemap.xml',
    '/shopify-va/og-shopify-va.png',
    '/shopify-va/assets/public.css',
    '/shopify-va/assets/theme.js',
    '/shopify-va/assets/hero.js',
    '/shopify-va/assets/sequence.js',
    ...Object.keys(FONT_FILES_BASE64).map(name => `/shopify-va/assets/fonts/${name}`),
    ...Object.keys(FONT_LICENSES).map(name => `/shopify-va/assets/fonts/${name.replace(/^LICENSE-/, 'license-')}`),
    ...skills,
    ...references,
  ]);
})();

const MAX_CONFIG_CACHE_ENTRIES = 16;

type ConfigRouteCache = {
  routes: Map<string, PublicRouteResponse>;
  noindexRoutes: Map<string, PublicRouteResponse>;
};

const staticRouteCache = new Map<string, PublicRouteResponse>();
const configRouteCaches = new Map<string, ConfigRouteCache>();

function configCacheKey(config: PublicPageConfig): string {
  return `${config.publicUrl ?? ''}\0${config.appHandle ?? ''}\0${config.basePath ?? ''}\0${config.launchStage ?? ''}\0${config.pluginDownloadUrl ?? ''}\0${config.openMcpUrl ?? ''}`;
}

function getConfigCache(config: PublicPageConfig): ConfigRouteCache {
  const key = configCacheKey(config);
  let bucket = configRouteCaches.get(key);
  if (bucket) return bucket;
  if (configRouteCaches.size >= MAX_CONFIG_CACHE_ENTRIES) {
    const oldestKey = configRouteCaches.keys().next().value;
    if (oldestKey !== undefined) configRouteCaches.delete(oldestKey);
  }
  bucket = { routes: new Map(), noindexRoutes: new Map() };
  configRouteCaches.set(key, bucket);
  return bucket;
}

function cachedStatic(key: string, build: () => PublicRouteResponse): PublicRouteResponse {
  let cached = staticRouteCache.get(key);
  if (!cached) {
    cached = build();
    staticRouteCache.set(key, cached);
  }
  return cached;
}

const FONT_PATH_RE = /^(?:\/shopify-va)?\/assets\/fonts\/([a-z0-9-]+\.(?:woff2|txt))$/;
const SKILL_PATH_RE = /^\/shopify-va\/skills\/([a-z0-9-]+)(?:\/references\/([a-z0-9-]+))?$/;

function staticPublicRoute(path: string): PublicRouteResponse | undefined {
  if (path === '/assets/public.css' || path === '/shopify-va/assets/public.css') {
    return cachedStatic('public.css', () => routeResponse(PUBLIC_STYLES, 'text/css; charset=utf-8', STATIC_ASSET_CACHE));
  }
  if (path === '/assets/theme.js' || path === '/shopify-va/assets/theme.js') {
    return cachedStatic('theme.js', () => routeResponse(THEME_SCRIPT, 'text/javascript; charset=utf-8', STATIC_ASSET_CACHE));
  }
  if (path === '/assets/hero.js' || path === '/shopify-va/assets/hero.js') {
    return cachedStatic('hero.js', () => routeResponse(HERO_SCRIPT, 'text/javascript; charset=utf-8', STATIC_ASSET_CACHE));
  }
  if (path === '/assets/sequence.js' || path === '/shopify-va/assets/sequence.js') {
    return cachedStatic('sequence.js', () => routeResponse(SEQUENCE_SCRIPT, 'text/javascript; charset=utf-8', STATIC_ASSET_CACHE));
  }
  const font = FONT_PATH_RE.exec(path)?.[1];
  if (font) {
    const fontKey = `font:${font}`;
    const existing = staticRouteCache.get(fontKey);
    if (existing) return existing;
    const bytes = fontBytes(font);
    if (bytes) return cachedStatic(fontKey, () => routeResponse(bytes, 'font/woff2', FONT_CACHE_CONTROL));
    const licenseKey = font.startsWith('license-') ? font.replace(/^license-/, 'LICENSE-') : undefined;
    const license = licenseKey && Object.hasOwn(FONT_LICENSES, licenseKey) ? FONT_LICENSES[licenseKey] : undefined;
    if (license) return cachedStatic(fontKey, () => routeResponse(license, 'text/plain; charset=utf-8', 'public, max-age=86400'));
    return undefined;
  }
  if (path === '/assets/app-home.js') {
    return cachedStatic('app-home.js', () => routeResponse(APP_HOME_SCRIPT, 'text/javascript; charset=utf-8', STATIC_ASSET_CACHE));
  }
  if (path === '/og-shopify-va.png' || path === '/shopify-va/og-shopify-va.png') {
    return cachedStatic('og-shopify-va.png', () => routeResponse(ogImageBytes(), 'image/png', 'public, max-age=86400'));
  }
  if (path === '/shopify-va/sitemap.xml') {
    return cachedStatic('sitemap.xml', () => routeResponse(renderSitemap(), 'application/xml; charset=utf-8', PUBLIC_DOC_CACHE_CONTROL));
  }
  return undefined;
}

type ConfigRouteSpec = {
  cacheKey: string;
  contentType: string;
  cacheControl: string;
  isHtml: boolean;
  render: (config: PublicPageConfig) => string | undefined;
};

function matchConfigRoute(path: string): ConfigRouteSpec | undefined {
  if (path === '/llms.txt' || path === '/shopify-va/llms.txt') {
    return { cacheKey: 'llms.txt', contentType: LLMS_CONTENT_TYPE, cacheControl: PUBLIC_DOC_CACHE_CONTROL, isHtml: false, render: renderLlmsTxt };
  }
  if (path === '/llms-full.txt' || path === '/shopify-va/llms-full.txt') {
    return { cacheKey: 'llms-full.txt', contentType: LLMS_CONTENT_TYPE, cacheControl: PUBLIC_DOC_CACHE_CONTROL, isHtml: false, render: renderLlmsFullTxt };
  }
  if (path === '/' || path === '/shopify-va') {
    return { cacheKey: 'product', contentType: 'text/html; charset=utf-8', cacheControl: PUBLIC_DOC_CACHE_CONTROL, isHtml: true, render: renderProductPage };
  }
  if (path === '/help' || path === '/setup' || path === '/shopify-va/setup') {
    return { cacheKey: 'help', contentType: 'text/html; charset=utf-8', cacheControl: PUBLIC_DOC_CACHE_CONTROL, isHtml: true, render: renderHelpPage };
  }
  if (path === '/privacy' || path === '/shopify-va/privacy') {
    return { cacheKey: 'privacy', contentType: 'text/html; charset=utf-8', cacheControl: PUBLIC_DOC_CACHE_CONTROL, isHtml: true, render: renderPrivacyPage };
  }
  // One page per skill and per reference file; an unknown slug or file name falls through to the caller's 404.
  const skillPage = SKILL_PATH_RE.exec(path);
  if (skillPage && KNOWN_SHOPIFY_VA_PATHS.has(path)) {
    const slug = skillPage[1]!;
    const ref = skillPage[2];
    return {
      cacheKey: path,
      contentType: 'text/html; charset=utf-8',
      cacheControl: PUBLIC_DOC_CACHE_CONTROL,
      isHtml: true,
      render: config => (ref ? renderReferencePage(slug, ref, config) : renderSkillPage(slug, config)),
    };
  }
  return undefined;
}

/** These public pages contain guides and release state, never merchant credentials or store results. */
export function publicContent(path: string, config: PublicPageConfig): PublicRouteResponse | undefined {
  const staticRes = staticPublicRoute(path);
  if (staticRes) return staticRes;
  const spec = matchConfigRoute(path);
  if (!spec) return undefined;
  const bucket = getConfigCache(config);
  const cached = bucket.routes.get(spec.cacheKey);
  if (cached) return cached;
  const body = spec.render(config);
  if (body === undefined) return undefined;
  const response = routeResponse(body, spec.contentType, spec.cacheControl);
  bucket.routes.set(spec.cacheKey, response);
  return response;
}

// Normalize trailing slashes on /shopify-va/ and nested /shopify-va/.../ routes to their canonical
// non-trailing-slash path, only when the normalized target is a valid route.
export function trailingSlashRedirectPath(pathname: string, _config?: PublicPageConfig): string | undefined {
  if (!pathname.startsWith('/shopify-va/') || !pathname.endsWith('/')) return undefined;
  const normalized = pathname.replace(/\/+$/, '');
  if (normalized === '/shopify-va/help') return '/shopify-va/setup';
  return KNOWN_SHOPIFY_VA_PATHS.has(normalized) ? normalized : undefined;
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
      const robots = cachedStatic('mcp:robots.txt', () => routeResponse(MCP_ROBOTS_TXT, 'text/plain; charset=utf-8', PUBLIC_DOC_CACHE_CONTROL));
      return { kind: 'content', content: robots, extraHeaders: {} };
    }
    if ((url.pathname === '/shopify-va' || url.pathname.startsWith('/shopify-va/')) && !url.pathname.startsWith('/shopify-va/assets/')) {
      const normalizedPath = url.pathname.replace(/\/+$/, '') || '/';
      return { kind: 'redirect', status: 301, location: `${CANONICAL_SITE_ORIGIN}${normalizedPath}${url.search}` };
    }
    const staticRes = staticPublicRoute(url.pathname);
    if (staticRes) {
      return { kind: 'content', content: staticRes, extraHeaders: { 'X-Robots-Tag': NOINDEX_ROBOTS_HEADER } };
    }
    const spec = matchConfigRoute(url.pathname);
    if (!spec) return undefined;
    const bucket = getConfigCache(config);
    if (!spec.isHtml) {
      let cached = bucket.routes.get(spec.cacheKey);
      if (!cached) {
        const body = spec.render(config);
        if (body === undefined) return undefined;
        cached = routeResponse(body, spec.contentType, spec.cacheControl);
        bucket.routes.set(spec.cacheKey, cached);
      }
      return { kind: 'content', content: cached, extraHeaders: { 'X-Robots-Tag': NOINDEX_ROBOTS_HEADER } };
    }
    let noindex = bucket.noindexRoutes.get(spec.cacheKey);
    if (!noindex) {
      const existing = bucket.routes.get(spec.cacheKey);
      const rawHtml = existing && typeof existing.body === 'string' ? existing.body : spec.render(config);
      if (rawHtml === undefined) return undefined;
      const rewritten = applyNoIndexHtml(rawHtml);
      noindex = existing && rewritten === existing.body
        ? existing
        : routeResponse(rewritten, spec.contentType, spec.cacheControl);
      bucket.noindexRoutes.set(spec.cacheKey, noindex);
    }
    return {
      kind: 'content',
      content: noindex,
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

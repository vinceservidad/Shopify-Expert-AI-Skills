import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { createServer as createHttpServer } from 'node:http';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { createApp } from '../src/http.js';
import {
  applyNoIndexHtml,
  etagMatches,
  MCP_ROBOTS_TXT,
  PUBLIC_DOC_CACHE_CONTROL,
  publicContent,
  resolveMcpPublicRoute,
  trailingSlashRedirectPath,
  weakEtag,
} from '../src/public-routes.js';
import { SecretStore } from '../src/store.js';
import site from '../worker/site.js';

const siteEnv = {
  PUBLIC_SITE_URL: 'https://mktskills.com',
  CONNECTOR_PUBLIC_URL: 'https://shopify-mcp.mktskills.com',
  OPEN_MCP_URL: 'https://mktskills.com/mcp/shopify-skills',
  PUBLIC_LAUNCH_STAGE: 'candidate',
  SHOPIFY_PUBLIC_APP_HANDLE: '',
  PLUGIN_DOWNLOAD_URL: '',
};

const mcpConfig = {
  publicUrl: 'https://shopify-mcp.mktskills.com',
  openMcpUrl: 'https://mktskills.com/mcp/shopify-skills',
  basePath: '/shopify-va',
  launchStage: 'candidate' as const,
};

const siteFetch = (path: string, init: RequestInit = {}) => {
  const headers = new Headers(init.headers);
  if (!headers.has('host')) headers.set('host', 'mktskills.com');
  return site.fetch(new Request(`https://mktskills.com${path}`, { ...init, headers }), siteEnv);
};

test('weakEtag is deterministic and etagMatches follows RFC 9110 weak comparison', () => {
  const tag = weakEtag('hello world');
  assert.match(tag, /^W\/"[0-9a-f]+-[0-9a-f]{16}"$/);
  assert.equal(weakEtag('hello world'), tag);
  assert.equal(weakEtag(new TextEncoder().encode('hello world')), tag);
  assert.notEqual(weakEtag('hello world!'), tag);

  assert.equal(etagMatches(tag, tag), true);
  assert.equal(etagMatches(tag.slice(2), tag), true, 'weak comparison ignores W/ prefix');
  assert.equal(etagMatches(`W/"other", ${tag}`, tag), true);
  assert.equal(etagMatches('*', tag), true);
  assert.equal(etagMatches('W/"mismatch"', tag), false);
  assert.equal(etagMatches(null, tag), false);
  assert.equal(etagMatches('', tag), false);
});

test('MCP host blocks duplicate indexing: 301s /shopify-va*, serves Disallow robots.txt, and marks other public docs noindex', () => {
  for (const host of ['shopify-mcp.mktskills.com', 'shopify-va-toolkit.example.workers.dev']) {
    const robots = resolveMcpPublicRoute(new URL(`https://${host}/robots.txt`), mcpConfig);
    assert.ok(robots && robots.kind === 'content', `${host}/robots.txt`);
    assert.equal(robots.content.body, MCP_ROBOTS_TXT);
    assert.equal(robots.content.body, 'User-agent: *\nDisallow: /\n');
    assert.equal(robots.content.contentType, 'text/plain; charset=utf-8');
    assert.equal(robots.content.cacheControl, PUBLIC_DOC_CACHE_CONTROL);
    assert.match(robots.content.etag, /^W\/"[0-9a-f]+-[0-9a-f]{16}"$/);

    const redirects: Array<[string, string]> = [
      ['/shopify-va', 'https://mktskills.com/shopify-va'],
      ['/shopify-va/', 'https://mktskills.com/shopify-va'],
      ['/shopify-va/?utm_source=test', 'https://mktskills.com/shopify-va?utm_source=test'],
      ['/shopify-va/setup/', 'https://mktskills.com/shopify-va/setup'],
      ['/shopify-va/privacy?ref=app', 'https://mktskills.com/shopify-va/privacy?ref=app'],
      ['/shopify-va/skills/shopify-product-listing/', 'https://mktskills.com/shopify-va/skills/shopify-product-listing'],
      ['/shopify-va/skills/shopify-seo/references/technical-seo-standards/?a=1', 'https://mktskills.com/shopify-va/skills/shopify-seo/references/technical-seo-standards?a=1'],
      ['/shopify-va/sitemap.xml', 'https://mktskills.com/shopify-va/sitemap.xml'],
      ['/shopify-va/llms.txt', 'https://mktskills.com/shopify-va/llms.txt'],
      ['/shopify-va/llms-full.txt', 'https://mktskills.com/shopify-va/llms-full.txt'],
    ];
    for (const [path, expectedLocation] of redirects) {
      const resolved = resolveMcpPublicRoute(new URL(`https://${host}${path}`), mcpConfig);
      assert.deepEqual(resolved, { kind: 'redirect', status: 301, location: expectedLocation }, `${host}${path}`);
    }

    for (const path of ['/', '/setup', '/help', '/privacy']) {
      const resolved = resolveMcpPublicRoute(new URL(`https://${host}${path}`), mcpConfig);
      assert.ok(resolved && resolved.kind === 'content', `${host}${path}`);
      assert.equal(resolved.extraHeaders['X-Robots-Tag'], 'noindex, nofollow', `${host}${path}`);
      assert.equal(resolved.content.cacheControl, PUBLIC_DOC_CACHE_CONTROL, `${host}${path}`);
      const html = resolved.content.body as string;
      assert.ok(html.includes('<meta name="robots" content="noindex, nofollow">'), `${host}${path} meta robots`);
      assert.doesNotMatch(html, /<meta\b[^>]*\bname=["']robots["'][^>]*index,\s*follow/i, `${host}${path} must not allow indexing`);
      assert.equal(resolved.content.etag, weakEtag(html), `${host}${path} ETag matches rewritten HTML`);
    }

    for (const path of ['/llms.txt', '/llms-full.txt']) {
      const resolved = resolveMcpPublicRoute(new URL(`https://${host}${path}`), mcpConfig);
      assert.ok(resolved && resolved.kind === 'content', `${host}${path}`);
      assert.equal(resolved.extraHeaders['X-Robots-Tag'], 'noindex, nofollow', `${host}${path}`);
      assert.equal(resolved.content.cacheControl, PUBLIC_DOC_CACHE_CONTROL, `${host}${path}`);
      assert.match(resolved.content.etag, /^W\/"[0-9a-f]+-[0-9a-f]{16}"$/);
    }

    // Shared CSS/JS assets under /shopify-va/assets/* stay reachable on the MCP host so /help & /privacy stay styled under CSP 'self'.
    const css = resolveMcpPublicRoute(new URL(`https://${host}/shopify-va/assets/public.css`), mcpConfig);
    assert.ok(css && css.kind === 'content');
    assert.equal(css.extraHeaders['X-Robots-Tag'], 'noindex, nofollow');

    // Operational, auth, MCP, and well-known routes are never intercepted by public route resolution.
    for (const untouched of ['/mcp', '/mcp/shopify-skills', '/authorize', '/token', '/app', '/app/session', '/webhooks/shopify', '/health', '/.well-known/oauth-protected-resource/mcp', '/sitemap.xml']) {
      assert.equal(resolveMcpPublicRoute(new URL(`https://${host}${untouched}`), mcpConfig), undefined, `${host}${untouched}`);
    }
  }

  // Canonical host leaves /robots.txt untouched and keeps /shopify-va indexable.
  assert.equal(resolveMcpPublicRoute(new URL('https://mktskills.com/robots.txt'), mcpConfig), undefined);
  const canonicalHome = resolveMcpPublicRoute(new URL('https://mktskills.com/shopify-va'), mcpConfig);
  assert.ok(canonicalHome && canonicalHome.kind === 'content');
  assert.equal(canonicalHome.extraHeaders['X-Robots-Tag'], undefined);
  assert.match(canonicalHome.content.body as string, /<meta name="robots" content="index, follow/);
});

test('applyNoIndexHtml rewrites existing robots meta tags without touching other tags', () => {
  const input = '<head><meta name="description" content="Desc"><meta name="robots" content="index, follow, max-image-preview:large"></head>';
  const output = applyNoIndexHtml(input);
  assert.equal(output, '<head><meta name="description" content="Desc"><meta name="robots" content="noindex, nofollow"></head>');
});

test('guide Worker serves public Cache-Control, weak ETag, and 304 Not Modified on static docs, sitemap, and llms files', async () => {
  const docPaths = [
    '/shopify-va',
    '/shopify-va/setup',
    '/shopify-va/privacy',
    '/shopify-va/sitemap.xml',
    '/shopify-va/llms.txt',
    '/shopify-va/llms-full.txt',
    '/shopify-va/skills/shopify-seo',
    '/shopify-va/skills/shopify-seo/references/technical-seo-standards',
  ];

  for (const path of docPaths) {
    const res = await siteFetch(path);
    assert.equal(res.status, 200, path);
    assert.equal(res.headers.get('cache-control'), PUBLIC_DOC_CACHE_CONTROL, path);
    const etag = res.headers.get('etag');
    assert.ok(etag && /^W\/"[0-9a-f]+-[0-9a-f]{16}"$/.test(etag), `${path} weak ETag: ${etag}`);
    const body = await res.text();
    assert.equal(etag, weakEtag(body), `${path} ETag deterministic`);

    // Matching If-None-Match -> 304 Not Modified with empty body.
    const cached = await siteFetch(path, { headers: { 'if-none-match': etag } });
    assert.equal(cached.status, 304, `${path} 304`);
    assert.equal(cached.headers.get('etag'), etag, `${path} 304 preserves ETag`);
    assert.equal(cached.headers.get('cache-control'), PUBLIC_DOC_CACHE_CONTROL, `${path} 304 preserves Cache-Control`);
    assert.equal(await cached.text(), '', `${path} 304 has empty body`);

    // Mismatched If-None-Match -> 200 with full body.
    const miss = await siteFetch(path, { headers: { 'if-none-match': 'W/"stale-etag"' } });
    assert.equal(miss.status, 200, `${path} cache miss`);
    assert.equal(await miss.text(), body);

    // HEAD returns empty body with matching ETag and Cache-Control.
    const head = await siteFetch(path, { method: 'HEAD' });
    assert.equal(head.status, 200, `${path} HEAD`);
    assert.equal(head.headers.get('etag'), etag, `${path} HEAD ETag`);
    assert.equal(await head.text(), '', `${path} HEAD empty body`);
  }

  // Error responses keep Cache-Control: no-store and emit no ETag.
  const notFound = await siteFetch('/shopify-va/does-not-exist');
  assert.equal(notFound.status, 404);
  assert.equal(notFound.headers.get('cache-control'), 'no-store');
  assert.equal(notFound.headers.get('etag'), null);

  const badHost = await siteFetch('/shopify-va', { headers: { host: 'evil.example' } });
  assert.equal(badHost.status, 403);
  assert.equal(badHost.headers.get('cache-control'), 'no-store');
  assert.equal(badHost.headers.get('etag'), null);

  const badMethod = await siteFetch('/shopify-va', { method: 'POST' });
  assert.equal(badMethod.status, 405);
  assert.equal(badMethod.headers.get('cache-control'), 'no-store');
  assert.equal(badMethod.headers.get('etag'), null);
});

test('guide Worker normalizes trailing slashes under /shopify-va/ with 301 preserving query strings', async () => {
  const cases: Array<[string, string]> = [
    ['/shopify-va/', 'https://mktskills.com/shopify-va'],
    ['/shopify-va/?utm_source=google&ref=1', 'https://mktskills.com/shopify-va?utm_source=google&ref=1'],
    ['/shopify-va/setup/', 'https://mktskills.com/shopify-va/setup'],
    ['/shopify-va/setup/?step=2', 'https://mktskills.com/shopify-va/setup?step=2'],
    ['/shopify-va/privacy/', 'https://mktskills.com/shopify-va/privacy'],
    ['/shopify-va/help/', 'https://mktskills.com/shopify-va/setup'],
    ['/shopify-va/help/?old=1', 'https://mktskills.com/shopify-va/setup?old=1'],
    ['/shopify-va/skills/shopify-seo/', 'https://mktskills.com/shopify-va/skills/shopify-seo'],
    ['/shopify-va/skills/shopify-seo/?q=meta', 'https://mktskills.com/shopify-va/skills/shopify-seo?q=meta'],
    ['/shopify-va/skills/shopify-seo/references/technical-seo-standards/', 'https://mktskills.com/shopify-va/skills/shopify-seo/references/technical-seo-standards'],
    ['/shopify-va/skills/shopify-seo/references/technical-seo-standards/?a=1', 'https://mktskills.com/shopify-va/skills/shopify-seo/references/technical-seo-standards?a=1'],
  ];

  for (const [path, location] of cases) {
    const res = await siteFetch(path);
    assert.equal(res.status, 301, path);
    assert.equal(res.headers.get('location'), location, path);
    assert.equal(await res.text(), '', path);
  }

  // Non-existent trailing-slash paths must 404 rather than redirect to a 404.
  for (const missing of ['/shopify-va/skills/', '/shopify-va/missing/', '/shopify-va/skills/shopify-unknown/']) {
    assert.equal(trailingSlashRedirectPath(missing, mcpConfig), undefined, missing);
    const res = await siteFetch(missing);
    assert.equal(res.status, 404, missing);
    assert.equal(res.headers.get('cache-control'), 'no-store', missing);
  }
});

test('Express public routes serve public Cache-Control, weak ETag, 304, trailing-slash 301s, and keep private routes no-store', async () => {
  const store = new SecretStore(':memory:', randomBytes(32));
  const listener = createHttpServer();
  await new Promise<void>(done => listener.listen(0, '127.0.0.1', done));
  const base = `http://127.0.0.1:${(listener.address() as { port: number }).port}`;
  const { app } = createApp({
    store,
    publicUrl: base,
    clientId: 'synthetic-app',
    clientSecret: 'synthetic-app-secret',
    skillsRoot: resolve('../skills'),
    openMcpUrl: mcpConfig.openMcpUrl,
  });
  listener.on('request', app);

  try {
    // Public docs return public Cache-Control, deterministic weak ETag, and 304 on If-None-Match.
    for (const path of ['/shopify-va', '/shopify-va/setup', '/shopify-va/privacy', '/shopify-va/sitemap.xml', '/shopify-va/llms.txt', '/shopify-va/llms-full.txt', '/shopify-va/skills/shopify-seo']) {
      const res = await fetch(`${base}${path}`, { redirect: 'manual' });
      assert.equal(res.status, 200, path);
      assert.equal(res.headers.get('cache-control'), PUBLIC_DOC_CACHE_CONTROL, path);
      const etag = res.headers.get('etag');
      const expected = publicContent(path, { ...mcpConfig, publicUrl: base })!;
      assert.equal(etag, expected.etag, path);

      const notModified = await fetch(`${base}${path}`, { headers: { 'if-none-match': etag! }, redirect: 'manual' });
      assert.equal(notModified.status, 304, `${path} 304`);
      assert.equal(notModified.headers.get('etag'), etag);
      assert.equal(notModified.headers.get('cache-control'), PUBLIC_DOC_CACHE_CONTROL);
      assert.equal(await notModified.text(), '');
    }

    // Trailing-slash 301 redirects preserve query strings.
    const redirects: Array<[string, string]> = [
      ['/shopify-va/', '/shopify-va'],
      ['/shopify-va/?utm=1', '/shopify-va?utm=1'],
      ['/shopify-va/setup/?s=2', '/shopify-va/setup?s=2'],
      ['/shopify-va/privacy/', '/shopify-va/privacy'],
      ['/shopify-va/help/?old=1', '/shopify-va/setup?old=1'],
      ['/shopify-va/skills/shopify-seo/?k=v', '/shopify-va/skills/shopify-seo?k=v'],
      ['/shopify-va/skills/shopify-seo/references/technical-seo-standards/?x=1', '/shopify-va/skills/shopify-seo/references/technical-seo-standards?x=1'],
    ];
    for (const [path, location] of redirects) {
      const res = await fetch(`${base}${path}`, { redirect: 'manual' });
      assert.equal(res.status, 301, path);
      assert.equal(res.headers.get('location'), location, path);
    }

    // Private, operational, MCP, and error routes keep Cache-Control: no-store.
    const health = await fetch(`${base}/health`, { redirect: 'manual' });
    assert.equal(health.status, 200);
    assert.equal(health.headers.get('cache-control'), 'no-store');

    const mcpUnauth = await fetch(`${base}/mcp`, { method: 'POST', redirect: 'manual' });
    assert.equal(mcpUnauth.status, 401);
    assert.equal(mcpUnauth.headers.get('cache-control'), 'no-store');

    const openMcpGet = await fetch(`${base}/mcp/shopify-skills`, { redirect: 'manual' });
    assert.equal(openMcpGet.status, 405);
    assert.equal(openMcpGet.headers.get('cache-control'), 'no-store');

    const missing = await fetch(`${base}/shopify-va/skills/shopify-unknown/`, { redirect: 'manual' });
    assert.equal(missing.status, 404);
    assert.equal(missing.headers.get('cache-control'), 'no-store');
  } finally {
    listener.closeAllConnections();
    await new Promise<void>(done => listener.close(() => done()));
    store.close();
  }
});

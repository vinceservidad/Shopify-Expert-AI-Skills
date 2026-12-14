import test from 'node:test';
import assert from 'node:assert/strict';
import siteWorker from '../worker/site.js';
import {
  NOINDEX_ROBOTS_HEADER,
  PUBLIC_DOC_CACHE_CONTROL,
  SECURITY_HEADERS,
  publicContent,
  resolveMcpPublicRoute,
  trailingSlashRedirectPath,
  weakEtag,
} from '../src/public-routes.js';
import { skillPagePaths, type PublicPageConfig } from '../src/public-pages.js';
import { SKILL_DOCS, SKILL_REFERENCES } from '../src/public-ui/skill-docs.js';
import { escapeHtml, renderMarkdown, type MarkdownOptions } from '../src/public-ui/markdown.js';

const baseConfig: PublicPageConfig = {
  publicUrl: 'https://shopify-mcp.mktskills.com',
  basePath: '/shopify-va',
  openMcpUrl: 'https://mktskills.com/mcp/shopify-skills',
  launchStage: 'candidate',
};

const siteEnv = {
  PUBLIC_SITE_URL: 'https://mktskills.com',
  CONNECTOR_PUBLIC_URL: 'https://shopify-mcp.mktskills.com',
  PUBLIC_LAUNCH_STAGE: 'candidate',
  SHOPIFY_PUBLIC_APP_HANDLE: '',
  PLUGIN_DOWNLOAD_URL: '',
  OPEN_MCP_URL: 'https://mktskills.com/mcp/shopify-skills',
};

const siteFetch = (path: string, init?: RequestInit) => {
  const headers = new Headers(init?.headers);
  if (!headers.has('host')) headers.set('host', 'mktskills.com');
  return siteWorker.fetch(new Request(`https://mktskills.com${path}`, { ...init, headers }), siteEnv);
};

// Reference char-by-char inline renderer (original pre-optimization semantics) to prove 100% byte parity.
const SAFE_HREF_REF = /^(?:https?:\/\/[^\s"'<>`]+|mailto:[^\s"'<>`]+|\/(?!\/)[^\s"'<>`]*|#[^\s"'<>`]*)$/i;
function safeHrefRef(href: string | undefined): string | undefined {
  return href && SAFE_HREF_REF.test(href) ? href : undefined;
}
function findClosingBracketRef(text: string, open: number): number {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    const ch = text[i];
    if (ch === '\\') { i++; continue; }
    if (ch === '`') { const end = text.indexOf('`', i + 1); if (end > 0) { i = end; continue; } }
    if (ch === '[') depth++;
    else if (ch === ']' && --depth === 0) return i;
  }
  return -1;
}
function renderInlineReference(text: string, options: MarkdownOptions = {}): string {
  let out = '';
  for (let i = 0; i < text.length;) {
    const ch = text[i]!, rest = text.slice(i);
    if (ch === '\\' && i + 1 < text.length && /[\\`*_{}[\]()#+\-.!|>]/.test(text[i + 1]!)) { out += escapeHtml(text[i + 1]!); i += 2; continue; }
    if (ch === '`') {
      const run = /^`+/.exec(rest)![0], end = text.indexOf(run, i + run.length);
      if (end > 0) { out += `<code>${escapeHtml(text.slice(i + run.length, end).replace(/\n/g, ' ').trim())}</code>`; i = end + run.length; continue; }
      out += escapeHtml(run); i += run.length; continue;
    }
    if (ch === '[') {
      const close = findClosingBracketRef(text, i);
      const target = close > 0 ? /^\(\s*<?([^\s)<>]*)>?(?:\s+"[^"]*")?\s*\)/.exec(text.slice(close + 1)) : null;
      if (close > 0 && target) {
        const label = renderInlineReference(text.slice(i + 1, close), options);
        const href = safeHrefRef(options.resolveLink ? options.resolveLink(target[1]!) : target[1]);
        out += href ? `<a href="${escapeHtml(href)}">${label}</a>` : label;
        i = close + 1 + target[0].length; continue;
      }
    }
    if (ch === '<') {
      const auto = /^<((?:https?:\/\/|mailto:)[^\s<>]+)>/.exec(rest);
      if (auto) {
        const href = safeHrefRef(options.resolveLink ? options.resolveLink(auto[1]!) : auto[1]);
        out += href ? `<a href="${escapeHtml(href)}">${escapeHtml(auto[1]!)}</a>` : escapeHtml(auto[1]!);
        i += auto[0].length; continue;
      }
    }
    if (ch === 'h' && (i === 0 || /[\s(]/.test(text[i - 1]!))) {
      const bare = /^https?:\/\/[^\s<>]+/.exec(rest);
      if (bare) {
        const url = bare[0].replace(/[.,;:!?)\]*]+$/, '');
        const href = safeHrefRef(url);
        out += href ? `<a href="${escapeHtml(href)}">${escapeHtml(url)}</a>` : escapeHtml(url);
        i += url.length; continue;
      }
    }
    if (rest.startsWith('**')) {
      const end = text.indexOf('**', i + 2);
      if (end > i + 2) { out += `<strong>${renderInlineReference(text.slice(i + 2, end), options)}</strong>`; i = end + 2; continue; }
    }
    if (ch === '*' && /^\*[^*\s]/.test(rest) && (i === 0 || !/\w/.test(text[i - 1]!))) {
      const end = /^\*([^*]*?[^*\s])\*(?![\w*])/.exec(rest);
      if (end) { out += `<em>${renderInlineReference(end[1]!, options)}</em>`; i += end[0].length; continue; }
    }
    out += escapeHtml(ch); i++;
  }
  return out;
}

test('chunk-scanning renderInline matches reference renderer byte-for-byte on edge cases', () => {
  const cases = [
    'Plain text with no special characters at all.',
    'HTML chars: & < > " \' and more &amp; <script>alert("x")</script>',
    'Escapes: \\*not em\\* \\[not link\\] \\\\ \\> \\a \\`not code\\`',
    'Code: `a < b & c` and ``nested ` backtick`` and `unclosed backtick',
    'Links: [label](https://example.com/a?x=1&y=2) and [**bold** *em* `code`](https://example.com "title")',
    'Links with brackets: [a [b] c](<https://example.com/p>) and [unclosed and [bad](javascript:alert(1))',
    'Autolinks: <https://example.com/a> and <mailto:ops@example.com> and <not-a-link>',
    'Bare URLs: https://example.com/a, (https://example.com/b). foohttps://not-bare.com hhttp://nope.com http://ok.test/x?a=1&b=2!',
    'Bold & em: **bold** and **bold with *em* inside** and *em* and *a* and ***triple*** and **unclosed',
    'Non-em: foo*bar*baz and * spaced * and 2 * 3 * 4 and (*paren*) and *a**',
    'Multiple http in prose: the height of https://mktskills.com/shopify-va is high.',
  ];
  for (const input of cases) {
    assert.equal(renderMarkdown(input), `<p>${renderInlineReference(input)}</p>`, input);
  }
});

test('renderMarkdown produces byte-identical inline output across all 117 skill and reference documents', () => {
  const resolveLink = (href: string) => (href.startsWith('http') || href.startsWith('/') ? href : `/resolved/${href}`);
  const isBlockPrefix = (line: string) => /^[#>*+`~|-]|^\d+[.)]\s|^___+/.test(line);
  for (const doc of SKILL_DOCS) {
    for (const line of doc.body.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || isBlockPrefix(trimmed)) continue;
      assert.equal(
        renderMarkdown(trimmed, { resolveLink }),
        `<p>${renderInlineReference(trimmed, { resolveLink })}</p>`,
        `skill ${doc.slug}: ${trimmed.slice(0, 60)}`,
      );
    }
  }
  for (const ref of SKILL_REFERENCES) {
    for (const line of ref.body.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || isBlockPrefix(trimmed)) continue;
      assert.equal(
        renderMarkdown(trimmed, { resolveLink }),
        `<p>${renderInlineReference(trimmed, { resolveLink })}</p>`,
        `ref ${ref.slug}/${ref.file}: ${trimmed.slice(0, 60)}`,
      );
    }
  }
});

test('publicContent caches pre-encoded Uint8Array + weakEtag per (pathname, config) and never caches 404s', () => {
  const utf8 = new TextEncoder();
  const paths = [
    '/shopify-va',
    '/shopify-va/setup',
    '/shopify-va/privacy',
    '/shopify-va/llms.txt',
    '/shopify-va/llms-full.txt',
    '/shopify-va/sitemap.xml',
    '/shopify-va/assets/public.css',
    '/shopify-va/og-shopify-va.png',
    '/shopify-va/skills/shopify-va',
    '/shopify-va/skills/shopify-meta-ads/references/official-meta-methods',
  ];

  for (const path of paths) {
    const first = publicContent(path, baseConfig);
    const second = publicContent(path, { ...baseConfig });
    assert.ok(first, path);
    assert.equal(first, second, `${path} should return cached PublicRouteResponse instance`);
    assert.ok(first.bodyBytes instanceof Uint8Array, `${path} has pre-encoded bodyBytes`);
    const expectedBytes = typeof first.body === 'string' ? utf8.encode(first.body) : first.body;
    assert.deepEqual(first.bodyBytes, expectedBytes, `${path} bodyBytes matches body`);
    assert.equal(first.etag, weakEtag(first.bodyBytes), `${path} ETag matches bodyBytes`);
  }

  // Static asset aliases share the same cached response.
  assert.equal(publicContent('/assets/public.css', baseConfig), publicContent('/shopify-va/assets/public.css', baseConfig));
  assert.equal(publicContent('/og-shopify-va.png', baseConfig), publicContent('/shopify-va/og-shopify-va.png', baseConfig));

  // Different config fields produce distinct cached entries without cross-contamination.
  const publicStage = publicContent('/shopify-va/setup', { ...baseConfig, launchStage: 'public', appHandle: 'shopify-va-app' })!;
  const candidateStage = publicContent('/shopify-va/setup', baseConfig)!;
  assert.notEqual(publicStage, candidateStage);
  assert.notEqual(publicStage.etag, candidateStage.etag);

  // Unknown routes return undefined and are not cached.
  for (const unknown of ['/shopify-va/missing', '/shopify-va/skills/not-a-skill', '/shopify-va/skills/shopify-va/references/nope', '/shopify-va/assets/fonts/missing.woff2']) {
    assert.equal(publicContent(unknown, baseConfig), undefined, unknown);
  }

  // Bounded config cache handles >16 distinct configs cleanly.
  for (let i = 0; i < 20; i++) {
    const res = publicContent('/shopify-va/llms.txt', { ...baseConfig, publicUrl: `https://ephemeral-${i}.example.com` });
    assert.ok(res && (res.body as string).includes(`https://ephemeral-${i}.example.com`));
  }
});

test('resolveMcpPublicRoute caches non-canonical noindex HTML separately without polluting canonical cache', () => {
  const nonCanonicalUrl = new URL('https://shopify-mcp.mktskills.com/setup');
  const first = resolveMcpPublicRoute(nonCanonicalUrl, baseConfig);
  const second = resolveMcpPublicRoute(nonCanonicalUrl, { ...baseConfig });
  assert.ok(first && first.kind === 'content');
  assert.ok(second && second.kind === 'content');
  assert.equal(first.content, second.content, 'non-canonical noindex HTML response should be cached');
  assert.equal(first.extraHeaders['X-Robots-Tag'], NOINDEX_ROBOTS_HEADER);
  assert.ok((first.content.body as string).includes('<meta name="robots" content="noindex, nofollow">'));
  assert.equal(first.content.etag, weakEtag(first.content.bodyBytes));
  assert.deepEqual(first.content.bodyBytes, new TextEncoder().encode(first.content.body as string));

  // Canonical host stays indexable and has a different ETag from the noindex variant.
  const canonical = resolveMcpPublicRoute(new URL('https://mktskills.com/shopify-va/setup'), baseConfig);
  assert.ok(canonical && canonical.kind === 'content');
  assert.equal(canonical.extraHeaders['X-Robots-Tag'], undefined);
  assert.match(canonical.content.body as string, /<meta name="robots" content="index, follow/);
  assert.notEqual(canonical.content.etag, first.content.etag);

  // Non-canonical /robots.txt is cached too.
  const r1 = resolveMcpPublicRoute(new URL('https://shopify-mcp.mktskills.com/robots.txt'), baseConfig);
  const r2 = resolveMcpPublicRoute(new URL('https://shopify-mcp.mktskills.com/robots.txt'), baseConfig);
  assert.ok(r1 && r1.kind === 'content' && r2 && r2.kind === 'content');
  assert.equal(r1.content, r2.content);
});

test('trailingSlashRedirectPath resolves all valid /shopify-va routes in O(1) and rejects unknown paths', () => {
  const { skills, references } = skillPagePaths();
  const validPaths = [
    '/shopify-va',
    '/shopify-va/setup',
    '/shopify-va/privacy',
    '/shopify-va/llms.txt',
    '/shopify-va/llms-full.txt',
    '/shopify-va/sitemap.xml',
    '/shopify-va/og-shopify-va.png',
    '/shopify-va/assets/public.css',
    ...skills,
    ...references,
  ];
  for (const path of validPaths) {
    assert.equal(trailingSlashRedirectPath(`${path}/`, baseConfig), path, `${path}/`);
    assert.equal(trailingSlashRedirectPath(`${path}///`, baseConfig), path, `${path}///`);
    assert.equal(trailingSlashRedirectPath(path, baseConfig), undefined, `${path} without trailing slash`);
  }
  assert.equal(trailingSlashRedirectPath('/shopify-va/help/', baseConfig), '/shopify-va/setup');

  for (const invalid of [
    '/',
    '/setup/',
    '/shopify-va/missing/',
    '/shopify-va/skills/',
    '/shopify-va/skills/unknown-skill/',
    '/shopify-va/skills/shopify-va/references/unknown-ref/',
    '/shopify-va/assets/fonts/unknown.woff2/',
  ]) {
    assert.equal(trailingSlashRedirectPath(invalid, baseConfig), undefined, invalid);
  }
});

test('guide Worker serves cached Uint8Array bodies across repeat GET, HEAD, 304, and 301 requests', async () => {
  const path = '/shopify-va/skills/shopify-meta-ads/references/official-meta-methods';
  const [res1, res2] = await Promise.all([siteFetch(path), siteFetch(path)]);
  assert.equal(res1.status, 200);
  assert.equal(res2.status, 200);
  assert.equal(res1.headers.get('cache-control'), PUBLIC_DOC_CACHE_CONTROL);
  assert.equal(res1.headers.get('x-content-type-options'), SECURITY_HEADERS['X-Content-Type-Options']);
  const etag = res1.headers.get('etag');
  assert.ok(etag && etag === res2.headers.get('etag'));
  const [body1, body2] = await Promise.all([res1.text(), res2.text()]);
  assert.equal(body1, body2);
  assert.ok(body1.length > 10_000);

  // HEAD returns identical headers and empty body.
  const head = await siteFetch(path, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(head.headers.get('etag'), etag);
  assert.equal(head.headers.get('cache-control'), PUBLIC_DOC_CACHE_CONTROL);
  assert.equal(await head.text(), '');

  // If-None-Match returns 304 Not Modified.
  const notMod = await siteFetch(path, { headers: { 'if-none-match': etag } });
  assert.equal(notMod.status, 304);
  assert.equal(notMod.headers.get('etag'), etag);
  assert.equal(notMod.headers.get('cache-control'), PUBLIC_DOC_CACHE_CONTROL);
  assert.equal(await notMod.text(), '');

  // Trailing slash returns 301 preserving query string; unknown trailing slash returns 404.
  const redirect = await siteFetch(`${path}/?ref=test`);
  assert.equal(redirect.status, 301);
  assert.equal(redirect.headers.get('location'), `https://mktskills.com${path}?ref=test`);

  const missing = await siteFetch('/shopify-va/skills/does-not-exist/');
  assert.equal(missing.status, 404);
});

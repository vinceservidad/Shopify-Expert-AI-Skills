import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import { Client, InMemoryTransport } from '@modelcontextprotocol/client';
import { createServer } from '../src/mcp.js';
import {
  renderHelpPage,
  renderLlmsTxt,
  renderPrivacyPage,
  renderProductPage,
  type PublicPageConfig,
} from '../src/public-pages.js';
import { publicContent } from '../src/public-routes.js';
import { APP_HOME_SCRIPT } from '../src/public-ui/app-home.js';
import { API_VERSION, QUERIES, SHOPIFY_REQUESTED_SCOPES, type Fetch } from '../src/shopify.js';

function createRng(seed = 0x5f3759df) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (max: number) => Math.floor(next() * max);
  const pick = <T>(items: readonly T[]): T => items[int(items.length)]!;
  const bool = () => next() < 0.5;
  const shuffle = <T>(items: readonly T[]): T[] => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [copy[i], copy[j]] = [copy[j]!, copy[i]!];
    }
    return copy;
  };
  return { next, int, pick, bool, shuffle };
}

const VALID_RELEASE_URL =
  'https://github.com/vinceservidad/Shopify-Expert-AI-Skills/releases/download/v0.2.4/shopify-va-toolkit-skills-only.plugin';

const baseConfig: PublicPageConfig = {
  publicUrl: 'https://shopify-mcp.mktskills.com',
  basePath: '/shopify-va',
  launchStage: 'candidate',
  pluginDownloadUrl: VALID_RELEASE_URL,
  openMcpUrl: 'https://mktskills.com/mcp/shopify-skills',
};

test('Property 1: public-pages rejects invalid pluginDownloadUrl, openMcpUrl, and basePath across 150 fuzzed configs', () => {
  const rng = createRng(0x1a2b3c4d);
  const badPorts = [':8443', ':8080', ':3000', ':9443', ':10443'];
  const badHosts = ['evil.example', 'github.com.evil.com', 'raw.githubusercontent.com', 'gitlab.com', '127.0.0.1'];
  const badQueries = ['?download=1', '?token=leak', '?redirect=https://evil.example'];
  const badHashes = ['#frag', '#javascript:alert(1)', '#section'];
  const badCreds = ['user:pass@', 'token@', 'admin:@'];
  const badSchemes = ['http://', 'javascript:', 'data:text/html,', 'ftp://'];
  const badPaths = [
    '/vinceservidad/other-repo/releases/download/v0.2.4/app.plugin',
    '/vinceservidad/Shopify-Expert-AI-Skills/releases/download/v0.2.4/app.zip',
    '/vinceservidad/Shopify-Expert-AI-Skills/releases/download/v0.2.4/nested/app.plugin',
    '/evil/Shopify-Expert-AI-Skills/releases/download/v0.2.4/app.plugin',
  ];
  const xssSuffixes = ['" onclick="alert(1)', "'><script>alert(1)</script>", '"><img src=x onerror=alert(1)>'];

  const randomTag = () => `v0.${rng.int(9)}.${rng.int(20)}`;
  const randomFile = () => `shopify-va-${rng.int(1000)}.plugin`;

  for (let i = 0; i < 150; i++) {
    const kind = i % 6;
    let badPluginUrl = VALID_RELEASE_URL;
    if (kind === 0) {
      badPluginUrl = `https://github.com${rng.pick(badPorts)}/vinceservidad/Shopify-Expert-AI-Skills/releases/download/${randomTag()}/${randomFile()}`;
    } else if (kind === 1) {
      badPluginUrl = `https://${rng.pick(badHosts)}/vinceservidad/Shopify-Expert-AI-Skills/releases/download/${randomTag()}/${randomFile()}`;
    } else if (kind === 2) {
      badPluginUrl = `https://github.com/vinceservidad/Shopify-Expert-AI-Skills/releases/download/${randomTag()}/${randomFile()}${rng.pick(badQueries)}`;
    } else if (kind === 3) {
      badPluginUrl = `https://github.com/vinceservidad/Shopify-Expert-AI-Skills/releases/download/${randomTag()}/${randomFile()}${rng.pick(badHashes)}`;
    } else if (kind === 4) {
      badPluginUrl = `https://${rng.pick(badCreds)}github.com/vinceservidad/Shopify-Expert-AI-Skills/releases/download/${randomTag()}/${randomFile()}`;
    } else {
      badPluginUrl = rng.bool()
        ? `${rng.pick(badSchemes)}github.com/vinceservidad/Shopify-Expert-AI-Skills/releases/download/${randomTag()}/${randomFile()}`
        : `https://github.com${rng.pick(badPaths)}${rng.bool() ? rng.pick(xssSuffixes) : ''}`;
    }

    const badOpenMcpVariants = [
      `http://mktskills.com/mcp/shopify-skills-${i}`,
      `https://user:pass@mktskills.com/mcp/shopify-skills-${i}`,
      `https://mktskills.com/mcp/shopify-skills-${i}?evil=1`,
      `https://mktskills.com/mcp/shopify-skills-${i}#hash`,
      `https://mktskills.com:8443/mcp/shopify-skills-${i}`,
      `javascript:alert(${i})`,
      `data:text/html,<script>alert(${i})</script>`,
      `https://mktskills.com/mcp/" onclick="alert(${i})`,
      `not-a-url-${i}`,
      `//evil.example/mcp-${i}`,
    ];
    const badOpenMcpUrl = rng.pick(badOpenMcpVariants);

    const badBasePaths = [
      '',
      '/',
      `shopify-va-${i}`,
      `/shopify-va-${i}/`,
      `/shopify//va-${i}`,
      `/UPPER-${i}`,
      `/bad-${i}?x=1`,
      `/bad-${i}#y`,
      `/bad-${i}"onclick=alert(1)`,
      `//evil.example/va-${i}`,
      `/bad_path_${i}`,
    ];
    const badBasePath = rng.pick(badBasePaths);

    const cfg: PublicPageConfig = {
      ...baseConfig,
      pluginDownloadUrl: badPluginUrl,
      openMcpUrl: badOpenMcpUrl,
      basePath: badBasePath,
    };

    const outputs = [
      renderProductPage(cfg),
      renderHelpPage(cfg),
      renderPrivacyPage(cfg),
      renderLlmsTxt(cfg),
    ];

    for (const out of outputs) {
      assert.ok(!out.includes(badPluginUrl), `Iteration ${i}: raw invalid pluginDownloadUrl emitted: ${badPluginUrl}`);
      assert.ok(!out.includes('Download skills-only plugin'), `Iteration ${i}: invalid pluginDownloadUrl should not render download CTA`);
      assert.ok(!out.includes(badOpenMcpUrl), `Iteration ${i}: raw invalid openMcpUrl emitted: ${badOpenMcpUrl}`);
      if (badBasePath.length > 1) {
        assert.ok(!out.includes(badBasePath), `Iteration ${i}: raw invalid basePath emitted: ${badBasePath}`);
      }
    }
  }

  // Valid custom config values are preserved
  const validCustom: PublicPageConfig = {
    ...baseConfig,
    basePath: '/custom-va/tools',
    pluginDownloadUrl: 'https://raw.githubusercontent.com/vinceservidad/Shopify-Expert-AI-Skills/v0.2.9/releases/v0.2.9/shopify-va-toolkit-skills-only.plugin',
    openMcpUrl: 'https://mcp.example.com/shopify-skills',
  };
  const productHtml = renderProductPage(validCustom);
  assert.ok(productHtml.includes('/custom-va/tools/setup'));
  assert.ok(productHtml.includes(validCustom.pluginDownloadUrl!));
  assert.ok(productHtml.includes(validCustom.openMcpUrl!));
});

test('Property 2: shopify_list_order_summaries rejects fuzzed PII filters before Shopify read and accepts operational filters', async () => {
  const rng = createRng(0x9e3779b9);
  const root = resolve('../skills');
  const allScopes = [...SHOPIFY_REQUESTED_SCOPES];
  const conn = { shop: 'prop-test.myshopify.com', accessToken: 'synthetic-prop-token', scopes: allScopes };

  let resolutions = 0;
  let calls = 0;

  const fetcher: Fetch = (async (_url, init) => {
    calls++;
    const body = JSON.parse((init?.body as string) ?? '{}') as { query?: string };
    assert.equal(body.query, QUERIES.orders);
    return new Response(
      JSON.stringify({ data: { orders: { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } } } }),
      { status: 200, headers: { 'Content-Type': 'application/json', 'x-shopify-api-version': API_VERSION } },
    );
  }) as Fetch;

  const server = createServer({
    skillsRoot: root,
    connection: {
      shop: conn.shop,
      scopes: conn.scopes,
      resolve: async () => {
        resolutions++;
        return conn;
      },
    },
    fetcher,
  });
  const client = new Client({ name: 'prop-test-client', version: '1.0.0' });
  const [a, b] = InMemoryTransport.createLinkedPair();
  await server.connect(b);
  await client.connect(a);

  try {
    const piiOperators = ['email', 'phone', 'first_name', 'last_name', 'name', 'address'];
    const randomizeCase = (s: string) =>
      [...s].map(ch => (rng.bool() ? ch.toUpperCase() : ch.toLowerCase())).join('');

    const values = ['alice@example.com', '+15551234567', 'Alice', 'Smith', '123 Main St', '"Jane Doe"'];
    const prefixes = ['', 'status:open ', 'status:open AND ', 'NOT ', '-', '(', 'fulfillment_status:unfulfilled OR '];
    const suffixes = ['', ' status:open', ')', ' AND tag:vip'];

    for (let i = 0; i < 120; i++) {
      const op = randomizeCase(rng.pick(piiOperators));
      const preColonWs = rng.bool() ? ' '.repeat(1 + rng.int(2)) : '';
      const postColonWs = rng.bool() ? ' '.repeat(1 + rng.int(2)) : '';
      const val = rng.pick(values);
      const query = `${rng.pick(prefixes)}${op}${preColonWs}:${postColonWs}${val}${rng.pick(suffixes)}`;

      const res = await client.callTool({ name: 'shopify_list_order_summaries', arguments: { first: 10, query } });
      assert.equal(res.isError, true, `Iteration ${i}: expected PII query to be rejected: ${JSON.stringify(query)}`);
    }
    assert.equal(resolutions, 0, 'PII queries must be rejected before resolving store credentials');
    assert.equal(calls, 0, 'PII queries must be rejected before calling Shopify');

    const validClauses = [
      'status:open',
      'status:closed',
      'status:cancelled',
      'fulfillment_status:unfulfilled',
      'fulfillment_status:shipped',
      'financial_status:paid',
      'financial_status:pending',
      "created_at:>='2026-01-01'",
      "updated_at:<'2026-12-01'",
      'tag:vip',
      'tag_not:wholesale',
    ];

    for (let i = 0; i < 40; i++) {
      const count = 1 + rng.int(3);
      const chosen = Array.from({ length: count }, () => rng.pick(validClauses));
      const joiner = rng.bool() ? ' ' : ' AND ';
      const query = chosen.join(joiner);

      const res = await client.callTool({ name: 'shopify_list_order_summaries', arguments: { first: 10, query } });
      assert.equal(res.isError, undefined, `Iteration ${i}: expected operational query to succeed: ${JSON.stringify(query)}`);
    }
    assert.equal(calls, 40, 'All 40 valid operational queries should reach Shopify');
  } finally {
    await client.close();
    await server.close();
  }
});

type Handler = (event: { preventDefault(): void }) => unknown;

class MockElement {
  textContent = '';
  value = '';
  hidden = false;
  disabled = false;
  className = '';
  children: MockElement[] = [];
  attributes = new Set<string>();
  handlers = new Map<string, Handler[]>();
  classList = { toggle() {} };
  constructor(readonly tagName: string) {}
  setAttribute(name: string) { this.attributes.add(name); }
  removeAttribute(name: string) { this.attributes.delete(name); }
  append(node: MockElement) { this.children.push(node); }
  replaceChildren() { this.children = []; }
  focus() {}
  addEventListener(event: string, handler: Handler) {
    this.handlers.set(event, [...(this.handlers.get(event) ?? []), handler]);
  }
  dispatch(event = 'click') {
    for (const handler of this.handlers.get(event) ?? []) {
      void handler({ preventDefault() {} });
    }
  }
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const flushMicrotasks = async () => {
  for (let i = 0; i < 4; i++) {
    await new Promise<void>(r => setImmediate(r));
  }
};

const jsonResp = (data: unknown) =>
  new Response(JSON.stringify(data), { status: 200, headers: { 'Content-Type': 'application/json' } });

test('Property 3: App Home out-of-order async interleaving never leaks stale shop state or duplicates disconnect warnings', async () => {
  const rng = createRng(0xdeadbeef);

  for (let trial = 0; trial < 30; trial++) {
    const shopA = `shop-a-${trial}.myshopify.com`;
    const shopB = `shop-b-${trial}.myshopify.com`;
    let currentShop = shopA;

    const elements = new Map<string, MockElement>();
    const getEl = (id: string) => {
      if (!elements.has(id)) elements.set(id, new MockElement(id));
      return elements.get(id)!;
    };

    const pending: Array<() => void> = [];

    const scheduleFetch = (fn: () => void) => {
      pending.push(fn);
    };

    const fetcher = async (path: string, options: { body?: string }) => {
      const body = options.body ? (JSON.parse(options.body) as Record<string, unknown>) : {};
      const capturedShop = currentShop;

      if (path === '/app/session') {
        const d = deferred<Response>();
        scheduleFetch(() => d.resolve(jsonResp({ shop: capturedShop, is_owner: true, permissions: ['read_products'], connections: 1 })));
        return d.promise;
      }
      if (path === '/app/connections') {
        const d = deferred<Response>();
        scheduleFetch(() =>
          d.resolve(
            jsonResp({
              shop: capturedShop,
              is_owner: true,
              connections: [{ id: `conn-${capturedShop}`, client_name: `Client ${capturedShop}`, scopes: ['read_products'], created_at: '2026-11-25T00:00:00Z' }],
            }),
          ),
        );
        return d.promise;
      }
      if (path === '/app/pairing/inspect') {
        const code = String(body.pairing_code ?? '');
        const d = deferred<Response>();
        scheduleFetch(() =>
          d.resolve(
            jsonResp({
              shop: capturedShop,
              client_name: `App-${code}`,
              return_origin: 'https://client.example',
              permissions: ['read_products'],
              expires_at: Date.now() + 600000,
              review_token: `rev-${capturedShop}-${code}`,
            }),
          ),
        );
        return d.promise;
      }
      if (path === '/app/pairing/approve') {
        const d = deferred<Response>();
        scheduleFetch(() => d.resolve(jsonResp({ approved: true, shop: capturedShop })));
        return d.promise;
      }
      if (path === '/app/checks') {
        const d = deferred<Response>();
        scheduleFetch(() =>
          d.resolve(
            jsonResp({
              shop: capturedShop,
              observedAt: '2026-11-26T00:00:00Z',
              data: { shop: { name: `Store ${capturedShop}` } },
            }),
          ),
        );
        return d.promise;
      }
      if (path === '/app/disconnect') {
        const d = deferred<Response>();
        scheduleFetch(() => d.resolve(jsonResp({ disconnected: true })));
        return d.promise;
      }
      throw new Error(`Unexpected path: ${path}`);
    };

    const scopesApi = {
      query: async () => {
        const capturedShop = currentShop;
        const d = deferred<{ granted: string[] }>();
        scheduleFetch(() =>
          d.resolve({
            granted: capturedShop === shopA ? [] : ['read_reports', 'read_discounts', 'read_themes', 'read_customers'],
          }),
        );
        return d.promise;
      },
      request: async () => {
        const capturedShop = currentShop;
        const d = deferred<{ detail: { declined: string[] } }>();
        scheduleFetch(() =>
          d.resolve({
            detail: { declined: capturedShop === shopA ? ['read_reports'] : [] },
          }),
        );
        return d.promise;
      },
    };

    runInNewContext(APP_HOME_SCRIPT, {
      document: {
        getElementById: getEl,
        createElement: (tag: string) => new MockElement(tag),
        querySelectorAll: () => [getEl('read-shop'), getEl('read-products'), getEl('read-orders'), getEl('next-page')],
      },
      window: {
        shopify: {
          idToken: async () => 'synthetic-token',
          scopes: scopesApi,
        },
      },
      fetch: fetcher,
      AbortSignal,
    });

    // Wait for initial idToken() microtask, then resolve shopA session & connections
    await flushMicrotasks();
    while (pending.length > 0) {
      pending.shift()!();
      await flushMicrotasks();
    }

    // Trigger randomized operations on shopA
    getEl('pairing-code').value = 'code-a';
    getEl('pairing-code').dispatch('input');
    getEl('inspect-pairing').dispatch();
    await flushMicrotasks();

    // On odd trials, resolve inspect first and start an in-flight approve-pairing before switching to shopB
    if (trial % 2 === 1) {
      while (pending.length > 0) {
        pending.shift()!();
        await flushMicrotasks();
      }
      getEl('approve-pairing').dispatch();
    }

    getEl('read-shop').dispatch();
    getEl('request-optional-scopes').dispatch();
    await flushMicrotasks();

    // Test disconnect confirmation idempotency on shopA card if rendered
    const cards = getEl('connections-list').children;
    for (const card of cards) {
      const disconnectBtn = card.children.find(c => c.tagName === 'button' && c.textContent === 'Disconnect');
      if (disconnectBtn) {
        disconnectBtn.dispatch();
        disconnectBtn.dispatch();
        const warnCount = card.children.filter(c => c.tagName === 'p' && c.textContent.includes('stops future access')).length;
        assert.equal(warnCount, 1, `Trial ${trial}: disconnect clicks must not append duplicate warnings`);
      }
    }

    // Now transition to shopB before resolving shopA's in-flight inspect/approve/checks/optional-scopes
    currentShop = shopB;
    getEl('retry-session').dispatch();
    await flushMicrotasks();

    // Randomly interleave resolving shopA's stale promises and shopB's new promises
    let guard = 0;
    while (pending.length > 0 && guard < 200) {
      guard++;
      const idx = rng.int(pending.length);
      const [resolveOne] = pending.splice(idx, 1);
      resolveOne!();
      await flushMicrotasks();

      // Occasionally trigger shopB actions mid-flight
      if (guard === 2) {
        getEl('pairing-code').value = 'code-b';
        getEl('pairing-code').dispatch('input');
        getEl('inspect-pairing').dispatch();
        getEl('read-shop').dispatch();
      }
    }

    // Assert final state belongs strictly to shopB, never overwritten by stale shopA
    assert.ok(
      getEl('session-status').textContent.includes(shopB),
      `Trial ${trial}: session-status should reflect ${shopB}, got: ${getEl('session-status').textContent}`,
    );
    assert.ok(
      !getEl('session-status').textContent.includes(shopA),
      `Trial ${trial}: session-status leaked stale ${shopA}`,
    );
    assert.equal(
      getEl('optional-scopes-status').textContent,
      'All extra read permissions are granted.',
      `Trial ${trial}: optional-scopes-status leaked stale shopA state: ${getEl('optional-scopes-status').textContent}`,
    );

    const factsText = getEl('pairing-facts').children.map(c => c.textContent).join(' ');
    assert.ok(!factsText.includes(shopA), `Trial ${trial}: pairing-facts leaked stale ${shopA}: ${factsText}`);

    assert.ok(
      !getEl('pairing-status').textContent.includes(shopA),
      `Trial ${trial}: pairing-status leaked stale ${shopA}`,
    );

    const evidenceText = getEl('evidence-result').children.map(c => c.textContent).join(' ');
    assert.ok(!evidenceText.includes(shopA), `Trial ${trial}: evidence-result leaked stale ${shopA}: ${evidenceText}`);

    // Verify no card in connections-list has duplicate disconnect warnings
    for (const card of getEl('connections-list').children) {
      const warnings = card.children.filter(c => c.tagName === 'p' && c.textContent.includes('stops future access'));
      assert.ok(warnings.length <= 1, `Trial ${trial}: duplicate disconnect warning found (${warnings.length})`);
    }
  }
});

const VOID_ELEMENTS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

function findStrongInsideParagraphOrListItem(html: string): Array<{ tag: string; context: string }> {
  const violations: Array<{ tag: string; context: string }> = [];
  const stack: string[] = [];
  let i = 0;

  while (i < html.length) {
    const lt = html.indexOf('<', i);
    if (lt === -1) break;

    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4);
      i = end === -1 ? html.length : end + 3;
      continue;
    }

    if (html.startsWith('<!', lt)) {
      const gt = html.indexOf('>', lt + 2);
      i = gt === -1 ? html.length : gt + 1;
      continue;
    }

    // Find tag end respecting quoted attributes
    let quote: string | null = null;
    let gt = -1;
    for (let j = lt + 1; j < html.length; j++) {
      const ch = html[j]!;
      if (quote) {
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '>') {
        gt = j;
        break;
      }
    }
    if (gt === -1) break;

    const rawTag = html.slice(lt + 1, gt).trim();
    i = gt + 1;

    if (!rawTag) continue;

    if (rawTag.startsWith('/')) {
      const closeName = rawTag.slice(1).trim().split(/\s+/)[0]?.toLowerCase() ?? '';
      const idx = stack.lastIndexOf(closeName);
      if (idx !== -1) {
        stack.length = idx;
      }
      continue;
    }

    const match = /^([a-zA-Z][a-zA-Z0-9-]*)/.exec(rawTag);
    if (!match) continue;
    const tagName = match[1]!.toLowerCase();
    const selfClosing = rawTag.endsWith('/') || VOID_ELEMENTS.has(tagName);

    if (tagName === 'script' || tagName === 'style') {
      if (!selfClosing) {
        const closeRe = new RegExp(`</${tagName}\\s*>`, 'i');
        const rest = html.slice(i);
        const closeMatch = closeRe.exec(rest);
        i = closeMatch ? i + closeMatch.index + closeMatch[0].length : html.length;
      }
      continue;
    }

    if (tagName === 'strong') {
      const enclosing = [...stack].reverse().find(t => t === 'p' || t === 'li');
      if (enclosing) {
        violations.push({
          tag: enclosing,
          context: html.slice(Math.max(0, lt - 40), Math.min(html.length, gt + 40)),
        });
      }
    }

    if (!selfClosing) {
      stack.push(tagName);
    }
  }

  return violations;
}

test('Property 4: stack-based HTML parser verifies zero <strong> inside <p> or <li> on public pages (including nested lists)', () => {
  // Self-test: nested list that defeats nesting-blind regexes must be caught by the stack parser
  const nestedSample = '<ul><li>Outer <ul><li>Inner</li></ul> and <strong>bold after nested list</strong></li></ul>';
  const sampleViolations = findStrongInsideParagraphOrListItem(nestedSample);
  assert.equal(sampleViolations.length, 1, 'Stack-based parser must detect <strong> inside <li> across nested <ul>');
  assert.equal(sampleViolations[0]!.tag, 'li');

  for (const path of ['/shopify-va', '/shopify-va/setup', '/shopify-va/privacy']) {
    const content = publicContent(path, baseConfig);
    assert.ok(content && typeof content.body === 'string', `Missing rendered content for ${path}`);
    const violations = findStrongInsideParagraphOrListItem(content.body);
    assert.deepEqual(
      violations,
      [],
      `${path} must have zero <strong> tags inside <p> or <li> (found ${JSON.stringify(violations)})`,
    );
  }
});

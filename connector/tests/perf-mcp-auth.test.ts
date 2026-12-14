import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, createHmac, randomBytes } from 'node:crypto';
import { createServer as createHttpServer } from 'node:http';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import express from 'express';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/server';
import { ShopifyOAuth } from '../src/auth.js';
import { createCachedCatalog, listSkills, readSkill } from '../src/catalog.js';
import { createApp } from '../src/http.js';
import { createServer, createSkillsOnlyServer, staticToolsListResponse, TOOLKIT_TOOL_COUNT } from '../src/mcp.js';
import { ConnectorError, SHOPIFY_SCOPES, type Fetch } from '../src/shopify.js';
import { SecretStore } from '../src/store.js';

const CLIENT_ID = 'synthetic-perf-app';
const SECRET = 'synthetic-perf-secret';
const shopA = 'synthetic-perf-a.myshopify.com';
const skillsRoot = resolve('../skills');
const jsonResponse = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } });

function makeJwt(shop = shopA, overrides: Record<string, unknown> = {}, nowSec = Math.floor(Date.now() / 1000)) {
  const head = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({
    iss: `https://${shop}/admin`,
    dest: `https://${shop}`,
    aud: CLIENT_ID,
    sub: '12345',
    iat: nowSec,
    nbf: nowSec - 1,
    exp: nowSec + 60,
    sid: 'synthetic-session',
    jti: randomBytes(16).toString('hex'),
    ...overrides,
  })).toString('base64url');
  const sig = createHmac('sha256', SECRET).update(`${head}.${payload}`).digest('base64url');
  return `${head}.${payload}.${sig}`;
}

async function setupPublicApp() {
  const store = new SecretStore(':memory:', randomBytes(32));
  const listener = createHttpServer();
  await new Promise<void>(r => listener.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${(listener.address() as { port: number }).port}`;
  let onlineExchanges = 0;
  let offlineExchanges = 0;
  const auth = new ShopifyOAuth({
    mode: 'public',
    publicUrl: base,
    clientId: CLIENT_ID,
    clientSecret: SECRET,
    store,
    fetcher: (async (url, init) => {
      const shop = new URL(String(url)).hostname;
      const body = JSON.parse(init?.body as string) as Record<string, string>;
      if (body.requested_token_type?.endsWith('online-access-token')) {
        onlineExchanges++;
        return jsonResponse({
          access_token: `synthetic-online-${shop}-${onlineExchanges}`,
          scope: SHOPIFY_SCOPES.join(','),
          expires_in: 86400,
          associated_user_scope: SHOPIFY_SCOPES.join(','),
          associated_user: { id: 12345, account_owner: true },
        });
      }
      offlineExchanges++;
      return jsonResponse({
        access_token: `synthetic-offline-${shop}-${offlineExchanges}`,
        scope: SHOPIFY_SCOPES.join(','),
        expires_in: 3600,
        refresh_token: `synthetic-refresh-${offlineExchanges}`,
        refresh_token_expires_in: 7776000,
      });
    }) as Fetch,
  });
  const app = express();
  app.disable('x-powered-by');
  auth.installWebhooks(app);
  app.use(express.json({ limit: '32kb' }), express.urlencoded({ extended: false }));
  auth.install(app);
  listener.on('request', app);

  const post = (path: string, body: unknown, bearer: string, headers: Record<string, string> = {}) =>
    fetch(`${base}${path}`, {
      method: 'POST',
      redirect: 'manual',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${bearer}`, Origin: base, ...headers },
      body: JSON.stringify(body),
    });

  const webhook = (shop = shopA, topic = 'app/uninstalled', id = randomBytes(16).toString('hex')) => {
    const raw = JSON.stringify(topic === 'app/uninstalled' ? { myshopify_domain: shop } : { shop_domain: shop });
    return fetch(`${base}/webhooks/shopify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Shop-Domain': shop,
        'X-Shopify-Topic': topic,
        'X-Shopify-Event-Id': id,
        'X-Shopify-Hmac-SHA256': createHmac('sha256', SECRET).update(raw).digest('base64'),
      },
      body: raw,
    });
  };

  async function pairAndComplete() {
    const reg = await post('/register', { client_name: 'Perf Client', redirect_uris: ['https://client.example/cb'] }, '');
    const { client_id } = await reg.json() as { client_id: string };
    const verifier = randomBytes(32).toString('base64url');
    const query = new URLSearchParams({
      client_id,
      redirect_uri: 'https://client.example/cb',
      response_type: 'code',
      resource: `${base}/mcp`,
      state: 's1',
      code_challenge: createHash('sha256').update(verifier).digest('base64url'),
      code_challenge_method: 'S256',
    });
    const authRes = await fetch(`${base}/authorize?${query}`);
    const cookie = authRes.headers.get('set-cookie')!.split(';')[0]!;
    const html = await authRes.text();
    const id = /name="request" value="([^"]+)"/.exec(html)![1]!;
    const code = /id="pairing-code">([^<]+)</.exec(html)![1]!;
    const sessionJwt = makeJwt(shopA);
    const inspect = await post('/app/pairing/inspect', { pairing_code: code }, sessionJwt);
    const { review_token } = await inspect.json() as { review_token: string };
    const approve = await post('/app/pairing/approve', { pairing_code: code, review_token }, sessionJwt);
    assert.equal(approve.status, 200);
    const complete = await post('/oauth/public/complete', { request: id }, sessionJwt, { Cookie: cookie });
    assert.equal(complete.status, 302);
    const location = new URL(complete.headers.get('location')!);
    const tokRes = await post('/token', {
      grant_type: 'authorization_code',
      client_id,
      code: location.searchParams.get('code'),
      code_verifier: verifier,
      redirect_uri: 'https://client.example/cb',
      resource: `${base}/mcp`,
    }, '');
    assert.equal(tokRes.status, 200);
    const tokens = await tokRes.json() as { access_token: string; refresh_token: string };
    return { tokens, sessionJwt };
  }

  return {
    base,
    store,
    auth,
    post,
    webhook,
    pairAndComplete,
    counts: () => ({ onlineExchanges, offlineExchanges }),
    close: async () => {
      listener.closeAllConnections();
      await new Promise<void>(r => listener.close(() => r()));
      store.close();
    },
  };
}

test('appConnection caches verified online token exchange, invalidates on lifecycle.generation change, and respects claims.exp', async t => {
  const f = await setupPublicApp();
  let fakeNow = Date.now();
  t.mock.method(Date, 'now', () => fakeNow);
  try {
    const nowSec = Math.floor(fakeNow / 1000);
    const sessionJwt = makeJwt(shopA, { iat: nowSec, nbf: nowSec - 1, exp: nowSec + 30 }, nowSec);

    // First call hits Shopify token exchange.
    const r1 = await f.post('/app/session', {}, sessionJwt);
    assert.equal(r1.status, 200);
    assert.equal(f.counts().onlineExchanges, 1);

    // Repeat calls with same valid session token hit the cache (0 additional Shopify exchanges).
    const r2 = await f.post('/app/session', {}, sessionJwt);
    assert.equal(r2.status, 200);
    const r3 = await fetch(`${f.base}/app/connections`, { headers: { Authorization: `Bearer ${sessionJwt}` } });
    assert.equal(r3.status, 200);
    assert.equal(f.counts().onlineExchanges, 1, 'Online token exchange is cached across /app/* calls');

    // Uninstall webhook rotates lifecycle.generation and sets revokedBefore -> immediately invalidates cached token.
    const wh = await f.webhook(shopA, 'app/uninstalled');
    assert.equal(wh.status, 200);
    const rAfterUninstall = await f.post('/app/session', {}, sessionJwt);
    assert.equal(rAfterUninstall.status, 401, 'Uninstall immediately invalidates cached session token');
    assert.equal(f.counts().onlineExchanges, 1, 'Revoked session token rejected before exchange');

    // Fresh token issued after uninstall barrier succeeds and caches, then expires at claims.exp.
    fakeNow += 2000;
    const afterSec = Math.floor(fakeNow / 1000);
    const freshJwt = makeJwt(shopA, { iat: afterSec, nbf: afterSec - 1, exp: afterSec + 20 }, afterSec);
    assert.equal((await f.post('/app/session', {}, freshJwt)).status, 200);
    assert.equal(f.counts().onlineExchanges, 2);
    assert.equal((await f.post('/app/session', {}, freshJwt)).status, 200);
    assert.equal(f.counts().onlineExchanges, 2);

    // Advance past claims.exp -> rejected immediately.
    fakeNow += 21_000;
    assert.equal((await f.post('/app/session', {}, freshJwt)).status, 401, 'Expired JWT is never served from cache');
    assert.equal(f.counts().onlineExchanges, 2);
  } finally {
    await f.close();
  }
});

test('auth.connection deduplicates store reads per call and preserves immediate /app/disconnect revocation', async () => {
  const f = await setupPublicApp();
  try {
    const { tokens, sessionJwt } = await f.pairAndComplete();

    // Spy on store.get() to count exact reads during a single auth.connection() call.
    const keysRead: string[] = [];
    const originalGet = f.store.get.bind(f.store);
    f.store.get = (<T>(key: string): T | undefined => {
      keysRead.push(key);
      return originalGet<T>(key);
    }) as typeof f.store.get;

    const conn = await f.auth.connection(tokens.access_token);
    assert.equal(conn?.shop, shopA);
    // Each required key must be read at most once (access, grant, shop-lifecycle, installation = 4 reads, down from 7).
    assert.equal(keysRead.length, 4, `Expected 4 deduplicated reads, got ${keysRead.length}: ${keysRead.join(', ')}`);
    assert.equal(new Set(keysRead).size, 4, `Duplicate store.get() calls detected: ${keysRead.join(', ')}`);

    // Immediate disconnect revocation must take effect on the very next call (no cross-request bearer cache).
    const listRes = await fetch(`${f.base}/app/connections`, { headers: { Authorization: `Bearer ${sessionJwt}` } });
    const { connections } = await listRes.json() as { connections: { id: string }[] };
    assert.equal(connections.length, 1);
    const disc = await f.post('/app/disconnect', { connection_id: connections[0]!.id }, sessionJwt);
    assert.equal(disc.status, 200);
    assert.equal(await f.auth.connection(tokens.access_token), undefined, 'Disconnected bearer token is rejected immediately');
  } finally {
    await f.close();
  }
});

test('staticToolsListResponse matches live McpServer tools/list output and preserves JSON-RPC id and header validation', async () => {
  const validHeaders = {
    accept: 'application/json, text/event-stream',
    contentType: 'application/json',
    protocolVersion: '2025-11-25',
  };

  for (const variant of ['full', 'skills-only'] as const) {
    const server = variant === 'full' ? createServer({ skillsRoot }) : createSkillsOnlyServer({ skillsRoot });
    const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    await server.connect(transport);
    const liveRes = await transport.handleRequest(new Request('http://localhost/mcp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'MCP-Protocol-Version': '2025-11-25' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 'req-42', method: 'tools/list' }),
    }));
    const liveJson = await liveRes.json() as { jsonrpc: string; id: string; result: { tools: unknown[] } };
    await server.close();

    const fastRaw = await staticToolsListResponse(variant, { jsonrpc: '2.0', id: 'req-42', method: 'tools/list' }, validHeaders);
    assert.ok(fastRaw, `Expected fast-path response for ${variant}`);
    const fastJson = JSON.parse(fastRaw) as typeof liveJson;
    assert.deepEqual(fastJson, liveJson, `${variant} fast-path payload must match live McpServer output`);
    assert.equal(fastJson.result.tools.length, variant === 'full' ? TOOLKIT_TOOL_COUNT : 4);

    // Numeric id preserved.
    const numRaw = await staticToolsListResponse(variant, { jsonrpc: '2.0', id: 7, method: 'tools/list', params: {} }, validHeaders);
    assert.equal(JSON.parse(numRaw!).id, 7);
  }

  // Invalid headers / unsupported protocol version / non-tools/list fall back (return undefined).
  assert.equal(await staticToolsListResponse('full', { jsonrpc: '2.0', id: 1, method: 'tools/list' }, { ...validHeaders, protocolVersion: '1999-01-01' }), undefined);
  assert.equal(await staticToolsListResponse('full', { jsonrpc: '2.0', id: 1, method: 'tools/list' }, { ...validHeaders, accept: 'application/json' }), undefined);
  assert.equal(await staticToolsListResponse('full', { jsonrpc: '2.0', id: 1, method: 'tools/list' }, { ...validHeaders, contentType: 'text/plain' }), undefined);
  assert.equal(await staticToolsListResponse('full', { jsonrpc: '2.0', id: 1, method: 'tools/call' }, validHeaders), undefined);
  assert.equal(await staticToolsListResponse('full', { jsonrpc: '2.0', id: 1, method: 'tools/list', params: { cursor: 'abc' } }, validHeaders), undefined);

  // Verify HTTP endpoint serves fast-path tools/list and still rejects unsupported protocol version via transport fallback.
  const store = new SecretStore(':memory:', randomBytes(32));
  const listener = createHttpServer();
  await new Promise<void>(r => listener.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${(listener.address() as { port: number }).port}`;
  const { app } = createApp({ store, publicUrl: base, clientId: CLIENT_ID, clientSecret: SECRET, skillsRoot });
  listener.on('request', app);
  try {
    const ok = await fetch(`${base}/mcp/shopify-skills`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 99, method: 'tools/list' }),
    });
    assert.equal(ok.status, 200);
    const body = await ok.json() as { id: number; result: { tools: unknown[] } };
    assert.equal(body.id, 99);
    assert.equal(body.result.tools.length, 4);

    const badProto = await fetch(`${base}/mcp/shopify-skills`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'MCP-Protocol-Version': '1999-01-01' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 100, method: 'tools/list' }),
    });
    assert.equal(badProto.status, 400, 'Unsupported protocol version must still be rejected by transport');
  } finally {
    listener.closeAllConnections();
    await new Promise<void>(r => listener.close(() => r()));
    store.close();
  }
});

test('createCachedCatalog matches uncached catalog, avoids repeat disk reads, and does not cache invalid paths', async () => {
  const cached = createCachedCatalog(skillsRoot);
  const [uncachedList, cachedList1, cachedList2] = await Promise.all([
    listSkills(skillsRoot),
    cached.list(),
    cached.list(),
  ]);
  assert.deepEqual(cachedList1, uncachedList);
  assert.equal(cachedList1, cachedList2, 'Cached list returns memoized array');

  const uncachedSkill = await readSkill(skillsRoot, 'shopify-va');
  const cachedSkill = await cached.read('shopify-va');
  assert.equal(cachedSkill, uncachedSkill);

  // Invalid/missing paths still reject with ConnectorError and are not poisoned in cache.
  await assert.rejects(cached.read('../escape'), ConnectorError);
  await assert.rejects(cached.read('shopify-does-not-exist'), ConnectorError);

  // Verify memoization against a temp skill directory: after first read, mutating the file does not re-read disk.
  const dir = await mkdtemp(join(tmpdir(), 'toolkit-cached-catalog-'));
  try {
    const skillDir = join(dir, 'shopify-temp');
    await mkdir(skillDir, { recursive: true });
    await writeFile(join(skillDir, 'SKILL.md'), '---\nname: shopify-temp\ndescription: Initial description.\n---\nBody v1\n');
    const tempCached = createCachedCatalog(dir);
    assert.equal((await tempCached.list())[0]?.description, 'Initial description.');
    assert.match(await tempCached.read('shopify-temp'), /Body v1/);
    await writeFile(join(skillDir, 'SKILL.md'), '---\nname: shopify-temp\ndescription: Updated description.\n---\nBody v2\n');
    // Cached catalog still serves memoized v1, while uncached listSkills/readSkill sees v2 immediately.
    assert.equal((await tempCached.list())[0]?.description, 'Initial description.');
    assert.match(await tempCached.read('shopify-temp'), /Body v1/);
    assert.equal((await listSkills(dir))[0]?.description, 'Updated description.');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('SecretStore uses WAL + FULL synchronous mode, supports atomic batch writes, and throttles cleanup while enforcing expiry on reads', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'toolkit-wal-store-'));
  const filename = join(dir, 'records.sqlite');
  let fakeNow = 1_000_000;
  t.mock.method(Date, 'now', () => fakeNow);
  const store = new SecretStore(filename, randomBytes(32));
  const inspector = new DatabaseSync(filename);
  try {
    const modeRow = inspector.prepare('PRAGMA journal_mode').get() as { journal_mode: string };
    assert.equal(modeRow.journal_mode.toLowerCase(), 'wal');

    // Atomic batch commit.
    store.batch(() => {
      store.put('grant:b1', { n: 1 }, 60, shopA);
      store.put('grant:b2', { n: 2 }, 60, shopA);
      store.put('grant:b3', { n: 3 }, 1, shopA);
    });
    assert.deepEqual(store.get('grant:b1'), { n: 1 });
    assert.deepEqual(store.get('grant:b2'), { n: 2 });

    // Atomic batch rollback on error.
    assert.throws(() => {
      store.batch(() => {
        store.put('grant:rollback-1', { ok: true }, 60, shopA);
        throw new Error('synthetic-batch-abort');
      });
    }, /synthetic-batch-abort/);
    assert.equal(store.get('grant:rollback-1'), undefined, 'Failed batch rolls back prior writes');

    // Expired row is hidden immediately on read even before throttled cleanup runs.
    fakeNow += 2_000;
    assert.equal(store.get('grant:b3'), undefined, 'Expired record hidden on read');
    store.put('grant:b4', { n: 4 }, 120, shopA);
    // Still within 60s cleanup throttle -> raw row count includes expired grant:b3 until cleanup runs.
    assert.equal((inspector.prepare('SELECT COUNT(*) AS c FROM records').get() as { c: number }).c, 4);

    // Advance >= 60s -> next put() triggers throttled cleanup and removes expired rows (b1, b2, b3), keeping b4 and b5.
    fakeNow += 60_000;
    store.put('grant:b5', { n: 5 }, 60, shopA);
    assert.equal((inspector.prepare('SELECT COUNT(*) AS c FROM records').get() as { c: number }).c, 2, 'Throttled cleanup sweeps expired rows after 60s');
  } finally {
    store.close();
    inspector.close();
    await rm(dir, { recursive: true, force: true });
  }
});

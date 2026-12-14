import express, { type Request } from 'express';
import { hostHeaderValidation, originValidation } from '@modelcontextprotocol/express';
import { NodeStreamableHTTPServerTransport } from '@modelcontextprotocol/node';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ShopifyOAuth, type AuthOptions } from './auth.js';
import { createCachedCatalog, discoverSkillsRoot } from './catalog.js';
import { CONNECTOR_VERSION, createServer, createSkillsOnlyServer, staticToolsListResponse, TOOLKIT_TOOL_COUNT } from './mcp.js';
import { SecretStore } from './store.js';
import type { Fetch } from './shopify.js';
import { installAppChecks } from './app-checks.js';
import { renderAppHome, type PublicPageConfig } from './public-pages.js';
import { etagMatches, publicContent, SECURITY_HEADERS, trailingSlashRedirectPath } from './public-routes.js';

export function createApp(options: AuthOptions & PublicPageConfig & { skillsRoot: string; upstreamFetcher?: Fetch }) {
  const base = new URL(options.publicUrl), host = base.hostname;
  // The SDK factory parses JSON immediately. Compose its guards explicitly so signed webhooks retain raw bytes.
  const app = express();
  const validateOrigin = originValidation([host]);
  app.use(hostHeaderValidation([host]), (request, response, next) => {
    if (request.path === '/mcp/shopify-skills') { next(); return; }
    validateOrigin(request, response, next);
  });
  app.disable('x-powered-by');
  app.use((request, response, next) => {
    response.set(SECURITY_HEADERS);
    if (request.get('host') !== base.host) { response.status(403).json({ error: 'host_not_allowed' }); return; }
    const origin = request.get('origin');
    if (request.path !== '/mcp/shopify-skills' && origin && origin !== base.origin) { response.status(403).json({ error: 'origin_not_allowed' }); return; }
    next();
  });
  const auth = new ShopifyOAuth({ ...options, renderAppHome: options.renderAppHome ?? renderAppHome });
  auth.installWebhooks(app);
  app.use(express.json({ limit: '32kb' }), express.urlencoded({ extended: false, limit: '8kb' }));
  auth.install(app);
  app.get('/health', (_request, response) => response.json({ status: 'ok', name: 'shopify-va-toolkit', mode: 'read-only', version: CONNECTOR_VERSION, authMode: options.mode ?? 'custom', tools: TOOLKIT_TOOL_COUNT, skills: 19 }));
  if (options.mode === 'public') installAppChecks(app, auth, options.upstreamFetcher);
  app.get(['/', '/shopify-va', '/shopify-va/', '/help', '/setup', '/privacy', '/shopify-va/help', '/shopify-va/setup', '/shopify-va/privacy', '/llms.txt', '/shopify-va/llms.txt', '/llms-full.txt', '/shopify-va/llms-full.txt', '/og-shopify-va.png', '/shopify-va/og-shopify-va.png', '/assets/public.css', '/shopify-va/assets/public.css', '/assets/theme.js', '/shopify-va/assets/theme.js', '/assets/hero.js', '/shopify-va/assets/hero.js', '/assets/sequence.js', '/shopify-va/assets/sequence.js', '/assets/app-home.js', '/shopify-va/sitemap.xml', /^\/shopify-va\/skills\/[a-z0-9-]+(?:\/references\/[a-z0-9-]+)?\/?$/], (request, response) => {
    const searchIndex = request.originalUrl.indexOf('?');
    const search = searchIndex >= 0 ? request.originalUrl.slice(searchIndex) : '';
    if (request.path === '/shopify-va/help' || request.path === '/shopify-va/help/') {
      response.status(301).set('Location', `/shopify-va/setup${search}`).end();
      return;
    }
    const redirectPath = trailingSlashRedirectPath(request.path, options);
    if (redirectPath) {
      response.status(301).set('Location', `${redirectPath}${search}`).end();
      return;
    }
    const content = publicContent(request.path, options);
    if (!content) { response.status(404).end(); return; }
    response.set('Cache-Control', content.cacheControl);
    response.set('ETag', content.etag);
    if (etagMatches(request.get('if-none-match'), content.etag)) {
      response.status(304).end();
      return;
    }
    response.type(content.contentType).send(typeof content.body === 'string' ? content.body : Buffer.from(content.body));
  });
  const catalog = createCachedCatalog(options.skillsRoot);
  app.all('/mcp/shopify-skills', async (request: Request, response) => {
    response.set({
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id',
      'Access-Control-Expose-Headers': 'Mcp-Session-Id',
    });
    if (request.method === 'OPTIONS') { response.status(204).end(); return; }
    if (request.method !== 'POST') { response.set('Allow', 'POST, OPTIONS').status(405).end(); return; }
    const accept = request.get('accept') ?? '';
    if (!accept.includes('application/json') || !accept.includes('text/event-stream')) {
      request.headers.accept = 'application/json, text/event-stream';
    }
    const fast = await staticToolsListResponse('skills-only', request.body, {
      accept: request.headers.accept,
      contentType: request.get('content-type'),
      protocolVersion: request.get('mcp-protocol-version'),
    });
    if (fast !== undefined) { response.status(200).type('application/json').send(fast); return; }
    const server = createSkillsOnlyServer({ skillsRoot: options.skillsRoot, catalog });
    const transport = new NodeStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    response.on('close', () => { void server.close(); });
    await server.connect(transport);
    await transport.handleRequest(request, response, request.body);
  });
  app.all('/mcp', async (request: Request, response) => {
    const match = /^Bearer ([A-Za-z0-9_-]{43})$/.exec(request.get('authorization') ?? '');
    const connection = match?.[1] ? await auth.connection(match[1]) : undefined;
    if (!connection) {
      response.set('WWW-Authenticate', `Bearer resource_metadata="${options.publicUrl}/.well-known/oauth-protected-resource/mcp", scope="shopify:read"`);
      response.status(401).json({ error: 'invalid_token' }); return;
    }
    if (request.method !== 'POST') { response.set('Allow', 'POST').status(405).end(); return; }
    const fast = await staticToolsListResponse('full', request.body, {
      accept: request.get('accept'),
      contentType: request.get('content-type'),
      protocolVersion: request.get('mcp-protocol-version'),
    });
    if (fast !== undefined) { response.status(200).type('application/json').send(fast); return; }
    // Each request gets a server tied to its own authenticated grant. No shared store token.
    const server = createServer({ skillsRoot: options.skillsRoot, catalog, connection, fetcher: options.upstreamFetcher });
    const transport = new NodeStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    response.on('close', () => { void server.close(); });
    await server.connect(transport);
    await transport.handleRequest(request, response, request.body);
  });
  app.use((_error: unknown, _request: Request, response: express.Response, _next: express.NextFunction) => {
    const status = _error instanceof SyntaxError ? 400 : 500;
    if (!response.headersSent) response.status(status).json({ error: status === 400 ? 'invalid_request' : 'request_failed' });
  });
  return { app, auth };
}

async function main() {
  const clientId = process.env.SHOPIFY_CLIENT_ID, clientSecret = process.env.SHOPIFY_CLIENT_SECRET;
  const key = process.env.CONNECTOR_STORAGE_KEY, publicUrl = process.env.PUBLIC_URL;
  if (!clientId || !clientSecret || !key || !publicUrl) throw new Error('Missing OAuth environment configuration.');
  const store = new SecretStore(process.env.CONNECTOR_DATABASE ?? resolve('data/connector.sqlite'), Buffer.from(key, 'base64'));
  store.startCleanup();
  const mode = process.env.SHOPIFY_AUTH_MODE ?? 'custom';
  if (mode !== 'custom' && mode !== 'public') throw new Error('SHOPIFY_AUTH_MODE must be custom or public.');
  const { app } = createApp({ clientId, clientSecret, publicUrl, store, mode, skillsRoot: await discoverSkillsRoot(),
    publicAppHandle: process.env.SHOPIFY_PUBLIC_APP_HANDLE, publicInstallUrl: process.env.SHOPIFY_PUBLIC_INSTALL_URL,
    launchStage: process.env.PUBLIC_LAUNCH_STAGE === 'public' ? 'public' : 'candidate', pluginDownloadUrl: process.env.PLUGIN_DOWNLOAD_URL });
  const port = Number(process.env.PORT ?? '8788');
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT.');
  const listener = app.listen(port, process.env.HOST ?? '127.0.0.1', () => console.error(`Shopify VA Toolkit listening on port ${port}; read-only OAuth MCP.`));
  for (const event of ['SIGINT', 'SIGTERM'] as const) process.once(event, () => listener.close(() => { store.close(); process.exit(0); }));
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(() => { console.error('HTTP connector startup failed. Check OAuth credentials, PUBLIC_URL, storage key and database permissions.'); process.exit(1); });
}

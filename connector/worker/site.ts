import { etagMatches, publicContent, SECURITY_HEADERS, trailingSlashRedirectPath } from '../src/public-routes.js';

interface GuideEnv {
  PUBLIC_SITE_URL: string;
  CONNECTOR_PUBLIC_URL: string;
  PUBLIC_LAUNCH_STAGE: string;
  SHOPIFY_PUBLIC_APP_HANDLE: string;
  PLUGIN_DOWNLOAD_URL: string;
  OPEN_MCP_URL?: string;
}

/** Mount only /shopify-va* on the main brand domain; the existing Marketing Skills site keeps its other routes. */
export default {
  async fetch(request: Request, env: GuideEnv): Promise<Response> {
    const url = new URL(request.url), site = new URL(env.PUBLIC_SITE_URL);
    if (url.origin !== site.origin || request.headers.get('host') !== site.host) return Response.json({ error: 'host_not_allowed' }, { status: 403, headers: SECURITY_HEADERS });
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers: { ...SECURITY_HEADERS, Allow: 'GET, HEAD' } });
    if (!url.pathname.startsWith('/shopify-va')) return new Response('Page not found', { status: 404, headers: SECURITY_HEADERS });
    // The setup guide moved from /shopify-va/help; keep old links and search results working.
    if (url.pathname === '/shopify-va/help' || url.pathname === '/shopify-va/help/') {
      return new Response(null, { status: 301, headers: { ...SECURITY_HEADERS, Location: `${site.origin}/shopify-va/setup${url.search}` } });
    }
    const config = {
      publicUrl: env.CONNECTOR_PUBLIC_URL,
      basePath: '/shopify-va',
      appHandle: env.SHOPIFY_PUBLIC_APP_HANDLE || undefined,
      pluginDownloadUrl: env.PLUGIN_DOWNLOAD_URL || undefined,
      openMcpUrl: env.OPEN_MCP_URL || undefined,
      launchStage: env.PUBLIC_LAUNCH_STAGE === 'public' ? 'public' : 'candidate',
    } as const;
    const redirectPath = trailingSlashRedirectPath(url.pathname, config);
    if (redirectPath) {
      return new Response(null, { status: 301, headers: { ...SECURITY_HEADERS, Location: `${site.origin}${redirectPath}${url.search}` } });
    }
    const content = publicContent(url.pathname, config);
    if (!content) return new Response('Page not found', { status: 404, headers: SECURITY_HEADERS });
    const responseHeaders: Record<string, string> = {
      ...SECURITY_HEADERS,
      'Content-Type': content.contentType,
      'Cache-Control': content.cacheControl,
      ETag: content.etag,
    };
    if (etagMatches(request.headers.get('if-none-match'), content.etag)) {
      return new Response(null, { status: 304, headers: responseHeaders });
    }
    return new Response(request.method === 'HEAD' ? null : content.bodyBytes, { headers: responseHeaders });
  },
} satisfies ExportedHandler<GuideEnv>;

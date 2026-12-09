import { publicPaths, utilityPages } from '../src/lib/seo';

export interface WorkerEnv {
  /** Preferred mode: this Worker's Vite dist assets; does not use an HTTP origin. */
  ASSETS?: { fetch(request: Request): Promise<Response> };
  /** Optional legacy proxy mode. Requires a directly reachable Lovable project origin. */
  UPSTREAM_ORIGIN?: string;
}

export type UpstreamFetch = (request: Request) => Promise<Response>;

const publicRoutes = new Set([...publicPaths, '/services']);
const privateRoutes = new Set([
  '/auth', '/admin', '/order-history', '/booking/confirmation', '/.lovable/oauth/consent',
  ...Object.keys(utilityPages),
]);
const rootAssets = new Set([
  '/apple-touch-icon.png', '/favicon.ico', '/favicon.png', '/kn-traders-logo.png',
  '/admin-icon-192.png', '/admin-icon-512.png', '/placeholder.svg',
  '/manifest.webmanifest', '/robots.txt', '/sitemap.xml', '/llms.txt', '/firebase-messaging-sw.js',
  '/googleadea6501c9a2c37b.html',
]);
const staticFile = /^\/(?:assets|fonts|images|data)\/[A-Za-z0-9][A-Za-z0-9_./@+-]*\.[A-Za-z0-9]{1,10}$/;
const pickupPath = /^\/admin\/pickup\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const redirectStatuses = new Set([301, 302, 303, 307, 308]);
const noIndex = 'noindex, nofollow';

function noStore(headers: Headers) {
  for (const name of ['age', 'etag', 'last-modified', 'expires', 'surrogate-control']) headers.delete(name);
  headers.set('Cache-Control', 'private, no-store, max-age=0');
  headers.set('CDN-Cache-Control', 'no-store');
  headers.set('Cloudflare-CDN-Cache-Control', 'no-store');
}

function errorResponse(status: number, head = false, extraHeaders?: HeadersInit) {
  const labels: Record<number, string> = {
    404: 'Page not found', 405: 'Method not allowed',
    502: 'Upstream unavailable', 503: 'Hosting configuration unavailable',
  };
  const label = labels[status];
  const headers = new Headers(extraHeaders);
  headers.set('Content-Type', 'text/html; charset=utf-8');
  headers.set('X-Robots-Tag', noIndex);
  noStore(headers);
  return new Response(head ? null : `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="${noIndex}"><title>${label} | KN TRADERS</title></head><body><main><h1>${label}</h1></main></body></html>`, { status, headers });
}

function upstreamOrigin(value: string, incoming: URL): URL | undefined {
  try {
    const url = new URL(value);
    // A single Lovable project hostname excludes arbitrary hosts, IPs and private networks.
    if (url.protocol !== 'https:' || url.username || url.password || url.port ||
      url.pathname !== '/' || url.search || url.hash ||
      !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.lovable\.app$/.test(url.hostname) ||
      url.hostname === incoming.hostname) return;
    return url;
  } catch {
    return;
  }
}

function localRedirect(incoming: URL, path: string, status: number, privateResponse = false) {
  const target = new URL(path, incoming.origin);
  target.search = incoming.search;
  const headers = new Headers({ Location: target.href });
  if (privateResponse) headers.set('X-Robots-Tag', noIndex);
  if (privateResponse || incoming.search) noStore(headers);
  return new Response(null, { status, headers });
}

function redirectedResponse(response: Response, incoming: URL, upstream: URL, privateResponse: boolean, head: boolean) {
  const location = response.headers.get('Location');
  if (!location) return errorResponse(502, head);
  try {
    const target = new URL(location, upstream);
    if (target.username || target.password ||
      (target.origin !== upstream.origin && target.origin !== incoming.origin)) return errorResponse(502, head);
    if (target.origin === upstream.origin) {
      target.protocol = incoming.protocol;
      target.host = incoming.host;
    }
    // Canonical redirects commonly omit a query. Keep request/receipt credentials intact.
    if (!target.search) target.search = incoming.search;
    if (target.origin === incoming.origin && target.pathname === incoming.pathname && target.search === incoming.search) {
      return errorResponse(502, head);
    }
    const headers = new Headers(response.headers);
    headers.set('Location', target.href);
    headers.delete('Set-Cookie');
    headers.delete('Content-Length');
    if (privateResponse) headers.set('X-Robots-Tag', noIndex);
    if (privateResponse || incoming.search || /noindex/i.test(headers.get('X-Robots-Tag') ?? '')) noStore(headers);
    return new Response(null, { status: response.status, statusText: response.statusText, headers });
  } catch {
    return errorResponse(502, head);
  }
}

function hasNoindexMeta(html: string) {
  return (html.match(/<meta\b[^>]*>/gi) ?? []).some(tag =>
    /\bname\s*=\s*["'](?:robots|googlebot)["']/i.test(tag) &&
    /\bcontent\s*=\s*["'][^"']*\bnoindex\b/i.test(tag));
}
const lovableStyleBlock = /<style[^>]*>[\s\S]*?<\/style>/gi;
const lovableBadgeAside = /<aside\b[^>]*\bid=["']lovable-badge["'][\s\S]*?<\/aside>/gi;
const lovableBadgeInlineScript = /<script(?![^>]*\bsrc=)[^>]*>[\s\S]*?<\/script>/gi;
const lovableTelemetryScript = /<script\b[^>]*\bsrc=["'][^"']*\/__l5e\/[^"']*["'][^>]*>\s*<\/script>/gi;

/**
 * Lovable build tooling injects its badge markup, styles, dismiss handler and
 * telemetry script into every generated document; none of it lives in this repo.
 * The Worker runs before assets (run_worker_first), so each HTML response is
 * cleaned here instead of depending on how the build was produced.
 */
function stripLovableBranding(html: string): string {
  return html
    .replace(lovableStyleBlock, block => (/#lovable-badge/.test(block) ? '' : block))
    .replace(lovableBadgeAside, '')
    .replace(lovableTelemetryScript, '')
    .replace(lovableBadgeInlineScript, block => (/lovable-badge/.test(block) ? '' : block));
}

/** Bound assets take precedence; only the optional proxy mode makes HTTP origin requests. */
export async function handleRequest(request: Request, env: WorkerEnv, fetcher: UpstreamFetch = fetch): Promise<Response> {
  const incoming = new URL(request.url);
  const head = request.method === 'HEAD';
  const assets = env.ASSETS;
  const origin = assets ? new URL(incoming.origin) : upstreamOrigin(env.UPSTREAM_ORIGIN ?? '', incoming);
  if (!origin) return errorResponse(503, head);
  if (request.method !== 'GET' && !head) return errorResponse(405, false, { Allow: 'GET, HEAD' });

  if (incoming.pathname === '/book' || incoming.pathname === '/book/') return localRedirect(incoming, '/booking', 308);
  if (pickupPath.test(incoming.pathname)) return localRedirect(incoming, '/admin', 302, true);
  const withoutTrailingSlash = incoming.pathname.endsWith('/') ? incoming.pathname.slice(0, -1) : undefined;
  if (withoutTrailingSlash && (publicRoutes.has(withoutTrailingSlash) || privateRoutes.has(withoutTrailingSlash))) {
    return localRedirect(incoming, withoutTrailingSlash, 308, privateRoutes.has(withoutTrailingSlash));
  }

  const isPublic = publicRoutes.has(incoming.pathname);
  const isPrivate = privateRoutes.has(incoming.pathname);
  const isAsset = rootAssets.has(incoming.pathname) || staticFile.test(incoming.pathname);
  const missing = !isPublic && !isPrivate && !isAsset;
  const sensitive = isPrivate || missing || Boolean(incoming.search);
  // html_handling="none" avoids Cloudflare's folder/404 redirects. Fetch the exact
  // generated document while leaving the visitor's clean URL and query intact.
  const sourcePath = missing ? '/404.html' : assets && (isPublic || isPrivate)
    ? incoming.pathname === '/' ? '/index.html' : `${incoming.pathname}/index.html`
    : incoming.pathname;
  const upstream = new URL(sourcePath, origin);
  if (!missing) upstream.search = incoming.search;

  // Never forward cookies, authorization, referrers, request bodies or arbitrary headers.
  const headers = new Headers();
  for (const name of ['Accept', ...(sensitive || !isAsset ? [] : ['Range', 'If-Range', 'If-None-Match', 'If-Modified-Since'])]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  try {
    const sourceRequest = new Request(upstream, {
      // Fetch the real noindex 404 document even for HEAD, then suppress the outgoing body.
      method: missing ? 'GET' : request.method,
      headers,
      redirect: 'manual',
      ...(sensitive ? { cache: 'no-store' as const } : {}),
    });
    const response = assets ? await assets.fetch(sourceRequest) : await fetcher(sourceRequest);
    if (redirectStatuses.has(response.status)) {
      // A missing-page fallback must be an actual document, never a redirect into the SPA.
      if (missing) return errorResponse(502, head);
      return redirectedResponse(response, incoming, upstream, isPrivate, head);
    }

    if (missing) {
      if (![200, 404].includes(response.status) || !/text\/html/i.test(response.headers.get('Content-Type') ?? '')) {
        return errorResponse(502, head);
      }
      const html = stripLovableBranding(await response.text());
      if (!hasNoindexMeta(html)) return errorResponse(502, head);
      const responseHeaders = new Headers(response.headers);
      for (const name of ['Content-Length', 'Content-Encoding', 'Set-Cookie', 'Location']) responseHeaders.delete(name);
      responseHeaders.set('Content-Type', 'text/html; charset=utf-8');
      responseHeaders.set('X-Robots-Tag', noIndex);
      noStore(responseHeaders);
      return new Response(head ? null : html, { status: 404, statusText: 'Not Found', headers: responseHeaders });
    }

    // Lovable can serve index.html with 200 for a nonexistent file. Do not publish that as an asset.
    if (isAsset && incoming.pathname !== '/googleadea6501c9a2c37b.html' && response.ok &&
      /(?:text\/html|application\/xhtml\+xml)/i.test(response.headers.get('Content-Type') ?? '')) {
      return errorResponse(404, head);
    }
    const contentType = response.headers.get('Content-Type') ?? '';
    if (!head && !response.headers.get('Content-Encoding') && /(?:text\/html|application\/xhtml\+xml)/i.test(contentType)) {
      const html = stripLovableBranding(await response.text());
      const htmlHeaders = new Headers(response.headers);
      htmlHeaders.delete('Set-Cookie');
      // The body changed, so the build's length and validators no longer apply.
      for (const name of ['Content-Length', 'Content-Encoding', 'ETag', 'Content-MD5']) htmlHeaders.delete(name);
      const htmlNoindex = isPrivate || response.status >= 400 || /noindex/i.test(htmlHeaders.get('X-Robots-Tag') ?? '');
      if (htmlNoindex) htmlHeaders.set('X-Robots-Tag', noIndex);
      if (sensitive || htmlNoindex) noStore(htmlHeaders);
      return new Response(html, { status: response.status, statusText: response.statusText, headers: htmlHeaders });
    }
    const responseHeaders = new Headers(response.headers);
    responseHeaders.delete('Set-Cookie');
    const noindexResponse = isPrivate || response.status >= 400 || /noindex/i.test(responseHeaders.get('X-Robots-Tag') ?? '');
    if (noindexResponse) responseHeaders.set('X-Robots-Tag', noIndex);
    if (sensitive || noindexResponse) noStore(responseHeaders);
    return new Response(head ? null : response.body, {
      status: response.status, statusText: response.statusText, headers: responseHeaders,
    });
  } catch {
    return errorResponse(502, head);
  }
}

export default {
  fetch(request: Request, env: WorkerEnv) {
    return handleRequest(request, env);
  },
};

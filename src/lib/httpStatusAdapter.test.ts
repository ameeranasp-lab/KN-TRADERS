// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { handleRequest, type UpstreamFetch } from '../../hosting/cloudflare-worker';
import { publicPaths, utilityPages } from './seo';

const env = { UPSTREAM_ORIGIN: 'https://sell-your-scrap.lovable.app' };
const publicOrigin = 'https://kntraders.com';
const noindexHtml = '<!doctype html><html><head><meta name="robots" content="noindex, follow"></head><body>Real missing page</body></html>';
const htmlResponse = (body = '<html>Known page</html>', init: ResponseInit = {}) => new Response(body, {
  ...init, headers: { 'Content-Type': 'text/html; charset=utf-8', ...Object.fromEntries(new Headers(init.headers)) },
});
const fetchWith = (response: Response) => vi.fn<UpstreamFetch>().mockResolvedValue(response);
const request = (path: string, init?: RequestInit) => new Request(`${publicOrigin}${path}`, init);
const expectNoStore = (response: Response) => {
  expect(response.headers.get('Cache-Control')).toContain('no-store');
  expect(response.headers.get('CDN-Cache-Control')).toBe('no-store');
  expect(response.headers.get('Cloudflare-CDN-Cache-Control')).toBe('no-store');
};
const expectNoindex = (response: Response) => expect(response.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');

describe('HTTP status edge adapter', () => {
  it.each([...publicPaths, '/services'])('passes the exact public route %s to the project origin', async path => {
    const fetcher = fetchWith(htmlResponse());
    const response = await handleRequest(request(path), env, fetcher);
    expect(response.status).toBe(200);
    expect(fetcher.mock.calls[0][0].url).toBe(`${env.UPSTREAM_ORIGIN}${path}`);
    expect(fetcher.mock.calls[0][0].redirect).toBe('manual');
    expect(response.headers.get('X-Robots-Tag')).toBeNull();
  });

  it.each(['/auth', '/admin', '/order-history', '/booking/confirmation', '/.lovable/oauth/consent', ...Object.keys(utilityPages)])('protects indexing/cache policy for %s', async path => {
    const fetcher = fetchWith(htmlResponse(undefined, { headers: { 'Cache-Control': 'public, max-age=3600', ETag: 'secret', Age: '200', 'Last-Modified': 'yesterday', Expires: 'tomorrow' } }));
    const response = await handleRequest(request(path), env, fetcher);
    expect(response.status).toBe(200);
    expect(fetcher.mock.calls[0][0].url).toBe(`${env.UPSTREAM_ORIGIN}${path}`);
    expectNoindex(response);
    expectNoStore(response);
    for (const name of ['ETag', 'Age', 'Last-Modified', 'Expires']) expect(response.headers.get(name)).toBeNull();
  });

  it('keeps tracking query bytes while stripping credentials and cache validators from headers', async () => {
    const fetcher = fetchWith(htmlResponse(undefined, { headers: { 'Set-Cookie': 'session=origin', ETag: 'private' } }));
    const response = await handleRequest(request('/track-request?reference=KN%2B123&token=a%2Fb%3D', { headers: {
      Cookie: 'session=private', Authorization: 'Bearer private', Referer: `${publicOrigin}/private`,
      'If-None-Match': 'old', Accept: 'text/html', 'X-Private-Data': 'secret',
    } }), env, fetcher);
    const sent = fetcher.mock.calls[0][0];
    expect(sent.url).toBe(`${env.UPSTREAM_ORIGIN}/track-request?reference=KN%2B123&token=a%2Fb%3D`);
    expect([...sent.headers.keys()]).toEqual(['accept']);
    expect(sent.cache).toBe('no-store');
    expect(response.headers.get('Set-Cookie')).toBeNull();
    expectNoStore(response);
  });

  it('disables caching for a query on an otherwise indexable page', async () => {
    const fetcher = fetchWith(htmlResponse());
    const response = await handleRequest(request('/privacy?source=receipt'), env, fetcher);
    expect(response.headers.get('X-Robots-Tag')).toBeNull();
    expectNoStore(response);
    expect(fetcher.mock.calls[0][0].url).toBe(`${env.UPSTREAM_ORIGIN}/privacy?source=receipt`);
  });

  it.each(['/does-not-exist?secret=never-forward', '/unknown/', '/logistics//', '/blog/unknown', '/admin/export', '/admin/pickup/not-a-uuid', '/api/private', '/404.html'])('returns actual upstream noindex HTML with 404 for %s', async path => {
    const fetcher = fetchWith(htmlResponse(noindexHtml));
    const response = await handleRequest(request(path), env, fetcher);
    expect(response.status).toBe(404);
    expect(await response.text()).toBe(noindexHtml);
    expect(fetcher.mock.calls[0][0].url).toBe(`${env.UPSTREAM_ORIGIN}/404.html`);
    expectNoindex(response);
    expectNoStore(response);
  });

  it('accepts a genuine upstream 404 fallback', async () => {
    const response = await handleRequest(request('/missing'), env, fetchWith(htmlResponse(noindexHtml, { status: 404 })));
    expect(response.status).toBe(404);
    expect(await response.text()).toBe(noindexHtml);
  });

  it.each([
    htmlResponse('<html>Indexable fallback</html>'),
    new Response('not html', { headers: { 'Content-Type': 'text/plain' } }),
    htmlResponse(noindexHtml, { status: 503 }),
    new Response(null, { status: 302, headers: { Location: '/' } }),
  ])('fails closed when the missing-page document is invalid or unavailable', async upstream => {
    const response = await handleRequest(request('/missing'), env, fetchWith(upstream));
    expect(response.status).toBe(502);
    expectNoindex(response);
    expectNoStore(response);
  });

  it.each(['/privacy', '/admin', '/assets/app.js'])('forwards HEAD for a known route/asset and returns no body: %s', async path => {
    const fetcher = fetchWith(new Response(null, { headers: { 'Content-Type': path.endsWith('.js') ? 'text/javascript' : 'text/html' } }));
    const response = await handleRequest(request(path, { method: 'HEAD' }), env, fetcher);
    expect(fetcher.mock.calls[0][0].method).toBe('HEAD');
    expect(response.status).toBe(200);
    expect(await response.text()).toBe('');
  });

  it('validates the 404 HTML for HEAD then returns HTTP 404 without a body', async () => {
    const fetcher = fetchWith(htmlResponse(noindexHtml));
    const response = await handleRequest(request('/missing', { method: 'HEAD' }), env, fetcher);
    expect(fetcher.mock.calls[0][0].method).toBe('GET');
    expect(response.status).toBe(404);
    expect(await response.text()).toBe('');
    expectNoindex(response);
  });

  it.each(['/booking', '/track-request', '/assets/app.js', '/api/request'])('rejects POST without proxying: %s', async path => {
    const fetcher = vi.fn<UpstreamFetch>();
    const response = await handleRequest(request(path, { method: 'POST', body: 'private' }), env, fetcher);
    expect(response.status).toBe(405);
    expect(response.headers.get('Allow')).toBe('GET, HEAD');
    expectNoindex(response);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it.each(['/book', '/book/'])('redirects the booking alias and preserves its query: %s', async path => {
    const fetcher = vi.fn<UpstreamFetch>();
    const response = await handleRequest(request(`${path}?material=copper`), env, fetcher);
    expect(response.status).toBe(308);
    expect(response.headers.get('Location')).toBe(`${publicOrigin}/booking?material=copper`);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it.each(['/logistics/', '/services/', '/privacy/'])('canonicalizes one trailing slash on a known public route: %s', async path => {
    const fetcher = vi.fn<UpstreamFetch>();
    const response = await handleRequest(request(`${path}?source=a%2Fb`), env, fetcher);
    expect(response.status).toBe(308);
    expect(response.headers.get('Location')).toBe(`${publicOrigin}${path.slice(0, -1)}?source=a%2Fb`);
    expect(response.headers.get('X-Robots-Tag')).toBeNull();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it.each(['/track-request/', '/enquiry/', '/admin/'])('canonicalizes one trailing slash on a private/utility route with noindex/no-store: %s', async path => {
    const fetcher = vi.fn<UpstreamFetch>();
    const response = await handleRequest(request(`${path}?token=a%2Fb%3D`), env, fetcher);
    expect(response.status).toBe(308);
    expect(response.headers.get('Location')).toBe(`${publicOrigin}${path.slice(0, -1)}?token=a%2Fb%3D`);
    expectNoindex(response);
    expectNoStore(response);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('redirects only an exact legacy pickup UUID route to admin with noindex/no-store', async () => {
    const fetcher = vi.fn<UpstreamFetch>();
    const response = await handleRequest(request('/admin/pickup/12345678-1234-1234-1234-123456789abc?from=link'), env, fetcher);
    expect(response.status).toBe(302);
    expect(response.headers.get('Location')).toBe(`${publicOrigin}/admin?from=link`);
    expectNoindex(response);
    expectNoStore(response);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it.each(['/assets/app-123.js', '/assets/styles.css', '/fonts/inter-latin.woff2', '/images/logistics-concept.svg', '/data/logistics-capabilities.json', '/robots.txt', '/manifest.webmanifest', '/firebase-messaging-sw.js'])('passes static assets with normal status: %s', async path => {
    const fetcher = fetchWith(new Response('asset', { status: 206, headers: { 'Content-Type': 'application/octet-stream', 'Content-Range': 'bytes 0-4/20' } }));
    const response = await handleRequest(request(path, { headers: { Range: 'bytes=0-4', Cookie: 'not-forwarded' } }), env, fetcher);
    expect(response.status).toBe(206);
    expect(await response.text()).toBe('asset');
    expect(fetcher.mock.calls[0][0].url).toBe(`${env.UPSTREAM_ORIGIN}${path}`);
    expect(fetcher.mock.calls[0][0].headers.get('Range')).toBe('bytes=0-4');
    expect(fetcher.mock.calls[0][0].headers.get('Cookie')).toBeNull();
  });

  it('converts a missing asset HTML/200 fallback into an uncached 404', async () => {
    const response = await handleRequest(request('/assets/missing.js'), env, fetchWith(htmlResponse()));
    expect(response.status).toBe(404);
    expectNoindex(response);
    expectNoStore(response);
  });

  it('allows the explicit Google verification HTML asset', async () => {
    const response = await handleRequest(request('/googleadea6501c9a2c37b.html'), env, fetchWith(htmlResponse('google-site-verification: googleadea6501c9a2c37b.html')));
    expect(response.status).toBe(200);
  });

  it('passes the generated sitemap through as normal XML without applying a 404 fallback', async () => {
    const xml = '<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>';
    const fetcher = fetchWith(new Response(xml, { headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=3600' } }));
    const response = await handleRequest(request('/sitemap.xml'), env, fetcher);
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('application/xml');
    expect(response.headers.get('Cache-Control')).toBe('public, max-age=3600');
    expect(response.headers.get('X-Robots-Tag')).toBeNull();
    expect(await response.text()).toBe(xml);
    expect(fetcher.mock.calls[0][0].url).toBe(`${env.UPSTREAM_ORIGIN}/sitemap.xml`);
  });

  it.each([304, 404, 503])('preserves upstream status %s for a known route', async status => {
    const response = await handleRequest(request('/rates'), env, fetchWith(new Response(null, { status })));
    expect(response.status).toBe(status);
    if (status >= 400) { expectNoindex(response); expectNoStore(response); }
  });

  it('strips caching when upstream marks a public response noindex', async () => {
    const response = await handleRequest(request('/rates'), env, fetchWith(htmlResponse(undefined, { headers: { 'X-Robots-Tag': 'noindex', ETag: 'old' } })));
    expectNoindex(response);
    expectNoStore(response);
    expect(response.headers.get('ETag')).toBeNull();
  });

  it.each([
    `${env.UPSTREAM_ORIGIN}/booking`, '/booking', `${publicOrigin}/booking`,
  ])('rewrites a manual redirect and preserves an omitted query: %s', async location => {
    const fetcher = fetchWith(new Response(null, { status: 301, headers: { Location: location } }));
    const response = await handleRequest(request('/rates?source=receipt'), env, fetcher);
    expect(response.status).toBe(301);
    expect(response.headers.get('Location')).toBe(`${publicOrigin}/booking?source=receipt`);
    expectNoStore(response);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('retains an explicit upstream redirect query', async () => {
    const response = await handleRequest(request('/rates?old=1'), env, fetchWith(new Response(null, { status: 307, headers: { Location: '/booking?next=2' } })));
    expect(response.headers.get('Location')).toBe(`${publicOrigin}/booking?next=2`);
  });

  it.each([`${publicOrigin}/rates`, `${env.UPSTREAM_ORIGIN}/rates`, '/rates'])('rejects a canonical redirect loop: %s', async location => {
    const response = await handleRequest(request('/rates?ref=123'), env, fetchWith(new Response(null, { status: 301, headers: { Location: location } })));
    expect(response.status).toBe(502);
    expectNoindex(response);
    expectNoStore(response);
  });

  it.each(['https://untrusted.example/booking', 'https://user:secret@sell-your-scrap.lovable.app/booking', 'javascript:alert(1)'])('rejects redirects outside the static proxy trust boundary: %s', async location => {
    const response = await handleRequest(request('/rates'), env, fetchWith(new Response(null, { status: 302, headers: { Location: location } })));
    expect(response.status).toBe(502);
  });

  it('rejects a redirect without a Location header', async () => {
    const response = await handleRequest(request('/rates'), env, fetchWith(new Response(null, { status: 302 })));
    expect(response.status).toBe(502);
  });

  it.each(['', 'invalid', 'http://sell-your-scrap.lovable.app', 'https://kntraders.com', 'https://127.0.0.1', 'https://localhost', 'https://lovable.app', 'https://nested.project.lovable.app', 'https://project.lovable.app:8443', 'https://project.lovable.app/path', 'https://project.lovable.app?token=x', 'https://project.lovable.app#x', 'https://user:password@project.lovable.app', 'https://project.lovable.app.attacker.example'])('fails closed for invalid upstream configuration %s', async origin => {
    const fetcher = vi.fn<UpstreamFetch>();
    const response = await handleRequest(request('/rates'), { UPSTREAM_ORIGIN: origin }, fetcher);
    expect(response.status).toBe(503);
    expectNoindex(response);
    expectNoStore(response);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('rejects a request on the upstream hostname to prevent self-proxying', async () => {
    const fetcher = vi.fn<UpstreamFetch>();
    const response = await handleRequest(new Request(`${env.UPSTREAM_ORIGIN}/rates`), env, fetcher);
    expect(response.status).toBe(503);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('returns honest noindex 502 HTML on a fetch failure without exposing the error', async () => {
    const fetcher = vi.fn<UpstreamFetch>().mockRejectedValue(new Error('private query token'));
    const response = await handleRequest(request('/track-request?token=private'), env, fetcher);
    expect(response.status).toBe(502);
    expectNoindex(response);
    expectNoStore(response);
    expect(await response.text()).not.toContain('private query token');
  });
});

describe('Worker Static Assets mode', () => {
  it.each([...publicPaths, '/services'])('serves the generated document for %s without an origin request', async path => {
    const assets = fetchWith(htmlResponse());
    const network = vi.fn<UpstreamFetch>();
    const response = await handleRequest(request(path), { ASSETS: { fetch: assets } }, network);
    const sourcePath = path === '/' ? '/index.html' : `${path}/index.html`;
    expect(assets.mock.calls[0][0].url).toBe(`${publicOrigin}${sourcePath}`);
    expect(response.status).toBe(200);
    expect(response.headers.get('X-Robots-Tag')).toBeNull();
    expect(network).not.toHaveBeenCalled();
  });

  it.each(['/auth', '/admin', '/order-history', '/booking/confirmation', '/.lovable/oauth/consent', ...Object.keys(utilityPages)])('serves the private document with noindex/no-store: %s', async path => {
    const assets = fetchWith(htmlResponse(undefined, { headers: { ETag: 'private', 'Set-Cookie': 'origin=cookie' } }));
    const response = await handleRequest(request(`${path}?ref=KN%2B123&key=a%2Fb%3D`), { ASSETS: { fetch: assets } });
    expect(assets.mock.calls[0][0].url).toBe(`${publicOrigin}${path}/index.html?ref=KN%2B123&key=a%2Fb%3D`);
    expect(response.status).toBe(200);
    expect(response.headers.get('ETag')).toBeNull();
    expect(response.headers.get('Set-Cookie')).toBeNull();
    expectNoindex(response);
    expectNoStore(response);
  });

  it.each(['/missing?secret=not-forwarded', '/admin/unknown', '/blog/no-article', '/api/private', '/404.html'])('serves the exact noindex 404 document for %s', async path => {
    const assets = fetchWith(htmlResponse(noindexHtml));
    const response = await handleRequest(request(path), { ASSETS: { fetch: assets } });
    expect(assets.mock.calls[0][0].url).toBe(`${publicOrigin}/404.html`);
    expect(response.status).toBe(404);
    expect(await response.text()).toBe(noindexHtml);
    expectNoindex(response);
    expectNoStore(response);
  });

  it.each(['/privacy', '/admin', '/assets/app.js'])('preserves HEAD without a body: %s', async path => {
    const assets = fetchWith(new Response(null, { headers: { 'Content-Type': path.endsWith('.js') ? 'text/javascript' : 'text/html' } }));
    const response = await handleRequest(request(path, { method: 'HEAD' }), { ASSETS: { fetch: assets } });
    expect(assets.mock.calls[0][0].method).toBe('HEAD');
    expect(response.status).toBe(200);
    expect(await response.text()).toBe('');
  });

  it('fetches and validates the 404 document with GET for an unknown HEAD request', async () => {
    const assets = fetchWith(htmlResponse(noindexHtml));
    const response = await handleRequest(request('/missing', { method: 'HEAD' }), { ASSETS: { fetch: assets } });
    expect(assets.mock.calls[0][0].method).toBe('GET');
    expect(response.status).toBe(404);
    expect(await response.text()).toBe('');
    expectNoindex(response);
  });

  it('prefers the binding even when a recursive or invalid proxy origin is configured', async () => {
    const assets = fetchWith(htmlResponse());
    const network = vi.fn<UpstreamFetch>();
    const response = await handleRequest(request('/'), { ASSETS: { fetch: assets }, UPSTREAM_ORIGIN: publicOrigin }, network);
    expect(response.status).toBe(200);
    expect(assets).toHaveBeenCalledOnce();
    expect(network).not.toHaveBeenCalled();
  });

  it('preserves the assets binding receiver and never falls back to the network on binding failure', async () => {
    let correctReceiver = false;
    const assets = { fetch: vi.fn<UpstreamFetch>(async function () {
      correctReceiver = this === assets;
      throw new Error('unavailable');
    }) };
    const network = vi.fn<UpstreamFetch>();
    const response = await handleRequest(request('/privacy'), { ASSETS: assets, UPSTREAM_ORIGIN: env.UPSTREAM_ORIGIN }, network);
    expect(response.status).toBe(502);
    expect(correctReceiver).toBe(true);
    expectNoindex(response);
    expect(network).not.toHaveBeenCalled();
  });

  it('strips authentication and referrer headers before reading bound static documents', async () => {
    const assets = fetchWith(htmlResponse());
    await handleRequest(request('/admin', { headers: { Cookie: 'private', Authorization: 'Bearer private', Referer: `${publicOrigin}/track-request?key=private`, Accept: 'text/html' } }), { ASSETS: { fetch: assets } });
    expect([...assets.mock.calls[0][0].headers.keys()]).toEqual(['accept']);
  });

  it('returns 404 for an HTML SPA fallback masquerading as a missing asset', async () => {
    const assets = fetchWith(htmlResponse());
    const response = await handleRequest(request('/assets/missing.js'), { ASSETS: { fetch: assets } });
    expect(assets.mock.calls[0][0].url).toBe(`${publicOrigin}/assets/missing.js`);
    expect(response.status).toBe(404);
    expectNoindex(response);
  });

  it.each([htmlResponse(), new Response(null, { status: 307, headers: { Location: '/404' } })])('fails closed if the bound 404 file is missing or redirects', async fallback => {
    const response = await handleRequest(request('/missing'), { ASSETS: { fetch: fetchWith(fallback) } });
    expect(response.status).toBe(502);
    expectNoindex(response);
  });

  it('rejects POST without invoking assets or the network', async () => {
    const assets = vi.fn<UpstreamFetch>();
    const network = vi.fn<UpstreamFetch>();
    const response = await handleRequest(request('/enquiry', { method: 'POST', body: 'private' }), { ASSETS: { fetch: assets } }, network);
    expect(response.status).toBe(405);
    expect(assets).not.toHaveBeenCalled();
    expect(network).not.toHaveBeenCalled();
  });

  it('canonicalizes a known trailing slash before accessing assets and preserves the receipt query', async () => {
    const assets = vi.fn<UpstreamFetch>();
    const response = await handleRequest(request('/track-request/?ref=KN%2B123&key=a%2Fb%3D'), { ASSETS: { fetch: assets } });
    expect(response.status).toBe(308);
    expect(response.headers.get('Location')).toBe(`${publicOrigin}/track-request?ref=KN%2B123&key=a%2Fb%3D`);
    expectNoindex(response);
    expectNoStore(response);
    expect(assets).not.toHaveBeenCalled();
  });
});

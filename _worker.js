// Temporary maintenance gate. All former pages, documents, and API routes
// display the construction notice. Revert this commit to restore the site.
const allowedAssets = new Set([
  '/coming-soon.css', '/maintenance.js', '/sw.js',
  '/assets/maintenance-logo.png', '/assets/maintenance-architecture.jpg'
]);
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const assetRequest = (request.method === 'GET' || request.method === 'HEAD') && allowedAssets.has(url.pathname);
    const source = assetRequest ? request : new Request(new URL('/', url), { method: 'GET' });
    const response = await env.ASSETS.fetch(source);
    const headers = new Headers(response.headers);
    headers.set('Cache-Control', 'no-store, max-age=0');
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    headers.set('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'");
    if (!assetRequest) {
      headers.set('Content-Type', 'text/html; charset=utf-8');
      headers.set('Retry-After', '3600');
      headers.delete('Content-Length');
      headers.delete('ETag');
    }
    return new Response(request.method === 'HEAD' ? null : response.body, {
      status: assetRequest ? response.status : 503, headers
    });
  }
};

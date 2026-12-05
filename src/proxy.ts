// proxy.ts
//
// Runs before requests to the PRIVATE pages only (admin, the two dashboards,
// the contractor account pages, messages). Next.js 16 renamed Middleware to
// Proxy; it runs on the Node.js runtime. Public pages (homepage, Browse,
// trades, profiles, About...) don't pass through here at all, so Vercel can
// serve their cached copies straight from its network near the visitor
// without starting a server (speed, 5 Dec 2026).
//
// 1. CONTENT SECURITY POLICY WITH A NONCE (task sheet F6), on the private
//    pages. Every view gets a fresh random "nonce" and a CSP header that only
//    lets scripts carrying that exact nonce run; Next.js stamps it on its own
//    scripts while rendering. An attacker who manages to inject a <script>
//    can't know the nonce, so the browser refuses to run it. Nonces only work
//    on pages rendered per request, so these sections' layouts call
//    connection() (src/app/{admin,dashboard,contractor,messages}/layout.tsx).
//    The public pages use the fixed policy in next.config.ts instead, which
//    allows inline scripts so those pages can be cached; they hold no
//    private data and no signed-in actions happen on them without a
//    further request to the server.
//    'strict-dynamic' lets scripts that a trusted (nonce-carrying) script
//    loads also run, which is how Next.js loads its page chunks.
//    style-src keeps 'unsafe-inline': React writes style="" attributes, which
//    nonces can't cover, and style injection is far less dangerous.
//    'unsafe-eval' is added ONLY in development (React's dev tools use eval).
//    upgrade-insecure-requests is added only in production, so phone testing
//    over the laptop's plain-http Wi-Fi address keeps working.
//
// 2. ADMIN PAGE GATE. Every /admin/* page except /admin itself (the login
//    form) redirects to /admin unless the visitor has an ACTIVE admin
//    session: valid signature, not expired, not signed out or revoked (see
//    src/lib/admin-auth.ts). API routes under /api/admin check the same
//    thing themselves.
//
// The old-address redirect (kalm-gold.vercel.app) that used to live here is
// now in next.config.ts (redirects), so it needs no server either.

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { isAdminTokenActive } from '@/lib/admin-auth';
import { ADMIN_COOKIE_NAME } from '@/lib/admin-token';

function buildCsp(nonce: string): string {
  const isDev = process.env.NODE_ENV === 'development';
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data: blob: https:",
    "connect-src 'self'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    ...(isDev ? [] : ['upgrade-insecure-requests']),
  ].join('; ');
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Files inside these sections (e.g. /admin/manifest.webmanifest) are not
  // pages: no gate, no CSP, as before.
  if (/\.[^/]+$/.test(pathname)) return NextResponse.next();

  // /admin itself is the login page: never gate it, or a logged-out
  // visitor would be redirected to /admin, forever.
  if (pathname.startsWith('/admin/')) {
    const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
    if (!(await isAdminTokenActive(token))) {
      return NextResponse.redirect(new URL('/admin', req.url));
    }
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const csp = buildCsp(nonce);

  // The CSP goes on the REQUEST too: that's where Next.js looks for the
  // nonce while rendering the page.
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', csp);
  return response;
}

export const config = {
  // Private sections only. Each pattern also matches the section's own root
  // (e.g. /dashboard). Public pages are deliberately left out (see above).
  matcher: ['/admin/:path*', '/dashboard/:path*', '/contractor/:path*', '/messages/:path*'],
};

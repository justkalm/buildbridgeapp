// Sets this section's browser-tab title ("Admin | (kalm)") and link preview
// text. The page itself may be a client component, which can't set them.
import type { Metadata } from 'next';
import { connection } from 'next/server';

// robots: the admin area carries its own noindex, so it stays out of search
// results even after launch, when the site-wide noindex is switched off. That
// is why /admin is no longer listed in robots.txt (listing it only advertises
// where the login is; a crawler that is blocked never reads the noindex).
//
// manifest / appleWebApp: adding the site to the Home Screen from an admin
// page makes a separate "(kalm) admin" app that opens on /admin (see
// manifest.webmanifest/route.ts here).
export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
  manifest: '/admin/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'kalm admin' },
};

// Rendered per request so its pages carry this request's CSP nonce (see
// src/proxy.ts). Public pages are cached instead; this section is private.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await connection();
  return children;
}

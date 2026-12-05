// Sets this section's browser-tab title ("Contractor dashboard | (kalm)") and link preview
// text. The page itself may be a client component, which can't set them.
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { NEVER_INDEX } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Contractor dashboard',
  robots: NEVER_INDEX,
};

// Rendered per request so its pages carry this request's CSP nonce (see
// src/proxy.ts). Public pages are cached instead; this section is private.
export default async function ContractorLayout({ children }: { children: React.ReactNode }) {
  await connection();
  return children;
}

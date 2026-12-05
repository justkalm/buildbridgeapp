// Sets this section's browser-tab title ("List your business | (kalm)") and link preview
// text. The page itself may be a client component, which can't set them.
import type { Metadata } from 'next';
import { NEVER_INDEX, SEARCH_ENGINES_ALLOWED } from '@/lib/site';

export const metadata: Metadata = {
  alternates: { canonical: '/contractor/signup' },
  // absolute: the contractor section's layout sets no title template, so
  // without this the brand would be missing from the tab and Google.
  title: { absolute: 'List Your Contracting Business in Mumbai | (kalm)' },
  description:
    'Contractors in Mumbai: show your completed projects on (kalm) and get quote requests straight from developers. No middleman. Free to join during our pilot.',
  // The contractor section is kept out of search (contractor/layout.tsx),
  // but this page is how contractors find us, so it follows the site-wide
  // switch like the other public pages.
  robots: SEARCH_ENGINES_ALLOWED ? { index: true, follow: true } : NEVER_INDEX,
};

export default function ContractorSignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}

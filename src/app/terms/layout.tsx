// Sets this section's browser-tab title ("Terms | (kalm)") and link preview
// text. The page itself may be a client component, which can't set them.
import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: { canonical: '/terms' },
  title: 'Terms of Use',
  description:
    'The terms for using (kalm), the Mumbai platform where developers find verified contractors: accounts, listings, quote requests and what Verified means.',
};

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

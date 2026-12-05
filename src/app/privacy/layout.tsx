// Sets this section's browser-tab title ("Privacy | (kalm)") and link preview
// text. The page itself may be a client component, which can't set them.
import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: { canonical: '/privacy' },
  title: 'Privacy Policy',
  description:
    'How (kalm) collects, uses and protects the information of developers and contractors in Mumbai, which cookies we use, and how to ask us to delete your data.',
};

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children;
}

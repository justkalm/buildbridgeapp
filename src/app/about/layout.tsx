// Sets this section's browser-tab title ("About | (kalm)") and link preview
// text. The page itself may be a client component, which can't set them.
import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: { canonical: '/about' },
  title: { absolute: 'About (kalm) – Verified Contractors in Mumbai' },
  description:
    'Who is behind (kalm), and why we built it: a simpler way for Mumbai developers to find contractors whose GSTIN we check, whom we speak to directly, and whose past developers we speak to.',
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}

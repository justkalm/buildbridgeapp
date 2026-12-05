// Sets this section's browser-tab title ("Contact | (kalm)") and link preview
// text. The page itself may be a client component, which can't set them.
import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: { canonical: '/contact' },
  title: 'Contact Us',
  description:
    'Get in touch with (kalm): questions about hiring verified contractors in Mumbai, listing your business, or partnering with us. Email connect@justkalm.in.',
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}

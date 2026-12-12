// src/app/guides/page.tsx
//
// Every written guide on one page (SEO, 12 Dec 2026). The guides themselves
// live in src/lib/guides.ts.

import type { Metadata } from 'next';
import Link from 'next/link';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import { GUIDES } from '@/lib/guides';

export const metadata: Metadata = {
  title: 'Guides to Hiring Contractors in Mumbai',
  description:
    'Practical guides for developers and housing societies in Mumbai: how to check a contractor, when to waterproof, and which trades a redevelopment needs.',
  alternates: { canonical: '/guides' },
};

export default function GuidesIndexPage() {
  return (
    <>
      <Nav />
      <header className="pt-12 pb-10 border-b border-line">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8">
          <h1 className="font-logo font-light text-[clamp(32px,4.4vw,54px)] leading-[1.08] text-ink mb-5">
            Guides to hiring contractors in Mumbai
          </h1>
          <p className="text-[17px] leading-relaxed text-stone max-w-[640px]">
            Practical advice for developers and housing societies, from the team that checks every
            Verified contractor on (kalm).
          </p>
        </div>
      </header>
      <main className="flex-1">
        <section className="py-14">
          <div className="max-w-[1180px] mx-auto px-5 sm:px-8">
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {GUIDES.map((g) => (
                <li key={g.slug}>
                  <Link
                    href={`/guides/${g.slug}`}
                    className="block h-full p-6 rounded-2xl border border-line bg-paper hover:border-ink transition-colors"
                  >
                    <h2 className="font-display text-xl text-ink mb-2">{g.title}</h2>
                    <p className="text-[15px] leading-relaxed text-stone">{g.description}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

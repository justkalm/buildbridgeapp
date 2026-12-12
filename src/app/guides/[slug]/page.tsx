// src/app/guides/[slug]/page.tsx
//
// One written guide, e.g. /guides/how-to-check-a-contractor-in-mumbai (SEO,
// 12 Dec 2026). The text lives in src/lib/guides.ts. Built at deploy time
// (no database), and any other slug is a 404.

import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import JsonLd from '@/components/JsonLd';
import { GUIDES, guideBySlug } from '@/lib/guides';
import { articleLd, breadcrumbLd } from '@/lib/structured-data';
import { tradeSlug } from '@/lib/trade-types';

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<'/guides/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const g = guideBySlug(slug);
  if (!g) return { title: 'Guide not found' };
  return {
    title: g.title,
    description: g.description,
    alternates: { canonical: `/guides/${g.slug}` },
    openGraph: {
      type: 'article',
      title: `${g.title} | (kalm)`,
      description: g.description,
      url: `/guides/${g.slug}`,
      publishedTime: g.published,
      modifiedTime: g.updated,
      images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: '(kalm) | Kaam. Connected.' }],
    },
  };
}

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

function TradeLinks({ trades }: { trades: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2 mt-4">
      {trades.map((t) => (
        <li key={t}>
          <Link
            href={`/trades/${tradeSlug(t)}`}
            className="inline-block text-sm px-4 py-2 rounded-full border border-line bg-paper text-ink hover:border-ink transition-colors"
          >
            {t} contractors
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function GuidePage({ params }: PageProps<'/guides/[slug]'>) {
  const { slug } = await params;
  const g = guideBySlug(slug);
  if (!g) notFound();
  const others = GUIDES.filter((o) => o.slug !== g.slug);

  return (
    <>
      <JsonLd data={articleLd(g)} />
      <JsonLd
        data={breadcrumbLd([
          { name: 'Guides', path: '/guides' },
          { name: g.title, path: `/guides/${g.slug}` },
        ])}
      />
      <Nav />

      <header className="pt-12 pb-10 border-b border-line">
        <div className="max-w-[760px] mx-auto px-5 sm:px-8">
          <nav aria-label="Breadcrumb" className="text-sm text-stone mb-6">
            <Link href="/guides" className="hover:text-ink underline underline-offset-2">Guides</Link>
          </nav>
          <h1 className="font-logo font-light text-[clamp(30px,4vw,48px)] leading-[1.1] text-ink mb-5">{g.title}</h1>
          <p className="text-sm text-stone mb-6">
            (kalm) · {g.updated !== g.published ? `Updated ${formatDate(g.updated)}` : formatDate(g.published)}
          </p>
          <p className="text-[17px] leading-relaxed text-stone">{g.intro}</p>
        </div>
      </header>

      <main className="flex-1">
        <article className="py-12">
          <div className="max-w-[760px] mx-auto px-5 sm:px-8">
            {g.sections.map((s, i) => (
              <section key={i} className={s.heading ? 'mt-10 first:mt-0' : 'mt-4'}>
                {s.heading && <h2 className="font-logo text-2xl text-ink mb-4">{s.heading}</h2>}
                {s.paras?.map((p) => (
                  <p key={p} className="text-[16px] leading-relaxed text-stone mb-4">{p}</p>
                ))}
                {s.list && (
                  <ul className="text-[16px] leading-relaxed text-stone list-disc list-outside pl-5 space-y-2 mb-4">
                    {s.list.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                )}
                {s.trades && <TradeLinks trades={s.trades} />}
              </section>
            ))}

            <div className="mt-14 p-7 rounded-2xl border border-line bg-paper-dim">
              <h2 className="font-logo text-xl text-ink mb-2">Find verified contractors in Mumbai</h2>
              <p className="text-[15px] leading-relaxed text-stone mb-5">
                See their finished projects and request a quote directly. No middleman.
              </p>
              {g.relatedTrades.length > 0 ? (
                <TradeLinks trades={g.relatedTrades} />
              ) : (
                <Link
                  href="/browse"
                  className="inline-flex items-center justify-center text-sm px-7 py-3.5 rounded-full bg-ink text-paper hover:bg-stone transition-colors"
                >
                  Browse contractors
                </Link>
              )}
            </div>
          </div>
        </article>

        {others.length > 0 && (
          <section className="py-12 border-t border-line">
            <div className="max-w-[760px] mx-auto px-5 sm:px-8">
              <h2 className="font-logo text-2xl text-ink mb-6">More guides</h2>
              <ul className="space-y-4">
                {others.map((o) => (
                  <li key={o.slug}>
                    <Link href={`/guides/${o.slug}`} className="text-ink underline underline-offset-2 hover:text-stone">
                      {o.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}

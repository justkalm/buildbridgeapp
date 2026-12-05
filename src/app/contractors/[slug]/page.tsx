// src/app/contractors/[slug]/page.tsx
//
// Public contractor profile. Loads the contractor on the server (same rules
// as the profile API, src/lib/public-contractor.ts) so the full profile is
// in the HTML search engines download, then hands it to the interactive
// client component. An unknown or unverified slug is a real 404, not a
// "not found" message on a 200 page (which Google reports as a soft 404).

import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import { getPublicContractor } from '@/lib/public-contractor';
import { breadcrumbLd, contractorLd } from '@/lib/structured-data';
import ContractorProfile, { type RelatedContractor } from './ContractorProfile';
import { contractorsInTrade } from '@/lib/trade-pages';
import { tradesOf } from '@/lib/trade-types';

// Cached, and rebuilt at most every 5 minutes; changes made in admin or by
// the contractor refresh it straight away (src/lib/refresh-public-pages.ts).
export const revalidate = 300;

// Profiles are built on their first visit and then cached (an empty list
// here means none are built at deploy time; without this function the page
// would be rebuilt on every visit). Unknown slugs still 404.
export async function generateStaticParams() {
  return [];
}

export default async function ContractorProfilePage({ params }: PageProps<'/contractors/[slug]'>) {
  const { slug } = await params;
  const contractor = await getPublicContractor(slug);
  if (!contractor) notFound();

  // Up to 4 other verified contractors in this one's main trade, for the
  // "More … contractors" links at the foot of the profile (more useful
  // pages for developers, and links between profiles for Google).
  const primaryTrade = tradesOf(contractor.tradeTypes)[0] ?? null;
  const related: RelatedContractor[] = primaryTrade
    ? (await contractorsInTrade(primaryTrade).catch(() => []))
        .filter((c) => c.slug !== contractor.slug)
        .slice(0, 4)
        .map((c) => ({ slug: c.slug, name: c.name, area: c.area, city: c.city, yearsInBusiness: c.yearsInBusiness }))
    : [];

  return (
    <>
      <JsonLd data={contractorLd(contractor)} />
      <JsonLd
        data={breadcrumbLd([
          { name: 'Contractors', path: '/browse' },
          { name: contractor.name, path: `/contractors/${contractor.slug}` },
        ])}
      />
      <ContractorProfile contractor={contractor} primaryTrade={primaryTrade} related={related} />
    </>
  );
}

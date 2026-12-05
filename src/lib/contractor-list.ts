// src/lib/contractor-list.ts
//
// The Browse list: verified contractors filtered, ranked and paged. Used by
// /api/contractors (filters, sorting, "Load more") and by the Browse page
// itself, which renders the first, unfiltered batch on the server so the
// cards arrive with the page instead of after a second request (speed,
// 5 Dec 2026).

import { displayName } from '@/lib/display-name';
import { SHOW_PLANS } from '@/lib/plans';
import { workedWithNames } from '@/lib/worked-with';
import { prisma } from '@/lib/prisma';
import { isDemoLicense } from '@/lib/license';
import { normalizeLocation } from '@/lib/location';
import { hasTrade, ALL_TRADES } from '@/lib/trade-types';
import { MUMBAI_AREAS } from '@/lib/mumbai-areas';

export const PAGE_SIZE = 20;

export type SortOption = 'experience' | 'projects' | 'location';
export const SORTS: SortOption[] = ['experience', 'projects', 'location'];
const TIER_RANK = { PRO: 0, PLUS: 1, LISTED: 2 } as const;

export type ListOptions = {
  trade?: string | null;
  city?: string | null;
  area?: string | null;
  minExperience?: number;
  minProjects?: number;
  sort?: SortOption;
  offset?: number;
  limit?: number;
};

export async function listContractors(opts: ListOptions = {}) {
  const trade = opts.trade ?? null;
  const city = opts.city ?? null;
  const area = opts.area ?? null;
  const minExperience = opts.minExperience ?? 0;
  const minProjects = opts.minProjects ?? 0;
  const sort: SortOption = opts.sort ?? 'experience';
  const offset = opts.offset ?? 0;
  const limit = Math.min(opts.limit || PAGE_SIZE, PAGE_SIZE);

  // Light rows, in the same base order the old query used (paid tiers, then
  // rating); id last so "Load more" never repeats or skips a card.
  const rows = await prisma.contractor.findMany({
    where: { verificationStatus: 'VERIFIED' },
    select: {
      id: true,
      city: true,
      area: true,
      tradeTypes: true,
      tier: true,
      yearsInBusiness: true,
      licenseNumber: true,
      _count: { select: { projects: { where: { approvalStatus: 'APPROVED' } } } },
    },
    orderBy: SHOW_PLANS
      ? [{ tier: 'desc' }, { rating: 'desc' }, { id: 'asc' }]
      : [{ rating: 'desc' }, { id: 'asc' }],
  });

  const light = rows.map((r) => ({
    id: r.id,
    city: normalizeLocation(r.city),
    area: normalizeLocation(r.area),
    tradeTypes: r.tradeTypes,
    tier: r.tier,
    years: r.yearsInBusiness ?? 0,
    projects: r._count.projects,
    isDemo: isDemoLicense(r.licenseNumber),
  }));

  // Dropdown options come from everyone verified, not just the current
  // filters, the same as before.
  const tradeCounts: Record<string, number> = {};
  for (const t of ALL_TRADES) {
    tradeCounts[t] = light.filter((r) => hasTrade(r.tradeTypes, t)).length;
  }
  // Every listed Mumbai area is offered, with how many contractors are in it
  // (so a developer sees the whole range even where it's still empty), plus
  // any other area a contractor has typed in ("Other area").
  const areaCounts = new Map<string, number>(MUMBAI_AREAS.map((a) => [a, 0]));
  for (const r of light) {
    if (r.area) areaCounts.set(r.area, (areaCounts.get(r.area) ?? 0) + 1);
  }
  const facets = {
    cities: Array.from(new Set(light.map((r) => r.city).filter(Boolean))).sort(),
    areas: Array.from(areaCounts, ([name, count]) => ({ name, count })).sort((x, y) =>
      x.name.localeCompare(y.name)
    ),
    tradeCounts,
  };

  const wantedCity = city ? normalizeLocation(city) : null;
  const wantedArea = area ? normalizeLocation(area) : null;
  let matches = light.filter(
    (r) =>
      (!trade || trade === 'all' || hasTrade(r.tradeTypes, trade)) &&
      (!wantedCity || r.city === wantedCity) &&
      (!wantedArea || r.area === wantedArea) &&
      r.years >= minExperience &&
      r.projects >= minProjects
  );

  // KALM-172 ranking, unchanged: profiles with no projects go last, then
  // paid tiers (PRO, PLUS) above free, then the chosen sort. Array.sort is
  // stable, so ties keep the base order above.
  matches = [...matches].sort((a, b) => {
    const emptyDiff = Number(a.projects === 0) - Number(b.projects === 0);
    if (emptyDiff !== 0) return emptyDiff;
    if (SHOW_PLANS) {
      const tierDiff = TIER_RANK[a.tier] - TIER_RANK[b.tier];
      if (tierDiff !== 0) return tierDiff;
    }
    if (sort === 'experience') return b.years - a.years;
    if (sort === 'projects') return b.projects - a.projects;
    return `${a.city}${a.area}`.localeCompare(`${b.city}${b.area}`);
  });

  const total = matches.length;
  const realCount = matches.filter((r) => !r.isDemo).length;
  const pageIds = matches.slice(offset, offset + limit).map((r) => r.id);
  const demoById = new Map(matches.map((r) => [r.id, r.isDemo]));

  const full = await prisma.contractor.findMany({
    where: { id: { in: pageIds } },
    select: {
      id: true,
      slug: true,
      name: true,
      logoUrl: true,
      city: true,
      area: true,
      tradeTypes: true,
      verificationStatus: true,
      reverifyPending: true, // shows "Verified · update in review"; see VerifiedBadge
      tier: true,
      yearsInBusiness: true,
      rating: true,
      reviewCount: true,
      // Developer names only, for the "Worked with" line (see worked-with.ts).
      projects: {
        where: { approvalStatus: 'APPROVED', developerName: { not: null } },
        select: { developerName: true },
        orderBy: { createdAt: 'desc' },
      },
      _count: { select: { projects: { where: { approvalStatus: 'APPROVED' } } } },
    },
  });
  const byId = new Map(full.map((c) => [c.id, c]));
  // Send a plain isDemo flag, not the licence number itself.
  const items = pageIds
    .map((id) => byId.get(id))
    .filter((c): c is NonNullable<typeof c> => !!c)
    .map(({ projects, ...c }) => {
      const isDemo = demoById.get(c.id) === true;
      return { ...c, name: displayName(c.name), isDemo, workedWith: workedWithNames(projects, isDemo) };
    });

  const nextOffset = offset + items.length < total ? offset + items.length : null;

  return {
    items,
    total,
    realCount,
    nextOffset,
    ...(offset === 0 ? { facets } : {}),
  };
}

export type ContractorList = Awaited<ReturnType<typeof listContractors>>;

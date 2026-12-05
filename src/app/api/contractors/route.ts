// src/app/api/contractors/route.ts
//
// Returns contractors for the browse page, one batch at a time (KALM pagination,
// 5 Oct 2026). The old version sent every contractor in one response and the
// browser did the filtering and sorting; now the server does both and sends
// at most PAGE_SIZE cards per request, so the response stays small however
// many contractors there are.
//
// Query params (all optional):
//   trade, city, area      filters (city/area match regardless of capitals)
//   minExperience          years in business, at least
//   minProjects            projects listed, at least
//   sort                   experience (default) | projects | location
//   offset                 how many cards to skip (Load more sends the count
//                          already shown); limit is capped at PAGE_SIZE
//
// Response: { items, total, realCount, nextOffset, facets? }
//   total      how many contractors match the filters (demos included)
//   realCount  how many of those are real, not demo; the "N verified
//              contractors" line on Browse, so it updates by itself as
//              contractors are verified
//   nextOffset where the next batch starts, or null when there is no more
//   facets     the dropdown options (cities, areas with counts, trade counts),
//              only sent with the first batch (offset 0)
//
// Only ever returns VERIFIED contractors — no query param can change this.
// (A past ?includeUnverified=true escape hatch with no auth check was
// removed on purpose; the admin page has its own gated endpoint.)
//
// How it works: one light query reads just the fields needed to filter and
// sort for every verified contractor (a few small columns, no photos or
// descriptions), the same rules the browser used to apply are run here, then
// only the page being sent is fetched in full. Fine for thousands of rows;
// if it ever reaches tens of thousands, move the sort into SQL.

import { NextRequest, NextResponse } from 'next/server';
import { listContractors, SORTS, type SortOption } from '@/lib/contractor-list';

function intParam(value: string | null): number {
  const n = Number.parseInt(value ?? '', 10);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const trade = searchParams.get('trade');
  const city = searchParams.get('city');
  const area = searchParams.get('area');
  const minExperience = intParam(searchParams.get('minExperience'));
  const minProjects = intParam(searchParams.get('minProjects'));
  const sortParam = searchParams.get('sort') as SortOption | null;
  const sort: SortOption = sortParam && SORTS.includes(sortParam) ? sortParam : 'experience';
  const offset = intParam(searchParams.get('offset'));
  const limit = intParam(searchParams.get('limit'));

  return NextResponse.json(
    await listContractors({ trade, city, area, minExperience, minProjects, sort, offset, limit }),
    {
      // Public list, identical for everyone and no login involved, so
      // Vercel's network keeps a copy for 60 seconds, then serves that copy
      // while it fetches a fresh one in the background (for up to 5 minutes).
      // Visitors almost never wait on the database or a sleeping server.
      // Cost: a verification change or a take-down can take a minute or two
      // to show in Browse filters (speed, 5 Dec 2026; was 30 + 30 seconds).
      headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' },
    }
  );
}

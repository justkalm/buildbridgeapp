// src/app/browse/page.tsx
//
// Browse. Renders the first, unfiltered batch of contractors on the server
// and hands it to the interactive page (BrowseClient), so the cards arrive
// with the page instead of after a second trip to the server. The page is
// cached and rebuilt at most once a minute (speed, 5 Dec 2026), the same
// freshness as /api/contractors.

import BrowseClient from './BrowseClient';
import { listContractors } from '@/lib/contractor-list';

export const revalidate = 60;

export default async function BrowsePage() {
  // If the database is unreachable, the page still loads and BrowseClient
  // fetches the list itself (and shows its own error if that fails too).
  const initial = await listContractors({ sort: 'experience' }).catch(() => null);
  return <BrowseClient initial={initial} />;
}

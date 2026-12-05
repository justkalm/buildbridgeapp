// src/lib/refresh-public-pages.ts
//
// Public pages (homepage, Browse, trade pages, contractor profiles) are
// cached and rebuilt every few minutes (speed, 5 Dec 2026). When something
// public changes (a contractor is verified, edited or removed, a project is
// approved, added or deleted), call this so the change shows on the next
// visit instead of after the cache runs out. It marks every cached page as
// stale; each one is rebuilt the next time someone opens it.

import { revalidatePath } from 'next/cache';

export function refreshPublicPages(): void {
  try {
    revalidatePath('/', 'layout');
  } catch {
    // Never let a cache refresh fail the request that changed the data;
    // the pages refresh on their own within a few minutes anyway.
  }
}

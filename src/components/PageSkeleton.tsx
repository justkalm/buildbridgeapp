// src/components/PageSkeleton.tsx
//
// Shown the instant someone taps a link, while the next page arrives
// (speed, 5 Dec 2026). Before this the old page just sat there until the
// server answered, which read as "nothing happened" and felt laggy. Used by
// the loading.tsx files. The menu bar is the real one, so the top of the
// screen doesn't change; below it, grey shapes in the rough layout of the
// page. Screen readers hear "Loading…" (see Skeleton / BrowseCardSkeleton).

import Nav from '@/components/Nav';
import Skeleton from '@/components/Skeleton';
import BrowseCardSkeleton from '@/components/BrowseCardSkeleton';

export default function PageSkeleton({ variant = 'page' }: { variant?: 'page' | 'list' }) {
  return (
    <>
      <Nav />
      <main className="flex-1 max-w-[1180px] mx-auto px-5 sm:px-8 py-10 w-full">
        {variant === 'list' ? (
          <BrowseCardSkeleton />
        ) : (
          <div role="status" className="flex flex-col gap-4">
            <span className="sr-only">Loading…</span>
            <div className="flex items-center gap-4 mb-4">
              <Skeleton className="w-16 h-16 rounded-xl shrink-0" />
              <div className="flex-1">
                <Skeleton className="h-7 w-72 max-w-[80%] mb-3" />
                <Skeleton className="h-4 w-56 max-w-[60%]" />
              </div>
            </div>
            <Skeleton className="h-4 w-full max-w-[640px]" />
            <Skeleton className="h-4 w-full max-w-[560px]" />
            <Skeleton className="h-4 w-full max-w-[600px] mb-6" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Skeleton className="h-40 rounded-2xl" />
              <Skeleton className="h-40 rounded-2xl" />
            </div>
          </div>
        )}
      </main>
    </>
  );
}

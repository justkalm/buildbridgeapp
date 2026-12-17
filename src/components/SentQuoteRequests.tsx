// src/components/SentQuoteRequests.tsx
//
// "Requests you've sent" on the contractor dashboard: quote requests this
// contractor sent to OTHER contractors (17 Dec 2026; see
// src/lib/contractor-buyer.ts). Same data and "New" rule as the developer
// dashboard's list, from /api/quote-requests/mine, which for a contractor
// returns only the requests they sent. Status changes and replies also
// reach them by email and notification.

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { developerStatusLabel, type QuoteStatus } from '@/lib/quote-status';
import { announceNotificationsChanged } from '@/lib/use-unread-messages';

type SentRow = {
  id: string;
  projectType: string;
  location: string;
  status: QuoteStatus;
  createdAt: string;
  isNew: boolean;
  contractor: { id: string; name: string; slug: string };
};

const statusStyle: Record<QuoteStatus, string> = {
  PENDING: 'bg-paper-dim text-stone',
  CONTACTED: 'bg-sage-soft text-sage',
  QUOTED: 'bg-ink text-paper',
  DECLINED: 'bg-paper-dim text-stone line-through decoration-stone/40',
};

export default function SentQuoteRequests({
  unreadByQuoteRequest,
  onNewCount,
}: {
  unreadByQuoteRequest: Record<string, number>;
  onNewCount?: (count: number) => void;
}) {
  const [rows, setRows] = useState<SentRow[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/quote-requests/mine')
      .then((res) => (res.ok ? res.json() : []))
      .then((data: SentRow[]) => {
        if (cancelled) return;
        setRows(data);
        const fresh = data.filter((r) => r.isNew).length;
        onNewCount?.(fresh);
        if (fresh > 0) announceNotificationsChanged();
      })
      .catch(() => {
        if (!cancelled) setRows([]);
      });
    return () => {
      cancelled = true;
    };
    // Load once per dashboard visit; onNewCount is a setter from the parent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section aria-labelledby="sent-requests-heading" className="mt-10">
      <h2 id="sent-requests-heading" className="font-display text-[17px] mb-1">
        Requests you&apos;ve sent
      </h2>
      <p className="text-xs text-stone mb-4">
        Need a subcontractor? Find one on{' '}
        <Link href="/browse" className="underline underline-offset-2 hover:text-ink">
          Browse Contractors
        </Link>{' '}
        and request a quote from their profile. Their replies show here and in Messages.
      </p>
      {rows === null ? null : rows.length === 0 ? (
        <p className="text-stone text-sm">You haven&apos;t asked another contractor for a quote yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((r) => {
            const unread = unreadByQuoteRequest[r.id] ?? 0;
            return (
              <div key={r.id} className="border border-line rounded-[6px] p-4">
                <div className="flex justify-between items-start flex-wrap gap-2">
                  <div>
                    <Link
                      href={`/contractors/${r.contractor.slug}`}
                      className="font-medium text-sm hover:underline underline-offset-2"
                    >
                      {r.contractor.name}
                    </Link>
                    <p className="text-stone text-xs mt-0.5">
                      {r.projectType} · {r.location}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {r.isNew && (
                      <span className="inline-block text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-ink text-paper">
                        New
                      </span>
                    )}
                    <span className={`inline-block text-[11px] font-medium px-2.5 py-0.5 rounded-full ${statusStyle[r.status]}`}>
                      {developerStatusLabel[r.status]}
                    </span>
                    <span className="text-xs text-stone">{new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <Link
                  href={`/messages/${r.id}`}
                  className="mt-3 inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-full border border-line text-ink hover:border-ink transition-colors"
                >
                  Open conversation
                  {unread > 0 && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-ink text-paper">
                      {unread} new message{unread === 1 ? '' : 's'}
                    </span>
                  )}
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

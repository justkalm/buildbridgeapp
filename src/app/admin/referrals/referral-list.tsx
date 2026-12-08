// src/app/admin/referrals/referral-list.tsx
//
// The contractor list on Admin > Referrals, with the WhatsApp buttons.
//  - Share: the phone's share sheet with the image and the message
//    (Web Share API). The image is fetched when the page loads, so the tap
//    goes straight to the share sheet: browsers only allow sharing right
//    after a tap.
//  - Open chat: wa.me with the message typed in (no image; links can't
//    carry one).
//  - Sent: a tick saved in this browser's localStorage, not the database,
//    so it shows on this device only. Fine for one person sending ~40.

'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { REFERRAL_IMAGE_PATH } from '@/lib/whatsapp';

export type ReferralRow = {
  slug: string;
  name: string;
  phone: string;
  text: string;
  chatLink: string | null;
};

const STORE_KEY = 'kalm-admin-referrals-sent';
const STORE_EVENT = 'kalm-referrals-sent-change';

function readSent(): string {
  try {
    return window.localStorage.getItem(STORE_KEY) ?? '{}';
  } catch {
    return '{}';
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(STORE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(STORE_EVENT, onChange);
  };
}

function parseSent(raw: string): Record<string, string> {
  try {
    const value: unknown = JSON.parse(raw);
    return value && typeof value === 'object' ? (value as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function setSent(slug: string, sent: boolean) {
  const current = parseSent(readSent());
  if (sent) current[slug] = new Date().toISOString();
  else delete current[slug];
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(current));
  } catch {
    // Private mode or storage blocked: the tick just won't be remembered.
  }
  window.dispatchEvent(new Event(STORE_EVENT));
}

export default function ReferralList({ rows }: { rows: ReferralRow[] }) {
  const sentRaw = useSyncExternalStore(subscribe, readSent, () => '{}');
  const sent = parseSent(sentRaw);
  const imageRef = useRef<File | null>(null);
  const [canShareImage, setCanShareImage] = useState(false);
  const [note, setNote] = useState<{ slug: string; text: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(REFERRAL_IMAGE_PATH)
      .then((res) => res.blob())
      .then((blob) => {
        if (cancelled) return;
        const file = new File([blob], 'kalm-referral.png', { type: 'image/png' });
        imageRef.current = file;
        setCanShareImage(typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] }));
      })
      .catch(() => {
        // No image to share: the Share button stays hidden, Open chat still works.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function share(row: ReferralRow) {
    const file = imageRef.current;
    if (!file) return;
    try {
      await navigator.share({ files: [file], text: row.text });
      setSent(row.slug, true);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return; // closed the share sheet
      setNote({ slug: row.slug, text: 'Could not open the share sheet. Use Open chat instead.' });
    }
  }

  async function copy(row: ReferralRow) {
    try {
      await navigator.clipboard.writeText(row.text);
      setNote({ slug: row.slug, text: 'Message copied.' });
    } catch {
      setNote({ slug: row.slug, text: 'Could not copy. Long-press the message in WhatsApp instead.' });
    }
  }

  const sentCount = rows.filter((r) => sent[r.slug]).length;

  return (
    <>
      <p className="text-sm text-stone mb-3">
        {rows.length} verified {rows.length === 1 ? 'contractor' : 'contractors'}, {sentCount} marked sent on this
        device.
      </p>
      <ul className="flex flex-col gap-3">
        {rows.map((row) => {
          const isSent = Boolean(sent[row.slug]);
          return (
            <li key={row.slug} className="border border-line rounded-md bg-white p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                <span className="font-medium">{row.name}</span>
                <span className="text-sm text-stone">{row.phone}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {canShareImage && (
                  <button
                    type="button"
                    onClick={() => share(row)}
                    className="text-sm bg-ink text-paper rounded-md px-3 py-2 hover:opacity-90"
                  >
                    Share image + message
                  </button>
                )}
                {row.chatLink ? (
                  <a
                    href={row.chatLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setSent(row.slug, true)}
                    className={`text-sm rounded-md px-3 py-2 border ${
                      canShareImage ? 'border-line hover:border-ink' : 'bg-ink text-paper border-ink hover:opacity-90'
                    }`}
                  >
                    Open chat
                  </a>
                ) : (
                  <span className="text-sm text-stone">Check this number, no WhatsApp link</span>
                )}
                <button
                  type="button"
                  onClick={() => copy(row)}
                  className="text-sm rounded-md px-3 py-2 border border-line hover:border-ink"
                >
                  Copy message
                </button>
                <label className="ml-auto flex items-center gap-2 text-sm text-stone cursor-pointer">
                  <input type="checkbox" checked={isSent} onChange={(e) => setSent(row.slug, e.target.checked)} />
                  Sent
                </label>
              </div>
              {note?.slug === row.slug && <p className="text-xs text-stone mt-2">{note.text}</p>}
            </li>
          );
        })}
      </ul>
    </>
  );
}

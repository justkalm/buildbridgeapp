// src/components/IntentLink.tsx
//
// A <Link> that only preloads its page once someone shows interest: the
// pointer moves over it, a finger touches it, or it gets keyboard focus.
// Used for the contractor cards on Browse and the trade pages (speed,
// 5 Dec 2026): a normal Link preloads as soon as it scrolls into view, so a
// list of 20 cards fetched 20 profiles in the background, on mobile data,
// for pages most visitors never open. Same pattern as the Next.js docs'
// HoverPrefetchLink, with touch and focus added for phones and keyboards.

'use client';

import Link from 'next/link';
import { useState, type ComponentProps } from 'react';

export default function IntentLink({ onMouseEnter, onTouchStart, onFocus, ...props }: ComponentProps<typeof Link>) {
  const [active, setActive] = useState(false);
  return (
    <Link
      {...props}
      prefetch={active ? null : false}
      onMouseEnter={(e) => {
        setActive(true);
        onMouseEnter?.(e);
      }}
      onTouchStart={(e) => {
        setActive(true);
        onTouchStart?.(e);
      }}
      onFocus={(e) => {
        setActive(true);
        onFocus?.(e);
      }}
    />
  );
}

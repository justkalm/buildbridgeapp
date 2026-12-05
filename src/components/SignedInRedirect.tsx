// src/components/SignedInRedirect.tsx
//
// Sends a signed-in contractor or developer from the homepage to their
// dashboard. This used to happen on the server (auth() in src/app/page.tsx),
// which made the homepage rebuild on every visit for everyone. Doing it in
// the browser lets the homepage be cached (speed, 5 Dec 2026); a signed-in
// visitor sees the homepage for a moment before moving on.

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

export default function SignedInRedirect() {
  const { status, data } = useSession();
  const router = useRouter();
  const role = (data?.user as { role?: string } | undefined)?.role;

  useEffect(() => {
    if (status !== 'authenticated') return;
    if (role === 'contractor') router.replace('/contractor/dashboard');
    else if (role === 'developer') router.replace('/dashboard');
  }, [status, role, router]);

  return null;
}

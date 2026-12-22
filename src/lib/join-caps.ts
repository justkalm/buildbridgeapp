// src/lib/join-caps.ts
//
// The whole-site daily limits on the no-login /join form, in one place
// (22 Dec 2026).
//
// These caps are shared by every visitor. They guard cost (Blob storage)
// and admin's inbox against a flood from many IPs, but the same sharing
// means a stranger can use the day's allowance up and real contractors
// then see "try again tomorrow". Before this they were low (30 PDF uploads,
// 100 forms, 600 photos a day), so three IPs could pause PDF joins for a
// whole day, and nobody found out.
//
// So: the caps are set well above any real onboarding day, and the first
// time a cap is hit in a day, admin gets a push alert (once per cap per
// day), so a pause is noticed and can be dealt with the same day.
// The per-IP limits in each route stay as they were.

import { checkRateLimit } from '@/lib/rate-limit';
import { sendAdminPush } from '@/lib/push';

export const DAY_MS = 24 * 60 * 60 * 1000;

export const JOIN_DAILY_CAPS = {
  // Each send of either join form (photos form or PDF form).
  forms: { key: 'join-form:all', maxAttempts: 300, label: 'join forms' },
  // Each photo stored by /api/join/upload (5MB at most each).
  photos: { key: 'join-upload:all', maxAttempts: 3000, label: 'join photo uploads' },
  // Each permission to upload a portfolio PDF (30MB at most each).
  pdfs: { key: 'join-portfolio-upload:all', maxAttempts: 200, label: 'portfolio PDF uploads' },
} as const;

export type JoinCap = keyof typeof JOIN_DAILY_CAPS;

/**
 * Counts one use of a whole-site cap. Returns false when the day's cap is
 * used up; the first time that happens each day, admin gets a push alert.
 * Never throws because of the alert.
 */
export async function takeJoinDailyCap(cap: JoinCap): Promise<boolean> {
  const { key, maxAttempts, label } = JOIN_DAILY_CAPS[cap];
  if (await checkRateLimit(key, { maxAttempts, windowMs: DAY_MS })) return true;

  console.error(`Daily cap reached: ${label} (${maxAttempts} a day). Real contractors are being turned away.`);
  // One alert per cap per day: checkRateLimit with 1 attempt is a "first time today?" check.
  if (await checkRateLimit(`join-cap-alert:${cap}`, { maxAttempts: 1, windowMs: DAY_MS })) {
    await sendAdminPush({
      title: 'Join form paused for today',
      body: `The daily limit of ${maxAttempts} ${label} was reached, so new contractors see "try again tomorrow". Check Applications for spam, or raise the limit in src/lib/join-caps.ts.`,
      url: '/admin/applications',
    }).catch((err) => console.error('Could not send the cap alert:', err));
  }
  return false;
}

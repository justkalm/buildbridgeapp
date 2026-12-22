// src/app/api/cron/quote-reminders/route.ts
//
// KALM-209. Runs once a day (vercel.json) and does two things for quote
// requests (kind QUOTE) that are still PENDING and have no message from the
// contractor:
//   - 2 days old: ONE reminder to the contractor (email + push). Skipped when
//     the lead is blurred for them (over the free cap), because they cannot
//     act on it and a nag would just be an upgrade push.
//   - 10 days old: ONE note to the developer ("no reply yet, try another").
// reminderSentAt / noReplyNoticeSentAt are stamped only after a send works, so
// a failed email is retried the next day, and nobody is emailed twice. Only
// requests from the last 30 days are looked at, so an old backlog is never
// emailed in one go (see REMINDERS_FROM). At most BATCH of each kind per run;
// the reminder step looks through up to SCAN_LIMIT rows to find them.
//
// Protected by CRON_SECRET: Vercel sends "Authorization: Bearer <CRON_SECRET>"
// on cron calls when that env var is set. If the secret is not set, the route
// refuses everything (fail closed).

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requesterContactFor } from '@/lib/contractor-buyer';
import { sendNoReplyNoticeEmail, sendQuoteReminderEmail } from '@/lib/email';
import { sendPush } from '@/lib/push';
import { computeLeadVisibility, getMonthStart, type LeadVisibility } from '@/lib/lead-limits';
import { monthLeadsFor } from '@/lib/month-leads';

const BATCH = 50;
// How many waiting requests the reminder step may look through to find its
// BATCH. Some are skipped (blurred for a free-plan contractor, or the email
// failed) and stay unstamped, so they come back every day. With only BATCH
// rows read, 50 such rows used to fill every run and block reminders for
// everyone newer (22 Dec 2026). Rows are tiny, so reading more is cheap.
const SCAN_LIMIT = 500;
const DAY_MS = 24 * 60 * 60 * 1000;
// Requests made before this date are never reminded about, so the first run
// after launch cannot email people about old test requests (4 Oct 2026).
const REMINDERS_FROM = new Date('2026-10-05T00:00:00+05:30');

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Not authorised' }, { status: 401 });
  }

  const now = Date.now();
  const baseUrl = process.env.NEXTAUTH_URL ?? '';
  const windowStart = new Date(Math.max(now - 30 * DAY_MS, REMINDERS_FROM.getTime()));
  const noContractorReply = { messages: { none: { senderRole: 'CONTRACTOR' as const } } };
  const stillWaiting = {
    kind: 'QUOTE' as const,
    status: 'PENDING' as const,
    ...noContractorReply,
  };

  // 1) Reminders to contractors, 2 days in.
  const toRemind = await prisma.quoteRequest.findMany({
    where: {
      ...stillWaiting,
      reminderSentAt: null,
      createdAt: { gte: windowStart, lte: new Date(now - 2 * DAY_MS) },
      // Listings with no login (added by hand, not claimed yet) have nobody
      // to remind; leave them out here so they never take a batch slot.
      contractor: { passwordHash: { not: null } },
    },
    orderBy: { createdAt: 'asc' },
    take: SCAN_LIMIT,
    select: {
      id: true,
      createdAt: true,
      projectType: true,
      location: true,
      contractor: { select: { id: true, name: true, email: true, passwordHash: true, tier: true } },
    },
  });
  // Is this lead fully visible to its contractor? Same rule as the dashboard
  // (applyLeadVisibility): this month's leads past the free cap are blurred
  // for a free-plan contractor; leads from an earlier month never are. The
  // old check (isFullyVisibleLead) only knew this month's leads, so a lead
  // from late last month was never reminded about and kept its batch slot
  // (22 Dec 2026). Worked out once per contractor per run.
  const monthStart = getMonthStart(new Date(now));
  const visibilityByContractor = new Map<string, Map<string, LeadVisibility>>();
  async function fullyVisible(r: (typeof toRemind)[number]): Promise<boolean> {
    if (r.createdAt < monthStart || r.contractor.tier !== 'LISTED') return true;
    let visibility = visibilityByContractor.get(r.contractor.id);
    if (!visibility) {
      visibility = computeLeadVisibility(r.contractor.tier, await monthLeadsFor(r.contractor.id, monthStart));
      visibilityByContractor.set(r.contractor.id, visibility);
    }
    return visibility.get(r.id) === 'full';
  }

  let reminded = 0;
  let failedSends = 0;
  for (const r of toRemind) {
    if (reminded >= BATCH) break;
    // Email is down or misconfigured: stop for today instead of trying
    // hundreds of rows. Nothing is stamped, so tomorrow tries again.
    if (failedSends >= 5) break;
    if (!r.contractor.passwordHash) continue; // placeholder profile, no account to remind
    if (!(await fullyVisible(r))) continue;
    const sent = await sendQuoteReminderEmail({
      toEmail: r.contractor.email,
      contractorName: r.contractor.name,
      projectType: r.projectType,
      location: r.location,
      dashboardUrl: `${baseUrl}/contractor/dashboard`,
    });
    if (!sent) {
      failedSends++;
      continue;
    }
    await sendPush('CONTRACTOR', r.contractor.id, {
      title: 'A quote request is waiting',
      body: `${r.projectType} in ${r.location}`,
      url: '/contractor/dashboard',
      tag: `quote-reminder-${r.id}`,
    });
    await prisma.quoteRequest.update({ where: { id: r.id }, data: { reminderSentAt: new Date() } });
    reminded++;
  }

  // 2) No-reply notices to developers, 10 days in.
  const toNotify = await prisma.quoteRequest.findMany({
    where: { ...stillWaiting, noReplyNoticeSentAt: null, createdAt: { gte: windowStart, lte: new Date(now - 10 * DAY_MS) } },
    orderBy: { createdAt: 'asc' },
    take: BATCH,
    select: {
      id: true,
      projectType: true,
      contractor: { select: { name: true } },
      developer: { select: { id: true, name: true, email: true } },
    },
  });
  let notified = 0;
  for (const r of toNotify) {
    // A request another contractor sent: tell that contractor, at their
    // real email (src/lib/contractor-buyer.ts).
    const requester = await requesterContactFor(r.developer);
    const sent = await sendNoReplyNoticeEmail({
      toEmail: requester.email,
      toName: requester.name,
      contractorName: r.contractor.name,
      projectType: r.projectType,
      browseUrl: `${baseUrl}/browse`,
    });
    if (!sent) continue;
    await prisma.quoteRequest.update({ where: { id: r.id }, data: { noReplyNoticeSentAt: new Date() } });
    notified++;
  }

  return NextResponse.json({ ok: true, reminded, notified });
}

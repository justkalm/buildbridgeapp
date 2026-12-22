// src/app/api/quote-requests/route.ts
//
// The core mechanic of this slice: a developer requests a quote from a
// contractor, and that fires a notification email.
//
// Failure handling is deliberate here: the QuoteRequest row is written
// FIRST, before attempting the email. If the email send fails, the request
// is still recorded (developer's intent isn't lost) but `emailSentAt` stays
// null — that's your signal, checkable in the database, that a request
// didn't actually notify anyone. The API still returns success to the
// developer in that case, since their request WAS received; silently
// telling them it failed when their data was in fact saved would be its
// own kind of wrong. This tradeoff is worth revisiting once there's a
// dashboard for you to see emailSentAt failures — for now, check it
// directly in the database if requests seem to be going unanswered.
//
// EMAIL VERIFICATION GATE. Logging in does NOT require a verified email
// (see the Developer model comment in prisma/schema.prisma — that's still
// true), but sending a quote request does. A request puts the developer's
// email and phone in front of a real contractor and costs us an email
// send; letting an unverified (possibly fake or mistyped) address do that
// means contractors reply into the void, or someone signs up with a
// stranger's email and spams contractors under that name. Unverified
// developers get a 403 with code 'EMAIL_NOT_VERIFIED' and a human message
// pointing them at the resend link — the quote form on the contractor
// profile page shows the API's message as-is. The check runs after auth
// and BEFORE the rate limiter, so a blocked attempt doesn't also eat one
// of the developer's 20/hour.
//
// CONTRACTOR TO CONTRACTOR (17 Dec 2026). A signed-in contractor can send a
// quote request too: main contractors hire subcontractors. Their own listing
// must be verified, they can't send one to themselves, and the request is
// sent under their hidden buyer account so everything downstream works as
// for a developer (src/lib/contractor-buyer.ts). Same 20/hour limit. It
// counts as a lead for the receiving contractor like any other request.
// "Save as a project" is a developer feature and is ignored for them.

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createQuoteRequest } from '@/lib/create-quote-request';
import { createSavedProject } from '@/lib/saved-projects';
import { checkRateLimit } from '@/lib/rate-limit';
import { requireVerifiedDeveloperEmail } from '@/lib/require-verified-email';
import { MAX_BUDGET_RUPEES, formatBudgetLabel } from '@/lib/budget';
import { MAX_BUILT_UP_AREA_SQFT } from '@/lib/project-fields';
import {
  BuyerAccountUnavailable,
  buyerDisplayName,
  checkContractorCanSend,
  getOrCreateBuyerDeveloper,
} from '@/lib/contractor-buyer';
import { requireVerifiedContractorEmail } from '@/lib/require-verified-email';

const quoteRequestSchema = z.object({
  contractorId: z.string().min(1),
  projectType: z.string().trim().min(1).max(200),
  location: z.string().trim().min(1).max(200),
  // Optional typed-in rupee amount (whole rupees). The stored and emailed
  // text ("Rs. 12,50,000" or "Not specified") is built here, not sent by
  // the browser, so its format is always the same. See src/lib/budget.ts.
  budgetAmount: z.number().int().min(1).max(MAX_BUDGET_RUPEES).nullish(),
  // Optional built-up area in sq ft (migration 9b).
  builtUpAreaSqft: z.number().int().min(1).max(MAX_BUILT_UP_AREA_SQFT).nullish(),
  details: z.string().trim().min(1).max(2000),
  contactPhone: z.string().trim().min(6).max(20),
  // Optional: also keep these details as a saved project under this name.
  saveAsProject: z.object({ name: z.string().trim().min(1).max(80) }).nullish(),
});

async function parseBody(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return { ok: false, error: NextResponse.json({ error: 'Invalid request body' }, { status: 400 }) } as const;
  }
  const parsed = quoteRequestSchema.safeParse(body);
  if (!parsed.success) {
    return {
      ok: false,
      error: NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 }),
    } as const;
  }
  return { ok: true, data: parsed.data } as const;
}

function tooMany() {
  return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;

  if (session?.user?.id && role === 'contractor') {
    return postFromContractor(req, session.user.id);
  }

  // Explicit role check, not just "is someone logged in". Before this,
  // the check below (looking up a Developer row by session.user.id) would
  // incidentally reject a contractor's session too, since contractor and
  // developer IDs live in separate tables — but that was true by
  // coincidence, not by design. A future refactor that shared an ID space
  // between the two tables could silently reopen this. Checking the role
  // directly makes the intent explicit regardless of how IDs happen to be
  // generated.
  if (!session?.user?.id || role !== 'developer') {
    return NextResponse.json({ error: 'You must be signed in to request a quote' }, { status: 401 });
  }

  // Before rate limiting — see file header ("EMAIL VERIFICATION GATE").
  const notVerified = await requireVerifiedDeveloperEmail(
    session.user.id,
    'Please verify your email before requesting quotes. Check your inbox for the verification link, or resend it from your dashboard.'
  );
  if (notVerified) return notVerified;

  // Rate limited per developer (not per IP) — this route is already behind
  // login, so the realistic abuse case is a logged-in account blasting
  // quote requests at many contractors, spamming their inboxes and
  // burning email-sending cost. 20/hour is generous for a genuine
  // developer shortlisting contractors, while still capping a scripted or
  // malicious burst.
  if (!(await checkRateLimit(`quote-request:${session.user.id}`, { maxAttempts: 20, windowMs: 60 * 60 * 1000 }))) {
    return tooMany();
  }

  const parsed = await parseBody(req);
  if (!parsed.ok) return parsed.error;

  const { contractorId, projectType, location, budgetAmount, builtUpAreaSqft, details, contactPhone, saveAsProject } = parsed.data;
  const budgetRangeLabel = formatBudgetLabel(budgetAmount);

  // Verified listings only, like messages and site visits (22 Dec 2026):
  // a pending or rejected contractor has no public profile, so a request
  // to one can only come from an old open tab or a hand-made call.
  const contractor = await prisma.contractor.findFirst({
    where: { id: contractorId, verificationStatus: 'VERIFIED' },
    select: { id: true, name: true, email: true, passwordHash: true },
  });

  if (!contractor) {
    return NextResponse.json({ error: 'Contractor not found' }, { status: 404 });
  }

  const developer = await prisma.developer.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true },
  });

  if (!developer) {
    // Session refers to a developer that no longer exists in the DB;
    // shouldn't normally happen, but fail clearly rather than proceeding
    // with missing data.
    return NextResponse.json({ error: 'Account not found' }, { status: 401 });
  }

  // Writes the request, then notifies contractor and admin. See
  // src/lib/create-quote-request.ts.
  const result = await createQuoteRequest({
    developer,
    contractor,
    fields: { projectType, location, budgetRangeLabel, builtUpAreaSqft: builtUpAreaSqft ?? null, details, contactPhone },
  });

  // "Save these details as a project" on the form. Saving is a bonus: if it
  // fails (e.g. the 50-project cap), the request has still been sent, so
  // report it softly instead of failing the whole request.
  let projectSaved: boolean | undefined;
  if (saveAsProject) {
    const saved = await createSavedProject(developer.id, {
      name: saveAsProject.name,
      workNeeded: projectType,
      location,
      budgetAmount,
      details,
    }).catch(() => null);
    projectSaved = !!saved;
  }

  return NextResponse.json({ ...result, projectSaved });
}

// A contractor asking another contractor for a quote. See the file header.
async function postFromContractor(req: NextRequest, senderId: string) {
  const sender = await prisma.contractor.findUnique({
    where: { id: senderId },
    select: { id: true, name: true, email: true, phone: true, verificationStatus: true },
  });
  if (!sender) {
    return NextResponse.json({ error: 'Account not found' }, { status: 401 });
  }

  const notVerified = await requireVerifiedContractorEmail(
    sender.id,
    'Please verify your email before requesting quotes. Check your inbox for the verification link.'
  );
  if (notVerified) return notVerified;

  if (!(await checkRateLimit(`quote-request:contractor:${sender.id}`, { maxAttempts: 20, windowMs: 60 * 60 * 1000 }))) {
    return tooMany();
  }

  const parsed = await parseBody(req);
  if (!parsed.ok) return parsed.error;
  const { contractorId, projectType, location, budgetAmount, builtUpAreaSqft, details, contactPhone } = parsed.data;

  const target = await prisma.contractor.findUnique({
    where: { id: contractorId },
    select: { id: true, name: true, email: true, passwordHash: true, verificationStatus: true },
  });
  const check = checkContractorCanSend(sender, target);
  if (!check.ok || !target) {
    const failed = check.ok ? { status: 404, error: 'Contractor not found', code: 'NOT_FOUND' } : check;
    return NextResponse.json({ error: failed.error, code: failed.code }, { status: failed.status });
  }

  let buyer: { id: string };
  try {
    buyer = await getOrCreateBuyerDeveloper(sender);
  } catch (e) {
    if (!(e instanceof BuyerAccountUnavailable)) throw e;
    return NextResponse.json({ error: 'Something went wrong. Please contact us.' }, { status: 409 });
  }

  const result = await createQuoteRequest({
    // The receiving contractor and admin see the sender's business name
    // marked "(contractor)" and their real email, never the buyer address.
    developer: { id: buyer.id, name: buyerDisplayName(sender.name), email: sender.email },
    contractor: target,
    fields: {
      projectType,
      location,
      budgetRangeLabel: formatBudgetLabel(budgetAmount),
      builtUpAreaSqft: builtUpAreaSqft ?? null,
      details,
      contactPhone,
    },
    fromContractor: true,
  });

  return NextResponse.json(result);
}

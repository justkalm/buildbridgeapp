// src/app/api/contractors/me/projects/route.ts
//
// GET lists the logged-in contractor's own projects. POST creates a new
// one. Unlike PATCH /api/contractors/me (profile fields), adding a project
// does NOT reset verificationStatus — "Verified" is about the contractor's
// license being checked, not about independently confirming every project
// claim (the schema comment on Project already says these are
// "admin-entered from what the contractor reports, not independently
// verified" — that was true when admin typed them in, and it's equally
// true now that the contractor types them in directly; nothing about who
// enters the data changes its verification status).

import { refreshPublicPages } from '@/lib/refresh-public-pages';
import { NextResponse, after } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { positiveWhole } from '@/lib/project-validation';
import { isOwnBlobImageUrl } from '@/lib/validate-image-url';
import { checkRateLimit } from '@/lib/rate-limit';
import { sendProjectForReviewEmail } from '@/lib/email';
import { SITE_URL } from '@/lib/site';

async function requireContractor() {
  const session = await auth();
  if (!session?.user || (session.user as { role?: string }).role !== 'contractor') {
    return null;
  }
  return session.user.id as string;
}

export async function GET() {
  const contractorId = await requireContractor();
  if (!contractorId) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const projects = await prisma.project.findMany({
    where: { contractorId },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(projects);
}

const projectSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  developerName: z.string().trim().max(200).optional(),
  projectType: z.string().trim().max(200).optional(),
  squareFeet: positiveWhole('Sq ft').nullable().optional(),
  elevationFloors: positiveWhole('Floors').nullable().optional(),
  committedDurationMonths: positiveWhole('Committed duration').nullable().optional(),
  actualDurationMonths: positiveWhole('Actual duration').nullable().optional(),
  imageUrls: z
    .array(z.string().url())
    .max(20)
    .refine((urls) => urls.every(isOwnBlobImageUrl), {
      message: 'Image URLs must come from this app\'s own upload endpoint',
    })
    .default([]),
});

export async function POST(req: Request) {
  const contractorId = await requireContractor();
  if (!contractorId) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  // Rate limited per contractor — this route is already behind login, so
  // the realistic abuse case is a logged-in account scripting unlimited
  // project creation (each with up to 20 image URLs). 20/hour is generous
  // for genuine use — nobody legitimately adds more than a handful of
  // projects in one sitting.
  if (!(await checkRateLimit(`project-create:${contractorId}`, { maxAttempts: 20, windowMs: 60 * 60 * 1000 }))) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = projectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 }
    );
  }

  // A contractor's own project starts PENDING: saved, but hidden from the
  // public until the admin approves it (KALM-252).
  const project = await prisma.project.create({
    data: { ...parsed.data, contractorId, approvalStatus: 'PENDING', submittedAt: new Date() },
  });

  // Tell the admin inbox it is waiting. Mail failures are logged under Admin >
  // Failed emails. Each contractor is already limited to 20 creates an hour
  // above, which also caps how many of these emails one account can send.
  // It runs after the response is sent (same pattern as the re-verify email),
  // so a slow or failing mail service or lookup can never make a saved
  // project look like a failed save.
  after(async () => {
    try {
      const owner = await prisma.contractor.findUnique({ where: { id: contractorId }, select: { name: true } });
      await sendProjectForReviewEmail({
        contractorName: owner?.name ?? 'A contractor',
        projectTitle: project.title,
        photoCount: project.imageUrls.length,
        kind: 'new',
        reviewUrl: `${SITE_URL}/admin/review`,
      });
    } catch (err) {
      console.error('Project review email failed:', err);
    }
  });

  refreshPublicPages();
  return NextResponse.json(project);
}

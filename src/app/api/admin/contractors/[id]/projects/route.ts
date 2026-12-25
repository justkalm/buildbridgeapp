// src/app/api/admin/contractors/[id]/projects/route.ts
//
// Lists one contractor's projects for the admin review-editing panel on
// /admin/contractors. Fetched on demand when a row expands, not upfront
// for every contractor in the list — most contractors' projects are never
// looked at in a given admin session, so eagerly including them in the
// main list response would mean fetching and shipping a lot of data
// nobody ends up using.

import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { isOwnBlobImageUrl } from '@/lib/validate-image-url';
import { positiveWhole } from '@/lib/project-validation';
import { rejectCrossOrigin } from '@/lib/same-origin';
import { refreshPublicPages } from '@/lib/refresh-public-pages';
import { syncContractorToOps } from '@/lib/ops-sync';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const { id } = await params;

  const projects = await prisma.project.findMany({
    where: { contractorId: id },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      title: true,
      developerName: true,
      reviewRating: true,
      reviewText: true,
      reviewedAt: true,
    },
  });

  return NextResponse.json(projects);
}

// POST: add completed projects (and a logo, only if the listing has none) to
// a contractor who already has a listing. Used when a contractor signed up
// themself and then sent a portfolio PDF: "Add a Contractor" can't help
// (it always makes a new listing and the email is unique), and the admin
// row PATCH only covers status, tier, licence, notes and area.
//
// Like "Add a Contractor", admin-entered projects are APPROVED. It never
// touches the contractor's own bio, trades, email, phone or verification.
// No more than 10 projects in one call, and refuses a title the listing
// already has, so a repeated call can't double them.

const addProjectSchema = z.object({
  title: z.string().trim().min(1).max(200),
  developerName: z.string().trim().max(200).optional(),
  projectType: z.string().trim().max(200).optional(),
  squareFeet: positiveWhole('Sq ft').optional(),
  elevationFloors: positiveWhole('Floors').optional(),
  imageUrls: z
    .array(z.string().url())
    .max(10)
    .refine((urls) => urls.every(isOwnBlobImageUrl), {
      message: "Image URLs must come from this app's own upload endpoint",
    })
    .default([]),
});

const addBodySchema = z.object({
  projects: z.array(addProjectSchema).min(1).max(10),
  logoUrl: z
    .string()
    .url()
    .refine(isOwnBlobImageUrl, { message: "The logo must come from this app's own upload endpoint" })
    .optional(),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = rejectCrossOrigin(req);
  if (blocked) return blocked;

  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const { id } = await params;

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  const parsed = addBodySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid data' }, { status: 400 });
  }
  const data = parsed.data;

  const contractor = await prisma.contractor.findUnique({
    where: { id },
    select: { id: true, logoUrl: true, projects: { select: { title: true } } },
  });
  if (!contractor) {
    return NextResponse.json({ error: 'Contractor not found' }, { status: 404 });
  }

  const existing = new Set(contractor.projects.map((p) => p.title.trim().toLowerCase()));
  const repeated = data.projects.find((p) => existing.has(p.title.toLowerCase()));
  if (repeated) {
    return NextResponse.json(
      { error: `This listing already has a project called "${repeated.title}"` },
      { status: 409 }
    );
  }

  const setLogo = !!data.logoUrl && !contractor.logoUrl;

  await prisma.$transaction([
    prisma.project.createMany({
      data: data.projects.map((p) => ({
        contractorId: id,
        title: p.title,
        developerName: p.developerName,
        projectType: p.projectType,
        squareFeet: p.squareFeet,
        elevationFloors: p.elevationFloors,
        imageUrls: p.imageUrls,
        // Entered and uploaded by the admin, so trusted (KALM-252).
        approvalStatus: 'APPROVED' as const,
      })),
    }),
    ...(setLogo ? [prisma.contractor.update({ where: { id }, data: { logoUrl: data.logoUrl } })] : []),
  ]);

  syncContractorToOps(id, 'contractor.updated');
  refreshPublicPages();
  return NextResponse.json({ added: data.projects.length, logoSet: setLogo });
}

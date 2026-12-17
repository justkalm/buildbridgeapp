// src/app/api/admin/developers/route.ts
//
// Lists every Developer account (the site's "users" — people who sign up
// to submit quote requests). Read-only for now: no edit/delete here, since
// there's no product reason yet to modify a developer's account from
// admin. Gated the same way as the rest of /api/admin.

import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';
import { NOT_A_BUYER_ROW } from '@/lib/contractor-buyer';

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  // Contractors' hidden buyer accounts (src/lib/contractor-buyer.ts) are
  // not developers and are left out.
  const developers = await prisma.developer.findMany({
    where: NOT_A_BUYER_ROW,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
      _count: { select: { quoteRequests: true } },
    },
  });

  return NextResponse.json(developers);
}

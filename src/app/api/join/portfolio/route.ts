// src/app/api/join/portfolio/route.ts
//
// Receives the short version of the /join form (14 Dec 2026): business name,
// phone, email, trades, GST number, and a portfolio PDF already on Blob. Saved
// as a ContractorApplication like the full form (src/app/api/join/route.ts),
// with the same limits, email and phone alert. A person makes the listing
// from the PDF; nothing here is public.

import { after, NextRequest, NextResponse } from 'next/server';
import { head } from '@vercel/blob';
import { prisma } from '@/lib/prisma';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { isSameOrigin } from '@/lib/same-origin';
import { takeJoinDailyCap } from '@/lib/join-caps';
import { JOIN_MAX_PORTFOLIO_BYTES, joinPortfolioSchema, storedPortfolio } from '@/lib/join-form';
import { sendContractorApplicationEmail } from '@/lib/email';
import { sendAdminPush } from '@/lib/push';
import { SITE_URL } from '@/lib/site';

const HOUR = 60 * 60 * 1000;

// Asks our own Blob store about the file, so a made-up address, or a file in
// someone else's store, is refused.
async function isStoredPdf(url: string): Promise<boolean> {
  try {
    const file = await head(url);
    return file.contentType === 'application/pdf' && file.size > 0 && file.size <= JOIN_MAX_PORTFOLIO_BYTES;
  } catch (err) {
    console.error('Could not find a portfolio PDF on Vercel Blob:', err);
    return false;
  }
}

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: 'Not allowed' }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = joinPortfolioSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 });
  }

  // Same counters as the full form: both fill the same admin list.
  const ip = getClientIp(req);
  if (!(await checkRateLimit(`join-form:${ip}`, { maxAttempts: 15, windowMs: HOUR }))) {
    return NextResponse.json({ error: 'Too many forms sent. Please try again later.' }, { status: 429 });
  }
  if (!(await takeJoinDailyCap('forms'))) {
    return NextResponse.json(
      { error: 'We have had a lot of forms today. Please try again tomorrow or message us on WhatsApp.' },
      { status: 429 }
    );
  }

  const data = parsed.data;
  if (!(await isStoredPdf(data.portfolioUrl))) {
    return NextResponse.json({ error: 'We could not find your PDF. Please upload it again.' }, { status: 400 });
  }

  await prisma.contractorApplication.create({
    data: {
      businessName: data.businessName,
      phone: data.phone,
      email: data.email,
      area: '', // not asked
      tradeTypes: data.tradeTypes,
      gstNumber: data.gstNumber,
      hasInsurance: false, // not asked; the column needs a value
      projects: storedPortfolio(data.portfolioUrl),
      consentAt: new Date(),
    },
  });

  await sendContractorApplicationEmail({
    businessName: data.businessName,
    area: '',
    tradeCount: data.tradeTypes.length,
    projectCount: 0,
    portfolio: true,
    adminUrl: `${SITE_URL}/admin/applications`,
  });
  after(() =>
    sendAdminPush({
      title: 'New contractor portfolio',
      body: data.businessName.slice(0, 60),
      url: '/admin/applications',
    })
  );

  return NextResponse.json({ ok: true });
}

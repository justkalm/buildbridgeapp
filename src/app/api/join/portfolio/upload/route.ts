// src/app/api/join/portfolio/upload/route.ts
//
// Gives the /join page permission to upload ONE portfolio PDF straight to
// Vercel Blob (14 Dec 2026). The file itself never passes through here:
// Vercel refuses request bodies over 4.5MB and portfolios are often bigger.
//
// Nobody is signed in, so the permission is kept narrow: one exact file name
// (random, and it can't be overwritten), PDF only, 30MB at most, gone after
// 15 minutes. And there are few of them, since each one can cost 30MB of
// storage: 10 an hour per IP, plus a whole-site
// daily cap (src/lib/join-caps.ts, with an admin alert when it is hit).
//
// Uses Blob's signed URLs, not handleUpload(): that one needs a
// BLOB_READ_WRITE_TOKEN, which the live site doesn't have (Vercel signs it in
// to Blob by OIDC instead).

import { NextRequest, NextResponse } from 'next/server';
import { issueSignedToken } from '@vercel/blob';
import { handleUploadPresigned, type HandleUploadPresignedBody } from '@vercel/blob/client';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { isSameOrigin } from '@/lib/same-origin';
import { takeJoinDailyCap } from '@/lib/join-caps';
import { isPortfolioPath, JOIN_MAX_PORTFOLIO_BYTES } from '@/lib/join-form';

const HOUR = 60 * 60 * 1000;

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: 'Not allowed' }, { status: 403 });
  }

  let body: HandleUploadPresignedBody;
  try {
    body = (await req.json()) as HandleUploadPresignedBody;
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
  // We never ask Blob to call us back, so this is the only valid request.
  if (body?.type !== 'blob.generate-presigned-url' || !isPortfolioPath(String(body.payload?.pathname))) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const ip = getClientIp(req);
  if (
    !(await checkRateLimit(`join-portfolio-upload:${ip}`, { maxAttempts: 10, windowMs: HOUR })) ||
    !(await takeJoinDailyCap('pdfs'))
  ) {
    return NextResponse.json({ error: 'Too many uploads. Please try again later.' }, { status: 429 });
  }

  try {
    const result = await handleUploadPresigned({
      body,
      request: req,
      // Only for checking Blob's call-backs, which are refused above.
      webhookPublicKey: 'not used',
      getSignedToken: async (pathname) => {
        const limits = {
          allowedContentTypes: ['application/pdf'],
          maximumSizeInBytes: JOIN_MAX_PORTFOLIO_BYTES,
          validUntil: Date.now() + HOUR / 4,
        };
        return {
          token: await issueSignedToken({ pathname, operations: ['put'], ...limits }),
          urlOptions: { ...limits, addRandomSuffix: false, allowOverwrite: false },
        };
      },
    });
    return NextResponse.json(result);
  } catch (err) {
    console.error('Failed to allow a portfolio upload:', err);
    return NextResponse.json({ error: 'Upload failed. Please try again.' }, { status: 500 });
  }
}

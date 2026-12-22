// src/app/api/contractors/reset-password/route.ts
//
// Mirrors src/app/api/developers/reset-password/route.ts exactly, against
// the Contractor table instead — including the shared password policy
// and marking the email verified on a successful reset. This route also
// completes the contractor CLAIM flow (see contractors/signup), where the
// "reset" link is really a set-your-first-password link; verifying the
// email there is just as justified, since it was delivered to the address
// admin had on file.

import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { hashToken } from '@/lib/auth-tokens';
import { newPasswordSchema, passwordMatchesEmail, EMAIL_PASSWORD_MESSAGE } from '@/lib/password-policy';

const schema = z.object({
  token: z.string().min(1),
  password: newPasswordSchema,
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 }
    );
  }

  const { token, password } = parsed.data;

  const contractor = await prisma.contractor.findUnique({
    where: { passwordResetToken: hashToken(token) },
  });

  if (
    !contractor ||
    !contractor.passwordResetTokenExpiresAt ||
    contractor.passwordResetTokenExpiresAt < new Date()
  ) {
    return NextResponse.json(
      { error: 'This reset link is invalid or has expired.' },
      { status: 400 }
    );
  }

  // The email isn't in the request body here, so the "not your own
  // email" half of the policy is checked against the row instead. Done
  // after the token check so an invalid token never gets a hint about
  // whose account it was.
  if (passwordMatchesEmail(password, contractor.email)) {
    return NextResponse.json({ error: EMAIL_PASSWORD_MESSAGE }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.contractor.update({
    where: { id: contractor.id },
    data: {
      passwordHash,
      // Signs this account out on every other device (see the jwt
      // callback in src/lib/auth.ts). The person resetting isn't signed in
      // here; they log in fresh with the new password afterwards.
      sessionVersion: { increment: 1 },
      passwordResetToken: null,
      passwordResetTokenExpiresAt: null,
      // Using a reset link proves inbox ownership just as well as the
      // verify-email link does — the token was only ever sent to this
      // address. So mark the email verified and retire any outstanding
      // verify token (it's now redundant, and leaving it live just leaves
      // one more valid secret sitting in an old email). This also gets
      // someone who lost the original verification email unstuck from the
      // actions that require a verified email, without a separate resend.
      emailVerified: true,
      emailVerifyToken: null,
      emailVerifyTokenExpiresAt: null,
    },
  });

  return NextResponse.json({ ok: true });
}

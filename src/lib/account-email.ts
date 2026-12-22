// src/lib/account-email.ts
//
// One email, one kind of account (22 Dec 2026).
//
// Developers and contractors live in separate tables, each with its own
// unique email, so nothing in the database stops the same address from
// being both. Login (src/lib/auth.ts) looks for a developer first, so a
// developer row with a contractor's email used to lock that contractor out:
// anyone could do it by signing up as a developer with a contractor's
// business email, and it also happened by accident to contractors who had
// made a developer account to look around first.
//
// Developer signup, contractor signup and admin "Add contractor" call these
// before creating a row. Emails are stored lowercased everywhere, so callers
// pass the normalized address.

import { prisma } from '@/lib/prisma';

export async function isDeveloperEmail(normalizedEmail: string): Promise<boolean> {
  const row = await prisma.developer.findUnique({ where: { email: normalizedEmail }, select: { id: true } });
  return !!row;
}

export async function isContractorEmail(normalizedEmail: string): Promise<boolean> {
  const row = await prisma.contractor.findUnique({ where: { email: normalizedEmail }, select: { id: true } });
  return !!row;
}

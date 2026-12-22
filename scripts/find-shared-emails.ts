// scripts/find-shared-emails.ts
//
// Read only. Lists emails that have BOTH a developer account and a
// contractor listing (22 Dec 2026). Signup now refuses this (see
// src/lib/account-email.ts) and login now tries the contractor when the
// developer password doesn't match, but rows made before that can still
// exist. For each one, ask the person which account they want, then remove
// the other by hand.
//
//   npx tsx scripts/find-shared-emails.ts

import 'dotenv/config';
import { prisma } from '../src/lib/prisma';

async function main() {
  const rows = await prisma.$queryRaw<{ email: string; developer: string; contractor: string; hasLogin: boolean }[]>`
    SELECT d.email, d.name AS developer, c.name AS contractor, (c."passwordHash" IS NOT NULL) AS "hasLogin"
    FROM "Developer" d
    JOIN "Contractor" c ON lower(c.email) = lower(d.email)
    ORDER BY d.email
  `;
  if (rows.length === 0) {
    console.log('No email is used by both a developer and a contractor. Nothing to do.');
    return;
  }
  console.log(`${rows.length} email(s) used by both a developer and a contractor:\n`);
  for (const r of rows) {
    console.log(`${r.email}\n  developer:  ${r.developer}\n  contractor: ${r.contractor} (${r.hasLogin ? 'has a login' : 'no login yet'})\n`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

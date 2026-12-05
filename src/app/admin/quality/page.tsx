// src/app/admin/quality/page.tsx
//
// Profile quality (5 Dec 2026): every live (Verified) contractor profile
// with something missing or messy, most issues first: no or short bio, a
// bio that sounds like a supplier, no projects, projects with few photos,
// no logo, a name typed in capitals or lower case. Read-only: fix each in
// the Contractors tab (or ask the contractor). Checks: src/lib/profile-quality.ts.

import Link from 'next/link';
import { redirect } from 'next/navigation';
import AdminTabs from '@/components/AdminTabs';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';
import { isDemoLicense } from '@/lib/license';
import { displayName } from '@/lib/display-name';
import { profileIssues } from '@/lib/profile-quality';

export default async function ProfileQualityPage() {
  if (!(await isAdminAuthenticated())) redirect('/admin');

  const rows = await prisma.contractor.findMany({
    where: { verificationStatus: 'VERIFIED' },
    select: {
      slug: true,
      name: true,
      bio: true,
      logoUrl: true,
      licenseNumber: true,
      projects: { where: { approvalStatus: 'APPROVED' }, select: { imageUrls: true } },
    },
    orderBy: { name: 'asc' },
  });
  const listed = rows
    .filter((r) => !isDemoLicense(r.licenseNumber))
    .map((r) => ({ ...r, issues: profileIssues(r) }))
    .filter((r) => r.issues.length > 0)
    .sort((a, b) => b.issues.length - a.issues.length);
  const clean = rows.filter((r) => !isDemoLicense(r.licenseNumber)).length - listed.length;

  return (
    <main className="min-h-screen bg-paper py-10 px-6">
      <div className="max-w-4xl mx-auto">
        <AdminTabs active="quality" />
        <h1 className="font-display font-bold text-2xl tracking-tight mb-1">Profile quality</h1>
        <p className="text-sm text-stone mb-6">
          {listed.length} live {listed.length === 1 ? 'profile needs' : 'profiles need'} attention, {clean} look complete.
          Fuller bios and more project photos help developers choose, and help the profile show up on Google. Fix them in the
          Contractors tab, or ask the contractor to update their profile.
        </p>
        <ul className="flex flex-col gap-3">
          {listed.map((r) => (
            <li key={r.slug} className="border border-line rounded-md bg-white p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                <span className="font-medium">{displayName(r.name)}</span>
                <Link href={`/contractors/${r.slug}`} target="_blank" className="text-xs text-stone underline underline-offset-2 hover:text-ink">
                  View profile
                </Link>
              </div>
              <ul className="text-sm text-stone list-disc pl-5 space-y-0.5">
                {r.issues.map((i) => (
                  <li key={i.key}>{i.label}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

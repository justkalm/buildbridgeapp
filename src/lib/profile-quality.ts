// src/lib/profile-quality.ts
//
// What's missing or messy on a public contractor profile (5 Dec 2026), for
// the admin "Profile quality" list (src/app/admin/quality/page.tsx). Fixing
// these is the biggest content improvement for both developers and Google:
// a real bio, completed projects with photos, a logo, a tidy name.

import { displayName } from '@/lib/display-name';

export const SHORT_BIO_WORDS = 40;
export const WELL_PHOTOGRAPHED = 3;

export type QualityInput = {
  name: string;
  bio: string | null;
  logoUrl: string | null;
  projects: { imageUrls: string[] }[];
};

export type Issue = { key: string; label: string };

export function wordCount(text: string | null): number {
  return text ? text.trim().split(/\s+/).filter(Boolean).length : 0;
}

export function profileIssues(c: QualityInput): Issue[] {
  const issues: Issue[] = [];
  const words = wordCount(c.bio);
  if (words === 0) issues.push({ key: 'no-bio', label: 'No bio' });
  else if (words < SHORT_BIO_WORDS) issues.push({ key: 'short-bio', label: `Short bio (${words} words; aim for ${SHORT_BIO_WORDS}+)` });
  if (c.bio && /\b(supplier|supply|supplies|dealer|distributor|trader|trading)\b/i.test(c.bio)) {
    issues.push({ key: 'supplier', label: 'Bio mentions supplying: check they are a contractor and the trades are right' });
  }
  if (c.projects.length === 0) issues.push({ key: 'no-projects', label: 'No completed projects' });
  else {
    const thin = c.projects.filter((p) => p.imageUrls.length < WELL_PHOTOGRAPHED).length;
    if (thin > 0) issues.push({ key: 'few-photos', label: `${thin} of ${c.projects.length} projects have under ${WELL_PHOTOGRAPHED} photos` });
  }
  if (!c.logoUrl) issues.push({ key: 'no-logo', label: 'No logo' });
  const shown = displayName(c.name);
  if (shown !== c.name.replace(/\s+/g, ' ').trim()) {
    issues.push({ key: 'name', label: `Name typed as "${c.name.trim()}" (the site shows "${shown}"; correct it in admin)` });
  }
  return issues;
}

// src/lib/profile-summary.ts
//
// A short, factual "At a glance" paragraph for every contractor profile
// (5 Dec 2026), written from the profile's own data: trades, specialities,
// place, years, team size and completed projects. Many contractors have
// only a one-line bio, which leaves the page thin for developers and for
// Google; this gives every profile a few useful sentences without inventing
// anything. Nothing here is a claim beyond the data and what Verified means
// (GSTIN checked, spoken to directly).

import { formatLocation } from '@/lib/location';
import { specialityLabel, tradeOf, tradesOf } from '@/lib/trade-types';

export type SummaryInput = {
  name: string;
  city: string;
  area: string;
  tradeTypes: string[];
  yearsInBusiness: number | null;
  teamSizeMin: number | null;
  teamSizeMax: number | null;
  verified: boolean;
  projectCount: number;
  workedWith: string[];
};

/** "a", "a and b", "a, b and c" */
export function joinList(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

export function profileSummary(c: SummaryInput): string[] {
  const out: string[] = [];
  const trades = tradesOf(c.tradeTypes);
  const place = c.area.trim() || c.city.trim() ? formatLocation(c.area, c.city) : 'Mumbai';
  const years = c.yearsInBusiness ? `, with ${c.yearsInBusiness}+ years in business` : '';
  const what =
    trades.length === 0
      ? 'contractor'
      : trades.length === 1
        ? `${trades[0]} contractor`
        : `contractor working in ${joinList(trades.slice(0, 3))}${trades.length > 3 ? ' and more' : ''}`;
  out.push(`${c.name} is ${c.verified ? 'a verified' : 'a'} ${what} based in ${place}${years}.`);

  // Specialities, own typed-in ones included, in the order of their trades.
  const specs = c.tradeTypes.filter((v) => tradeOf(v)).map(specialityLabel);
  if (specs.length > 0) {
    out.push(`Their work includes ${joinList(specs.slice(0, 6))}${specs.length > 6 ? ', among others' : ''}.`);
  }

  if (c.projectCount > 0) {
    const projects = `${c.projectCount} completed ${c.projectCount === 1 ? 'project' : 'projects'}`;
    const clients = c.workedWith.length > 0 ? `, including work for ${joinList(c.workedWith.slice(0, 3))}` : '';
    out.push(`Their profile shows ${projects}${clients}.`);
  }

  const { teamSizeMin: min, teamSizeMax: max } = c;
  if (min && max && min !== max) out.push(`Their team is ${min} to ${max} people.`);
  else if (min || max) out.push(`Their team is about ${min ?? max} people.`);

  if (c.verified) {
    out.push(
      'Like every Verified contractor on (kalm), their GSTIN has been checked on the GST portal and our team has spoken with them directly.'
    );
  }
  return out;
}

// src/lib/contractor-buyer.ts
//
// CONTRACTOR-TO-CONTRACTOR QUOTE REQUESTS (17 Dec 2026, Moiz's call).
// Main contractors hire subcontractors for other trades, so a signed-in,
// VERIFIED contractor can request a quote from (or message) another
// contractor, the same way a developer does.
//
// No database change. A QuoteRequest must belong to a Developer row
// (developerId is required), so the first time a contractor sends one, a
// hidden "buyer" Developer row is made for them and every request they send
// hangs off it. The rest of the developer side (status changes, threads,
// read tracking, reminders) then works unchanged. What makes this safe:
//
//   - The buyer row's email is made up and can never be a real inbox
//     (c-<contractorId>@contractor-buyer.kalm.invalid; ".invalid" is a
//     reserved name that no mail server answers). Signup and forgot-password
//     refuse that domain (isReservedBuyerEmail), so nobody can claim one.
//   - Its passwordHash is BUYER_PASSWORD_MARKER, which is not a bcrypt hash,
//     so bcrypt.compare is always false and nobody can ever sign in as it.
//     A row only counts as a buyer row when the email AND the marker match,
//     so even a row someone managed to sign up with that email is ignored.
//   - The contractor uses it only through their own contractor login: the
//     access checks (src/lib/quote-request-access.ts) map a contractor
//     session to their buyer row for threads they started.
//   - Every email and phone notification meant for the buyer row goes to
//     the contractor's real email and their contractor devices instead
//     (requesterContactFor); nothing is ever sent to the made-up address.
//   - It is left out of Admin > Developers and "What's new".
//
// The buyer row's name is "<business name> (contractor)", so anywhere it is
// shown as-is (admin lists, emails) it is plain who sent it.

import { prisma } from '@/lib/prisma';

export const BUYER_EMAIL_DOMAIN = 'contractor-buyer.kalm.invalid';
export const BUYER_PASSWORD_MARKER = '!contractor-buyer:cannot-sign-in';
const BUYER_EMAIL = new RegExp(`^c-([A-Za-z0-9_-]+)@${BUYER_EMAIL_DOMAIN.replace(/\./g, '\\.')}$`);

export function buyerEmailFor(contractorId: string): string {
  return `c-${contractorId}@${BUYER_EMAIL_DOMAIN}`;
}

/** The contractor id a buyer email belongs to, or null for any other email. */
export function contractorIdFromBuyerEmail(email: string): string | null {
  return BUYER_EMAIL.exec(email.trim())?.[1] ?? null;
}

/** True for any address on the reserved domain: signup and resets refuse these. */
export function isReservedBuyerEmail(email: string): boolean {
  const e = email.trim().toLowerCase();
  return e.endsWith(`@${BUYER_EMAIL_DOMAIN}`) || e.endsWith(`.${BUYER_EMAIL_DOMAIN}`);
}

export function buyerDisplayName(contractorName: string): string {
  return `${contractorName} (contractor)`;
}

/** Where-filter that leaves buyer rows out of developer lists. */
export const NOT_A_BUYER_ROW = { NOT: { passwordHash: BUYER_PASSWORD_MARKER } } as const;

/** Is this Developer row a real buyer row (email and marker both match)? */
export function isBuyerRow(row: { email: string; passwordHash: string }): boolean {
  return row.passwordHash === BUYER_PASSWORD_MARKER && contractorIdFromBuyerEmail(row.email) !== null;
}

/** The contractor's buyer row id, or null if they have never sent anything. */
export async function findBuyerDeveloperId(contractorId: string): Promise<string | null> {
  const row = await prisma.developer.findUnique({
    where: { email: buyerEmailFor(contractorId) },
    select: { id: true, email: true, passwordHash: true },
  });
  return row && isBuyerRow(row) ? row.id : null;
}

export class BuyerAccountUnavailable extends Error {}

/**
 * The contractor's buyer row, made on first use. Keeps its name and phone in
 * step with the listing. Throws BuyerAccountUnavailable if the address is
 * somehow held by a row that is not a buyer row (fails closed: nothing is
 * sent under someone else's account).
 */
export async function getOrCreateBuyerDeveloper(contractor: {
  id: string;
  name: string;
  phone: string;
}): Promise<{ id: string }> {
  const email = buyerEmailFor(contractor.id);
  const name = buyerDisplayName(contractor.name);
  const existing = await prisma.developer.findUnique({
    where: { email },
    select: { id: true, email: true, passwordHash: true, name: true, phone: true },
  });
  if (existing) {
    if (!isBuyerRow(existing)) throw new BuyerAccountUnavailable();
    if (existing.name !== name || existing.phone !== contractor.phone) {
      await prisma.developer.update({ where: { id: existing.id }, data: { name, phone: contractor.phone } });
    }
    return { id: existing.id };
  }
  try {
    return await prisma.developer.create({
      data: {
        email,
        name,
        phone: contractor.phone,
        passwordHash: BUYER_PASSWORD_MARKER,
        // Never emailed (see requesterContactFor), and the contractor's own
        // email is checked separately when the verification rule is on.
        emailVerified: true,
      },
      select: { id: true },
    });
  } catch {
    // Two first requests at the same instant: the other one made the row.
    const again = await findBuyerDeveloperId(contractor.id);
    if (!again) throw new BuyerAccountUnavailable();
    return { id: again };
  }
}

export type SenderContractor = { id: string; name: string; slug: string; email: string; logoUrl: string | null };

/**
 * For a set of Developer ids, the ones that are buyer rows, mapped to the
 * contractor behind each. One or two small queries, for list views.
 */
export async function buyerContractorsFor(developerIds: string[]): Promise<Map<string, SenderContractor>> {
  const ids = [...new Set(developerIds)];
  const result = new Map<string, SenderContractor>();
  if (ids.length === 0) return result;
  const rows = await prisma.developer.findMany({
    where: { id: { in: ids }, passwordHash: BUYER_PASSWORD_MARKER },
    select: { id: true, email: true, passwordHash: true },
  });
  const byContractor = new Map<string, string>();
  for (const r of rows) {
    const contractorId = isBuyerRow(r) ? contractorIdFromBuyerEmail(r.email) : null;
    if (contractorId) byContractor.set(contractorId, r.id);
  }
  if (byContractor.size === 0) return result;
  const contractors = await prisma.contractor.findMany({
    where: { id: { in: [...byContractor.keys()] } },
    select: { id: true, name: true, slug: true, email: true, logoUrl: true },
  });
  for (const c of contractors) {
    const developerId = byContractor.get(c.id);
    if (developerId) result.set(developerId, c);
  }
  return result;
}

export type RequesterContact = {
  name: string;
  email: string;
  pushRole: 'DEVELOPER' | 'CONTRACTOR';
  pushId: string;
  dashboardPath: string;
  fromContractor: SenderContractor | null;
};

/**
 * Who to notify on the requester side of a quote request: the developer
 * themselves, or, for a buyer row, the contractor behind it (real email,
 * contractor devices, contractor dashboard).
 */
export async function requesterContactFor(developer: { id: string; name: string; email: string }): Promise<RequesterContact> {
  const sender = (await buyerContractorsFor([developer.id])).get(developer.id) ?? null;
  if (sender) {
    return {
      name: sender.name,
      email: sender.email,
      pushRole: 'CONTRACTOR',
      pushId: sender.id,
      dashboardPath: '/contractor/dashboard',
      fromContractor: sender,
    };
  }
  return {
    name: developer.name,
    email: developer.email,
    pushRole: 'DEVELOPER',
    pushId: developer.id,
    dashboardPath: '/dashboard',
    fromContractor: null,
  };
}

/**
 * Can this contractor send a quote request or message to that one? Pure, so
 * it can be tested. Moiz's rules (17 Dec 2026): any trade, including their
 * own; never themselves; only once their own listing is verified; only to a
 * listed (verified) contractor.
 */
export type ContractorSendCheck =
  | { ok: true }
  | { ok: false; status: 403 | 404; error: string; code: 'SELF' | 'SENDER_NOT_VERIFIED' | 'NOT_FOUND' };

export function checkContractorCanSend(
  sender: { id: string; verificationStatus: string } | null,
  target: { id: string; verificationStatus: string } | null
): ContractorSendCheck {
  if (!target || target.verificationStatus !== 'VERIFIED') {
    return { ok: false, status: 404, error: 'Contractor not found', code: 'NOT_FOUND' };
  }
  if (sender && sender.id === target.id) {
    return { ok: false, status: 403, error: "You can't send a request to your own business.", code: 'SELF' };
  }
  if (!sender || sender.verificationStatus !== 'VERIFIED') {
    return {
      ok: false,
      status: 403,
      error: 'Your listing needs to be verified before you can contact other contractors. We will let you know once it is.',
      code: 'SENDER_NOT_VERIFIED',
    };
  }
  return { ok: true };
}

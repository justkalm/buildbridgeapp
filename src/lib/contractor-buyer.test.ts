import { beforeEach, describe, expect, it, vi } from 'vitest';
import bcrypt from 'bcryptjs';

// Contractor-to-contractor quote requests (src/lib/contractor-buyer.ts): the
// rules for who may send, and the hidden buyer account that can never be
// signed in to, claimed or emailed.

const mocks = vi.hoisted(() => ({
  developerFindUnique: vi.fn(),
  developerFindMany: vi.fn(),
  developerCreate: vi.fn(),
  developerUpdate: vi.fn(),
  contractorFindMany: vi.fn(),
}));

vi.mock('@/lib/prisma', () => ({
  prisma: {
    developer: {
      findUnique: mocks.developerFindUnique,
      findMany: mocks.developerFindMany,
      create: mocks.developerCreate,
      update: mocks.developerUpdate,
    },
    contractor: { findMany: mocks.contractorFindMany },
  },
}));

import {
  BUYER_PASSWORD_MARKER,
  BuyerAccountUnavailable,
  buyerEmailFor,
  checkContractorCanSend,
  contractorIdFromBuyerEmail,
  getOrCreateBuyerDeveloper,
  isBuyerRow,
  isReservedBuyerEmail,
  requesterContactFor,
} from '@/lib/contractor-buyer';

const verified = (id: string) => ({ id, verificationStatus: 'VERIFIED' });

beforeEach(() => {
  vi.clearAllMocks();
});

describe('checkContractorCanSend', () => {
  it('lets a verified contractor contact another verified contractor', () => {
    expect(checkContractorCanSend(verified('a'), verified('b'))).toEqual({ ok: true });
  });

  it('never lets a contractor send a request to themselves', () => {
    const result = checkContractorCanSend(verified('a'), verified('a'));
    expect(result).toMatchObject({ ok: false, status: 403, code: 'SELF' });
  });

  it('refuses a sender whose own listing is not verified yet', () => {
    for (const status of ['PENDING', 'REJECTED']) {
      const result = checkContractorCanSend({ id: 'a', verificationStatus: status }, verified('b'));
      expect(result).toMatchObject({ ok: false, status: 403, code: 'SENDER_NOT_VERIFIED' });
    }
    expect(checkContractorCanSend(null, verified('b'))).toMatchObject({ ok: false, code: 'SENDER_NOT_VERIFIED' });
  });

  it('answers "not found" for a missing or unlisted contractor', () => {
    expect(checkContractorCanSend(verified('a'), null)).toMatchObject({ ok: false, status: 404, code: 'NOT_FOUND' });
    expect(checkContractorCanSend(verified('a'), { id: 'b', verificationStatus: 'PENDING' })).toMatchObject({
      ok: false,
      status: 404,
    });
  });
});

describe('the buyer account address', () => {
  it('round-trips the contractor id and is on the reserved domain', () => {
    const email = buyerEmailFor('cmabc123');
    expect(email.endsWith('.invalid')).toBe(true);
    expect(contractorIdFromBuyerEmail(email)).toBe('cmabc123');
    expect(isReservedBuyerEmail(email)).toBe(true);
  });

  it('refuses the reserved domain whatever the case or spacing', () => {
    expect(isReservedBuyerEmail('  C-X@CONTRACTOR-BUYER.KALM.INVALID ')).toBe(true);
    expect(isReservedBuyerEmail('anything@sub.contractor-buyer.kalm.invalid')).toBe(true);
    expect(isReservedBuyerEmail('someone@gmail.com')).toBe(false);
    expect(isReservedBuyerEmail('someone@contractor-buyer.kalm.invalid.example.com')).toBe(false);
  });

  it('does not treat ordinary addresses as buyer addresses', () => {
    expect(contractorIdFromBuyerEmail('c-abc@gmail.com')).toBeNull();
    expect(contractorIdFromBuyerEmail('moiz@justkalm.in')).toBeNull();
  });

  it('can never be signed in to: the password marker is not a bcrypt hash', async () => {
    expect(await bcrypt.compare(BUYER_PASSWORD_MARKER, BUYER_PASSWORD_MARKER)).toBe(false);
    expect(await bcrypt.compare('', BUYER_PASSWORD_MARKER)).toBe(false);
  });

  it('counts as a buyer row only with BOTH the reserved address and the marker', () => {
    const email = buyerEmailFor('c1');
    expect(isBuyerRow({ email, passwordHash: BUYER_PASSWORD_MARKER })).toBe(true);
    // Someone who somehow signed up with that address has a real hash.
    expect(isBuyerRow({ email, passwordHash: '$2a$12$abcdefghijklmnopqrstuuvwxyz0123456789ABCDEFGHIJKLMNOPQ' })).toBe(false);
    expect(isBuyerRow({ email: 'x@gmail.com', passwordHash: BUYER_PASSWORD_MARKER })).toBe(false);
  });
});

describe('getOrCreateBuyerDeveloper', () => {
  const sender = { id: 'c1', name: 'Raut Civil Works', phone: '9820000000' };

  it('makes the account on first use, unable to sign in and named as a contractor', async () => {
    mocks.developerFindUnique.mockResolvedValue(null);
    mocks.developerCreate.mockResolvedValue({ id: 'dev-buyer' });
    expect(await getOrCreateBuyerDeveloper(sender)).toEqual({ id: 'dev-buyer' });
    expect(mocks.developerCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          email: buyerEmailFor('c1'),
          passwordHash: BUYER_PASSWORD_MARKER,
          name: 'Raut Civil Works (contractor)',
          phone: '9820000000',
        }),
      })
    );
  });

  it('reuses the existing account', async () => {
    mocks.developerFindUnique.mockResolvedValue({
      id: 'dev-buyer',
      email: buyerEmailFor('c1'),
      passwordHash: BUYER_PASSWORD_MARKER,
      name: 'Raut Civil Works (contractor)',
      phone: '9820000000',
    });
    expect(await getOrCreateBuyerDeveloper(sender)).toEqual({ id: 'dev-buyer' });
    expect(mocks.developerCreate).not.toHaveBeenCalled();
    expect(mocks.developerUpdate).not.toHaveBeenCalled();
  });

  it('fails closed if the address is held by an account that is not a buyer account', async () => {
    mocks.developerFindUnique.mockResolvedValue({
      id: 'someone-else',
      email: buyerEmailFor('c1'),
      passwordHash: '$2a$12$realhashrealhashrealhashrealhashrealhashrealhashrealha',
      name: 'Squatter',
      phone: null,
    });
    await expect(getOrCreateBuyerDeveloper(sender)).rejects.toBeInstanceOf(BuyerAccountUnavailable);
    expect(mocks.developerCreate).not.toHaveBeenCalled();
  });
});

describe('requesterContactFor', () => {
  it('sends a real developer their own notifications, unchanged', async () => {
    mocks.developerFindMany.mockResolvedValue([]);
    const contact = await requesterContactFor({ id: 'd1', name: 'Asha Developers', email: 'asha@example.com' });
    expect(contact).toMatchObject({
      email: 'asha@example.com',
      pushRole: 'DEVELOPER',
      pushId: 'd1',
      dashboardPath: '/dashboard',
      fromContractor: null,
    });
  });

  it("sends a buyer account's notifications to the contractor's real email and devices, never the made-up address", async () => {
    mocks.developerFindMany.mockResolvedValue([
      { id: 'dev-buyer', email: buyerEmailFor('c1'), passwordHash: BUYER_PASSWORD_MARKER },
    ]);
    mocks.contractorFindMany.mockResolvedValue([
      { id: 'c1', name: 'Raut Civil Works', slug: 'raut-civil-works', email: 'raut@example.com', logoUrl: null },
    ]);
    const contact = await requesterContactFor({
      id: 'dev-buyer',
      name: 'Raut Civil Works (contractor)',
      email: buyerEmailFor('c1'),
    });
    expect(contact).toMatchObject({
      name: 'Raut Civil Works',
      email: 'raut@example.com',
      pushRole: 'CONTRACTOR',
      pushId: 'c1',
      dashboardPath: '/contractor/dashboard',
    });
    expect(contact.email).not.toContain('.invalid');
  });
});

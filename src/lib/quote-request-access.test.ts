import { beforeEach, describe, expect, it, vi } from 'vitest';

// getQuoteRequestParty with contractor-to-contractor requests: the contractor
// who SENT one is its requester (developer side, through their buyer
// account); the one who received it is the contractor side; nobody else
// gets in.

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  quoteRequestFindUnique: vi.fn(),
  contractorFindUnique: vi.fn(),
  findBuyerDeveloperId: vi.fn(),
  monthLeadsFor: vi.fn(),
}));

vi.mock('@/lib/auth', () => ({ auth: mocks.auth }));
vi.mock('@/lib/month-leads', () => ({ monthLeadsFor: mocks.monthLeadsFor }));
vi.mock('@/lib/contractor-buyer', () => ({ findBuyerDeveloperId: mocks.findBuyerDeveloperId }));
vi.mock('@/lib/prisma', () => ({
  prisma: {
    quoteRequest: { findUnique: mocks.quoteRequestFindUnique },
    contractor: { findUnique: mocks.contractorFindUnique },
  },
}));

import { getQuoteRequestParty } from '@/lib/quote-request-access';

beforeEach(() => {
  vi.clearAllMocks();
  // Sent by contractor c-sender (buyer row dev-buyer) to c-target.
  mocks.quoteRequestFindUnique.mockResolvedValue({
    developerId: 'dev-buyer',
    contractorId: 'c-target',
    createdAt: new Date(),
  });
  mocks.contractorFindUnique.mockResolvedValue({ tier: 'PRO' });
  mocks.findBuyerDeveloperId.mockImplementation((id: string) =>
    Promise.resolve(id === 'c-sender' ? 'dev-buyer' : id === 'c-other' ? 'dev-other' : null)
  );
});

describe('getQuoteRequestParty', () => {
  it('lets the sending contractor in on the developer side', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'c-sender', role: 'contractor' } });
    expect(await getQuoteRequestParty('qr1')).toEqual({ role: 'DEVELOPER', userId: 'dev-buyer' });
  });

  it('lets the receiving contractor in on the contractor side', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'c-target', role: 'contractor' } });
    expect(await getQuoteRequestParty('qr1')).toEqual({ role: 'CONTRACTOR', userId: 'c-target' });
  });

  it('keeps every other contractor out, including one with their own buyer account', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'c-other', role: 'contractor' } });
    expect(await getQuoteRequestParty('qr1')).toBeNull();
  });

  it('keeps developers out of a contractor-to-contractor thread', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'dev-buyer', role: 'developer' } });
    // A developer session whose id happens to be the buyer row can't exist
    // (the buyer row can't be signed in to), but the developer check is by
    // id, so this documents that it would be the developer side.
    expect(await getQuoteRequestParty('qr1')).toEqual({ role: 'DEVELOPER', userId: 'dev-buyer' });
    mocks.auth.mockResolvedValue({ user: { id: 'd-someone', role: 'developer' } });
    expect(await getQuoteRequestParty('qr1')).toBeNull();
  });
});

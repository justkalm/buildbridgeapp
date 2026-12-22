import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

// POST /api/quote-requests from a CONTRACTOR (17 Dec 2026): a verified
// contractor can ask another contractor for a quote, never themselves, and
// it goes out under their hidden buyer account with their real email. The
// developer flow is checked too, to show it is unchanged.

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  checkRateLimit: vi.fn(),
  requireVerifiedDeveloper: vi.fn(),
  requireVerifiedContractor: vi.fn(),
  contractorFindUnique: vi.fn(),
  contractorFindFirst: vi.fn(),
  developerFindUnique: vi.fn(),
  createQuoteRequest: vi.fn(),
  createSavedProject: vi.fn(),
  getOrCreateBuyerDeveloper: vi.fn(),
}));

vi.mock('@/lib/auth', () => ({ auth: mocks.auth }));
vi.mock('@/lib/rate-limit', () => ({ checkRateLimit: mocks.checkRateLimit }));
vi.mock('@/lib/require-verified-email', () => ({
  requireVerifiedDeveloperEmail: mocks.requireVerifiedDeveloper,
  requireVerifiedContractorEmail: mocks.requireVerifiedContractor,
}));
vi.mock('@/lib/create-quote-request', () => ({ createQuoteRequest: mocks.createQuoteRequest }));
vi.mock('@/lib/saved-projects', () => ({ createSavedProject: mocks.createSavedProject }));
vi.mock('@/lib/prisma', () => ({
  prisma: {
    contractor: { findUnique: mocks.contractorFindUnique, findFirst: mocks.contractorFindFirst },
    developer: { findUnique: mocks.developerFindUnique },
  },
}));
vi.mock('@/lib/contractor-buyer', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/contractor-buyer')>()),
  getOrCreateBuyerDeveloper: mocks.getOrCreateBuyerDeveloper,
}));

import { POST } from './route';

const SENDER = {
  id: 'c-sender',
  name: 'Raut Civil Works',
  email: 'raut@example.com',
  phone: '9820000000',
  verificationStatus: 'VERIFIED',
};
const TARGET = {
  id: 'c-target',
  name: 'Shah Electricals',
  email: 'shah@example.com',
  passwordHash: 'hash',
  verificationStatus: 'VERIFIED',
};

function body(contractorId: string) {
  return {
    contractorId,
    projectType: 'Electrical',
    location: 'Andheri West',
    details: 'Wiring for a G+7 residential building',
    contactPhone: '9820000000',
    saveAsProject: { name: 'Andheri tower' },
  };
}

function request(json: unknown) {
  return new NextRequest('http://localhost/api/quote-requests', {
    method: 'POST',
    body: JSON.stringify(json),
    headers: { 'Content-Type': 'application/json' },
  });
}

function signInAs(role: 'developer' | 'contractor', id: string) {
  mocks.auth.mockResolvedValue({ user: { id, role } });
}

function contractors(rows: Record<string, { verificationStatus?: string; [field: string]: unknown }>) {
  mocks.contractorFindUnique.mockImplementation(({ where }: { where: { id: string } }) =>
    Promise.resolve(rows[where.id] ?? null)
  );
  // findFirst honours a verificationStatus filter, like the database would.
  mocks.contractorFindFirst.mockImplementation(
    ({ where }: { where: { id: string; verificationStatus?: string } }) => {
      const row = rows[where.id];
      const matches = row && (!where.verificationStatus || row.verificationStatus === where.verificationStatus);
      return Promise.resolve(matches ? row : null);
    }
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.checkRateLimit.mockResolvedValue(true);
  mocks.requireVerifiedDeveloper.mockResolvedValue(null);
  mocks.requireVerifiedContractor.mockResolvedValue(null);
  mocks.createQuoteRequest.mockResolvedValue({ id: 'qr1', emailSent: true });
  mocks.getOrCreateBuyerDeveloper.mockResolvedValue({ id: 'dev-buyer' });
});

describe('a contractor sending a quote request', () => {
  it('sends it to another contractor under their buyer account, with their real email', async () => {
    signInAs('contractor', SENDER.id);
    contractors({ [SENDER.id]: SENDER, [TARGET.id]: TARGET });

    const res = await POST(request(body(TARGET.id)));
    expect(res.status).toBe(200);
    expect(mocks.createQuoteRequest).toHaveBeenCalledTimes(1);
    const args = mocks.createQuoteRequest.mock.calls[0][0];
    expect(args.developer).toEqual({ id: 'dev-buyer', name: 'Raut Civil Works (contractor)', email: 'raut@example.com' });
    expect(args.contractor.id).toBe(TARGET.id);
    expect(args.fromContractor).toBe(true);
    // Saved projects are a developer feature: ignored for contractors.
    expect(mocks.createSavedProject).not.toHaveBeenCalled();
  });

  it('allows a request to someone in the same trade', async () => {
    signInAs('contractor', SENDER.id);
    contractors({
      [SENDER.id]: { ...SENDER, tradeTypes: ['Electrical'] },
      [TARGET.id]: { ...TARGET, tradeTypes: ['Electrical'] },
    });
    const res = await POST(request(body(TARGET.id)));
    expect(res.status).toBe(200);
  });

  it('refuses a request to themselves', async () => {
    signInAs('contractor', SENDER.id);
    contractors({ [SENDER.id]: SENDER });
    const res = await POST(request(body(SENDER.id)));
    expect(res.status).toBe(403);
    expect((await res.json()).code).toBe('SELF');
    expect(mocks.createQuoteRequest).not.toHaveBeenCalled();
    expect(mocks.getOrCreateBuyerDeveloper).not.toHaveBeenCalled();
  });

  it('refuses a contractor whose own listing is not verified', async () => {
    signInAs('contractor', SENDER.id);
    contractors({ [SENDER.id]: { ...SENDER, verificationStatus: 'PENDING' }, [TARGET.id]: TARGET });
    const res = await POST(request(body(TARGET.id)));
    expect(res.status).toBe(403);
    expect((await res.json()).code).toBe('SENDER_NOT_VERIFIED');
    expect(mocks.createQuoteRequest).not.toHaveBeenCalled();
  });

  it('answers 404 for a contractor that is not listed', async () => {
    signInAs('contractor', SENDER.id);
    contractors({ [SENDER.id]: SENDER, [TARGET.id]: { ...TARGET, verificationStatus: 'PENDING' } });
    const res = await POST(request(body(TARGET.id)));
    expect(res.status).toBe(404);
    expect(mocks.createQuoteRequest).not.toHaveBeenCalled();
  });

  it('is rate limited like a developer', async () => {
    signInAs('contractor', SENDER.id);
    contractors({ [SENDER.id]: SENDER, [TARGET.id]: TARGET });
    mocks.checkRateLimit.mockResolvedValue(false);
    const res = await POST(request(body(TARGET.id)));
    expect(res.status).toBe(429);
    expect(mocks.createQuoteRequest).not.toHaveBeenCalled();
  });
});

describe('a developer sending a quote request (unchanged)', () => {
  it('sends it under their own account and can save the project', async () => {
    signInAs('developer', 'd1');
    contractors({ [TARGET.id]: TARGET });
    mocks.developerFindUnique.mockResolvedValue({ id: 'd1', name: 'Asha Developers', email: 'asha@example.com' });
    mocks.createSavedProject.mockResolvedValue({ id: 'p1' });

    const res = await POST(request(body(TARGET.id)));
    expect(res.status).toBe(200);
    const args = mocks.createQuoteRequest.mock.calls[0][0];
    expect(args.developer).toEqual({ id: 'd1', name: 'Asha Developers', email: 'asha@example.com' });
    expect(args.fromContractor).toBeUndefined();
    expect(mocks.getOrCreateBuyerDeveloper).not.toHaveBeenCalled();
    expect((await res.json()).projectSaved).toBe(true);
  });

  it('refuses a contractor that is not verified (22 Dec 2026)', async () => {
    signInAs('developer', 'd1');
    contractors({ [TARGET.id]: { ...TARGET, verificationStatus: 'REJECTED' } });
    mocks.developerFindUnique.mockResolvedValue({ id: 'd1', name: 'Asha Developers', email: 'asha@example.com' });
    const res = await POST(request(body(TARGET.id)));
    expect(res.status).toBe(404);
    expect(mocks.createQuoteRequest).not.toHaveBeenCalled();
  });

  it('still refuses someone who is not signed in', async () => {
    mocks.auth.mockResolvedValue(null);
    const res = await POST(request(body(TARGET.id)));
    expect(res.status).toBe(401);
  });
});

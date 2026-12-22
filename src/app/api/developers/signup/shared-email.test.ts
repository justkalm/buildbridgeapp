import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { ALL_SPECIALITIES } from '@/lib/trade-types';

// One email, one kind of account (22 Dec 2026). Developer and contractor
// signup each refuse an email the other table already has, with the same
// generic error as any other refusal, and create nothing.
const mocks = vi.hoisted(() => ({
  developerFindUnique: vi.fn(),
  developerCreate: vi.fn(),
  contractorFindUnique: vi.fn(),
  contractorCreate: vi.fn(),
  isContractorEmail: vi.fn(),
  isDeveloperEmail: vi.fn(),
  sendVerificationEmail: vi.fn(),
}));

vi.mock('@/lib/rate-limit', () => ({ checkRateLimit: vi.fn().mockResolvedValue(true), getClientIp: () => '1.2.3.4' }));
vi.mock('@/lib/email', () => ({ sendVerificationEmail: mocks.sendVerificationEmail, sendClaimAccountEmail: vi.fn() }));
vi.mock('@/lib/account-email', () => ({
  isContractorEmail: mocks.isContractorEmail,
  isDeveloperEmail: mocks.isDeveloperEmail,
}));
vi.mock('@/lib/slugify', () => ({ uniqueContractorSlug: vi.fn().mockResolvedValue('shah-electricals') }));
vi.mock('@/lib/prisma', () => ({
  prisma: {
    developer: { findUnique: mocks.developerFindUnique, create: mocks.developerCreate },
    contractor: { findUnique: mocks.contractorFindUnique, create: mocks.contractorCreate },
  },
}));

import { POST as developerSignup } from './route';
import { POST as contractorSignup } from '../../contractors/signup/route';

const EMAIL = 'Shah@Example.com';
const PASSWORD = 'river-lantern-42';

function request(path: string, json: unknown) {
  return new NextRequest(`http://localhost${path}`, {
    method: 'POST',
    body: JSON.stringify(json),
    headers: { 'Content-Type': 'application/json' },
  });
}

const developerBody = { name: 'Asha', email: EMAIL, password: PASSWORD, phone: '9820000000' };
const contractorBody = {
  name: 'Shah Electricals',
  email: EMAIL,
  password: PASSWORD,
  phone: '9820000000',
  city: 'Mumbai',
  area: 'Andheri West',
  tradeTypes: [ALL_SPECIALITIES[0]],
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.developerFindUnique.mockResolvedValue(null);
  mocks.contractorFindUnique.mockResolvedValue(null);
  mocks.isContractorEmail.mockResolvedValue(false);
  mocks.isDeveloperEmail.mockResolvedValue(false);
  mocks.sendVerificationEmail.mockResolvedValue(true);
  mocks.developerCreate.mockImplementation(({ data }) => Promise.resolve({ id: 'd1', ...data }));
  mocks.contractorCreate.mockImplementation(({ data }) => Promise.resolve({ id: 'c1', ...data }));
});

describe('developer signup', () => {
  it("refuses a contractor's email", async () => {
    mocks.isContractorEmail.mockResolvedValue(true);
    const res = await developerSignup(request('/api/developers/signup', developerBody));
    expect(res.status).toBe(400);
    expect(mocks.isContractorEmail).toHaveBeenCalledWith('shah@example.com');
    expect(mocks.developerCreate).not.toHaveBeenCalled();
  });

  it('stores only a hash of the verify link token', async () => {
    const res = await developerSignup(request('/api/developers/signup', developerBody));
    expect(res.status).toBe(200);
    const stored = mocks.developerCreate.mock.calls[0][0].data.emailVerifyToken;
    const link: string = mocks.sendVerificationEmail.mock.calls[0][0].verifyUrl;
    const sent = new URL(link, 'http://x').searchParams.get('token');
    expect(stored).toMatch(/^[0-9a-f]{64}$/);
    expect(sent).toMatch(/^[0-9a-f]{64}$/);
    expect(stored).not.toBe(sent);
  });
});

describe('contractor signup', () => {
  it("refuses a developer's email for a new listing", async () => {
    mocks.isDeveloperEmail.mockResolvedValue(true);
    const res = await contractorSignup(request('/api/contractors/signup', contractorBody));
    expect(res.status).toBe(400);
    expect(mocks.contractorCreate).not.toHaveBeenCalled();
  });

  it('creates a new listing for an unused email', async () => {
    const res = await contractorSignup(request('/api/contractors/signup', contractorBody));
    expect(res.status).toBe(200);
    expect(mocks.contractorCreate).toHaveBeenCalledTimes(1);
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';
import bcrypt from 'bcryptjs';

// Login lookup (22 Dec 2026). One email can sit in both the developer and
// the contractor table. Login used to stop at a developer row with the wrong
// password, which locked the contractor with that email out for good.
const mocks = vi.hoisted(() => ({
  developerFindUnique: vi.fn(),
  contractorFindUnique: vi.fn(),
}));

vi.mock('next-auth', () => ({
  default: () => ({ handlers: {}, signIn: vi.fn(), signOut: vi.fn(), auth: vi.fn() }),
  CredentialsSignin: class extends Error {},
}));
vi.mock('next-auth/providers/credentials', () => ({ default: (config: unknown) => config }));
vi.mock('@/lib/prisma', () => ({
  prisma: {
    developer: { findUnique: mocks.developerFindUnique },
    contractor: { findUnique: mocks.contractorFindUnique },
  },
}));

import { verifyCredentials } from './auth';

const EMAIL = 'shah@example.com';
let devHash: string;
let conHash: string;

beforeEach(async () => {
  vi.clearAllMocks();
  devHash ??= await bcrypt.hash('developer-password', 4);
  conHash ??= await bcrypt.hash('contractor-password', 4);
});

function rows({ developer, contractor }: { developer?: boolean; contractor?: boolean | 'no-login' }) {
  mocks.developerFindUnique.mockResolvedValue(
    developer ? { id: 'd1', name: 'Dev', email: EMAIL, passwordHash: devHash, sessionVersion: 0 } : null
  );
  mocks.contractorFindUnique.mockResolvedValue(
    contractor
      ? { id: 'c1', name: 'Shah', email: EMAIL, passwordHash: contractor === 'no-login' ? null : conHash, sessionVersion: 2 }
      : null
  );
}

describe('verifyCredentials', () => {
  it('signs a developer in', async () => {
    rows({ developer: true });
    expect(await verifyCredentials(EMAIL, 'developer-password')).toMatchObject({ id: 'd1', role: 'developer' });
  });

  it('signs a contractor in', async () => {
    rows({ contractor: true });
    expect(await verifyCredentials(EMAIL, 'contractor-password')).toMatchObject({ id: 'c1', role: 'contractor', sessionVersion: 2 });
  });

  it('signs the contractor in even when a developer row has the same email', async () => {
    rows({ developer: true, contractor: true });
    expect(await verifyCredentials(EMAIL, 'contractor-password')).toMatchObject({ id: 'c1', role: 'contractor' });
  });

  it('still prefers the developer when that password matches', async () => {
    rows({ developer: true, contractor: true });
    expect(await verifyCredentials(EMAIL, 'developer-password')).toMatchObject({ id: 'd1', role: 'developer' });
  });

  it('refuses a wrong password for both', async () => {
    rows({ developer: true, contractor: true });
    expect(await verifyCredentials(EMAIL, 'wrong-password')).toBeNull();
  });

  it('never signs in a listing with no login yet', async () => {
    rows({ contractor: 'no-login' });
    expect(await verifyCredentials(EMAIL, 'anything')).toBeNull();
  });
});

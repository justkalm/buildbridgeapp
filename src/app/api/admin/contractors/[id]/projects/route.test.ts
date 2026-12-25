import { beforeEach, describe, expect, it, vi } from 'vitest';

const findUnique = vi.fn();
const createMany = vi.fn((args: unknown) => ({ op: 'createMany', args }));
const update = vi.fn((args: unknown) => ({ op: 'update', args }));
const transaction = vi.fn(async (ops: unknown[]) => ops);
const isAdmin = vi.fn(async () => true);

vi.mock('@/lib/prisma', () => ({
  prisma: {
    contractor: { findUnique: (a: unknown) => findUnique(a), update: (a: unknown) => update(a) },
    project: { createMany: (a: unknown) => createMany(a), findMany: vi.fn() },
    $transaction: (ops: unknown[]) => transaction(ops),
  },
}));
vi.mock('@/lib/admin-auth', () => ({ isAdminAuthenticated: () => isAdmin() }));
vi.mock('@/lib/same-origin', () => ({ rejectCrossOrigin: () => null }));
vi.mock('@/lib/refresh-public-pages', () => ({ refreshPublicPages: vi.fn() }));
vi.mock('@/lib/ops-sync', () => ({ syncContractorToOps: vi.fn() }));

import { POST } from './route';

const IMG = 'https://jwm7u9yeyuj9ryor.public.blob.vercel-storage.com/a.jpg';
const call = (body: unknown) =>
  POST(new Request('https://justkalm.in/api/admin/contractors/c1/projects', { method: 'POST', body: JSON.stringify(body) }), {
    params: Promise.resolve({ id: 'c1' }),
  });

describe('POST /api/admin/contractors/[id]/projects', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    isAdmin.mockResolvedValue(true);
    findUnique.mockResolvedValue({ id: 'c1', logoUrl: null, projects: [{ title: 'Old One' }] });
  });

  it('refuses without an admin session', async () => {
    isAdmin.mockResolvedValue(false);
    expect((await call({ projects: [{ title: 'A' }] })).status).toBe(401);
    expect(transaction).not.toHaveBeenCalled();
  });

  it('adds approved projects and sets the logo when there is none', async () => {
    const res = await call({ projects: [{ title: 'A', squareFeet: 1000, imageUrls: [IMG] }], logoUrl: IMG });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ added: 1, logoSet: true });
    const rows = (createMany.mock.calls[0][0] as { data: Record<string, unknown>[] }).data;
    expect(rows[0]).toMatchObject({ contractorId: 'c1', title: 'A', approvalStatus: 'APPROVED', imageUrls: [IMG] });
    expect(update).toHaveBeenCalledWith({ where: { id: 'c1' }, data: { logoUrl: IMG } });
  });

  it('keeps an existing logo', async () => {
    findUnique.mockResolvedValue({ id: 'c1', logoUrl: 'https://x/own.png', projects: [] });
    const res = await call({ projects: [{ title: 'A' }], logoUrl: IMG });
    expect(await res.json()).toEqual({ added: 1, logoSet: false });
    expect(update).not.toHaveBeenCalled();
  });

  it('refuses a project title the listing already has', async () => {
    expect((await call({ projects: [{ title: 'old one' }] })).status).toBe(409);
    expect(transaction).not.toHaveBeenCalled();
  });

  it('refuses photos from outside our own storage', async () => {
    expect((await call({ projects: [{ title: 'A', imageUrls: ['https://evil.example/a.jpg'] }] })).status).toBe(400);
  });

  it('404s for an unknown contractor', async () => {
    findUnique.mockResolvedValue(null);
    expect((await call({ projects: [{ title: 'A' }] })).status).toBe(404);
  });
});

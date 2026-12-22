import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

// Daily quote reminders (22 Dec 2026). Skipped rows (blurred leads, failed
// emails) used to fill the 50-row batch and block everyone newer, and leads
// from last month were wrongly treated as blurred.
const mocks = vi.hoisted(() => ({
  findMany: vi.fn(),
  update: vi.fn(),
  monthLeadsFor: vi.fn(),
  reminderEmail: vi.fn(),
  noticeEmail: vi.fn(),
  sendPush: vi.fn(),
}));

vi.mock('@/lib/prisma', () => ({ prisma: { quoteRequest: { findMany: mocks.findMany, update: mocks.update } } }));
vi.mock('@/lib/month-leads', () => ({ monthLeadsFor: mocks.monthLeadsFor }));
vi.mock('@/lib/email', () => ({ sendQuoteReminderEmail: mocks.reminderEmail, sendNoReplyNoticeEmail: mocks.noticeEmail }));
vi.mock('@/lib/push', () => ({ sendPush: mocks.sendPush }));
vi.mock('@/lib/contractor-buyer', () => ({ requesterContactFor: vi.fn() }));

import { GET } from './route';
import { getMonthStart } from '@/lib/lead-limits';

function call() {
  return GET(new NextRequest('http://localhost/api/cron/quote-reminders', { headers: { authorization: 'Bearer s3cret' } }));
}

const DAY = 24 * 60 * 60 * 1000;
const thisMonth = new Date(Math.max(getMonthStart().getTime() + 60 * 1000, Date.now() - 3 * DAY));
const lastMonth = new Date(getMonthStart().getTime() - DAY);

function lead(id: string, contractorId: string, createdAt: Date, tier = 'LISTED') {
  return {
    id,
    createdAt,
    projectType: 'Electrical',
    location: 'Andheri',
    contractor: { id: contractorId, name: contractorId, email: `${contractorId}@example.com`, passwordHash: 'h', tier },
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('CRON_SECRET', 's3cret');
  mocks.reminderEmail.mockResolvedValue(true);
  mocks.update.mockResolvedValue({});
  mocks.monthLeadsFor.mockResolvedValue([]);
});

function remindRows(rows: ReturnType<typeof lead>[]) {
  // First findMany: reminders. Second: the 10-day developer notices (none here).
  mocks.findMany.mockResolvedValueOnce(rows).mockResolvedValueOnce([]);
}

describe('quote reminders', () => {
  it('leaves listings with no login out of the query', async () => {
    remindRows([]);
    await call();
    expect(mocks.findMany.mock.calls[0][0].where.contractor).toEqual({ passwordHash: { not: null } });
    expect(mocks.findMany.mock.calls[0][0].take).toBeGreaterThan(50);
  });

  it('skips blurred leads without blocking the ones after them', async () => {
    // Free-plan contractor "busy" has 60 leads this month: the first 5 are
    // visible, the rest blurred. A different contractor's lead comes after.
    const busy = Array.from({ length: 60 }, (_, i) => lead(`b${i}`, 'busy', thisMonth));
    mocks.monthLeadsFor.mockImplementation((id: string) =>
      Promise.resolve(
        id === 'busy' ? busy.map((r) => ({ id: r.id, createdAt: r.createdAt })) : [{ id: 'other1', createdAt: thisMonth }]
      )
    );
    remindRows([...busy.slice(5), lead('other1', 'other', thisMonth)]);
    const res = await call();
    const json = await res.json();
    expect(json.reminded).toBe(1);
    expect(mocks.reminderEmail).toHaveBeenCalledTimes(1);
    expect(mocks.reminderEmail.mock.calls[0][0].toEmail).toBe('other@example.com');
    // Worked out once per contractor, not once per lead.
    expect(mocks.monthLeadsFor).toHaveBeenCalledTimes(2);
  });

  it("reminds about a free-plan contractor's lead from last month", async () => {
    remindRows([lead('old', 'listed', lastMonth)]);
    const json = await (await call()).json();
    expect(json.reminded).toBe(1);
  });

  it('stops for the day after 5 failed emails', async () => {
    mocks.reminderEmail.mockResolvedValue(false);
    remindRows(Array.from({ length: 20 }, (_, i) => lead(`f${i}`, `c${i}`, thisMonth, 'PRO')));
    const json = await (await call()).json();
    expect(json.reminded).toBe(0);
    expect(mocks.reminderEmail).toHaveBeenCalledTimes(5);
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it('sends at most 50 reminders a run', async () => {
    remindRows(Array.from({ length: 80 }, (_, i) => lead(`p${i}`, `c${i}`, thisMonth, 'PRO')));
    const json = await (await call()).json();
    expect(json.reminded).toBe(50);
  });

  it('refuses a call without the secret', async () => {
    const res = await GET(new NextRequest('http://localhost/api/cron/quote-reminders'));
    expect(res.status).toBe(401);
  });
});

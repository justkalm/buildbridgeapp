import { beforeEach, describe, expect, it, vi } from 'vitest';

// Whole-site daily caps on /join (22 Dec 2026): when one is used up, admin
// gets ONE push that day instead of finding out from a contractor.
const mocks = vi.hoisted(() => ({
  checkRateLimit: vi.fn(),
  sendAdminPush: vi.fn(),
  alertsLeft: new Map<string, number>(),
}));

vi.mock('@/lib/rate-limit', () => ({ checkRateLimit: mocks.checkRateLimit }));
vi.mock('@/lib/push', () => ({ sendAdminPush: mocks.sendAdminPush }));

import { JOIN_DAILY_CAPS, takeJoinDailyCap } from './join-caps';

function capIsUsedUp(usedUp: boolean) {
  mocks.checkRateLimit.mockImplementation((key: string) => {
    if (key.startsWith('join-cap-alert:')) {
      const left = mocks.alertsLeft.get(key) ?? 1;
      mocks.alertsLeft.set(key, left - 1);
      return Promise.resolve(left > 0);
    }
    return Promise.resolve(!usedUp);
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.alertsLeft.clear();
  mocks.sendAdminPush.mockResolvedValue(undefined);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('takeJoinDailyCap', () => {
  it('lets the request through while the cap has room, with no alert', async () => {
    capIsUsedUp(false);
    expect(await takeJoinDailyCap('pdfs')).toBe(true);
    expect(mocks.checkRateLimit).toHaveBeenCalledWith('join-portfolio-upload:all', {
      maxAttempts: JOIN_DAILY_CAPS.pdfs.maxAttempts,
      windowMs: 24 * 60 * 60 * 1000,
    });
    expect(mocks.sendAdminPush).not.toHaveBeenCalled();
  });

  it('refuses once the cap is used up and alerts admin only once that day', async () => {
    capIsUsedUp(true);
    expect(await takeJoinDailyCap('forms')).toBe(false);
    expect(await takeJoinDailyCap('forms')).toBe(false);
    expect(mocks.sendAdminPush).toHaveBeenCalledTimes(1);
    expect(mocks.sendAdminPush.mock.calls[0][0].url).toBe('/admin/applications');
  });

  it('still refuses (and does not throw) when the alert fails', async () => {
    capIsUsedUp(true);
    mocks.sendAdminPush.mockRejectedValue(new Error('push down'));
    await expect(takeJoinDailyCap('photos')).resolves.toBe(false);
  });

  it('keeps the caps well above a real onboarding day', () => {
    expect(JOIN_DAILY_CAPS.pdfs.maxAttempts).toBeGreaterThanOrEqual(200);
    expect(JOIN_DAILY_CAPS.forms.maxAttempts).toBeGreaterThanOrEqual(300);
    expect(JOIN_DAILY_CAPS.photos.maxAttempts).toBeGreaterThanOrEqual(3000);
  });
});

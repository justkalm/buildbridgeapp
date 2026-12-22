import { afterEach, describe, expect, it, vi } from 'vitest';
import { allowedBlobHosts, isOwnBlobImageUrl, PRODUCTION_BLOB_HOST } from './validate-image-url';

// Only our own Vercel Blob store is accepted (22 Dec 2026). The old check
// accepted every store, so anyone's free store passed.
afterEach(() => {
  vi.unstubAllEnvs();
});

describe('isOwnBlobImageUrl', () => {
  it('accepts a photo on the live store', () => {
    expect(isOwnBlobImageUrl(`https://${PRODUCTION_BLOB_HOST}/join/photo-abc.jpg`)).toBe(true);
  });

  it("refuses a photo on someone else's Blob store", () => {
    expect(isOwnBlobImageUrl('https://someoneelse123.public.blob.vercel-storage.com/photo.jpg')).toBe(false);
  });

  it('refuses other sites, http and junk', () => {
    expect(isOwnBlobImageUrl('https://example.com/photo.jpg')).toBe(false);
    expect(isOwnBlobImageUrl(`http://${PRODUCTION_BLOB_HOST}/photo.jpg`)).toBe(false);
    expect(isOwnBlobImageUrl(`https://${PRODUCTION_BLOB_HOST}.evil.com/photo.jpg`)).toBe(false);
    expect(isOwnBlobImageUrl('not a url')).toBe(false);
  });

  it('also accepts the store this deployment is set up with', () => {
    vi.stubEnv('BLOB_STORE_ID', 'store_LocalDev42');
    expect(isOwnBlobImageUrl('https://localdev42.public.blob.vercel-storage.com/a.jpg')).toBe(true);
  });
});

describe('allowedBlobHosts', () => {
  it('always includes the live store, even with no env vars', () => {
    expect([...allowedBlobHosts({})]).toEqual([PRODUCTION_BLOB_HOST]);
  });

  it('reads the store id the way @vercel/blob does', () => {
    const hosts = allowedBlobHosts({
      BLOB_STORE_ID: 'store_abc',
      BLOB_READ_WRITE_TOKEN: 'vercel_blob_rw_Def456_secretpart',
      BLOB_PUBLIC_HOST: 'Custom.public.blob.vercel-storage.com',
    });
    expect(hosts.has('abc.public.blob.vercel-storage.com')).toBe(true);
    expect(hosts.has('def456.public.blob.vercel-storage.com')).toBe(true);
    expect(hosts.has('custom.public.blob.vercel-storage.com')).toBe(true);
  });

  it('ignores a malformed store id', () => {
    expect([...allowedBlobHosts({ BLOB_STORE_ID: 'bad id/..' })]).toEqual([PRODUCTION_BLOB_HOST]);
  });
});

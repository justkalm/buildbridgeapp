// src/lib/validate-image-url.ts
//
// Restricts an image URL to the app's own Vercel Blob storage
// (https://<our-store-id>.public.blob.vercel-storage.com/...), rather than
// accepting any HTTPS URL. Used everywhere a contractor or admin submits
// imageUrls directly (project create/edit) — those fields used to accept
// z.string().url(), which is any valid URL on the internet, not just ones
// that actually came from this app's own upload flow. That meant someone
// could submit an external image URL (a tracking pixel, arbitrary/
// unmoderated image content) directly via the API, bypassing the upload
// endpoint's own file-type and size checks entirely, since those only
// apply to the actual upload request — not to a URL supplied afterward.
//
// This doesn't prove the URL was uploaded via THIS contractor's own
// upload call (that would need per-upload tracking this app doesn't have)
// — it only proves the URL points at our own storage, which is
// the meaningful boundary: it stops arbitrary external content, even if
// it doesn't stop one contractor referencing a URL from another
// contractor's earlier legitimate upload. That's an acceptable gap for
// now — the images are public anyway once uploaded, so referencing
// someone else's uploaded photo isn't a new exposure, just an odd (not
// harmful) thing to do.

// 22 Dec 2026: the check used to be a pattern, `<anything>.public.blob.
// vercel-storage.com`, which matches EVERY Vercel Blob store, not just
// ours. Anyone can make a free store, so a contractor could point project
// photos at their own store, get them approved, then swap the picture
// behind the same URL and skip review. Now only our own store's host is
// accepted:
//   - PRODUCTION_BLOB_HOST, the store behind justkalm.in (always allowed,
//     so a missing env var can never break uploads on the live site), plus
//   - whatever store this deployment is configured with, worked out the
//     same way @vercel/blob does: BLOB_STORE_ID (OIDC, as on Vercel) or the
//     id inside BLOB_READ_WRITE_TOKEN (local development), plus
//   - BLOB_PUBLIC_HOST, if set, for anything unusual.
export const PRODUCTION_BLOB_HOST = 'jwm7u9yeyuj9ryor.public.blob.vercel-storage.com';

function hostForStoreId(storeId: string | undefined): string | null {
  const id = (storeId ?? '').trim().replace(/^store_/, '').toLowerCase();
  return /^[a-z0-9]+$/.test(id) ? `${id}.public.blob.vercel-storage.com` : null;
}

export function allowedBlobHosts(env: Record<string, string | undefined> = process.env): Set<string> {
  const hosts = new Set<string>([PRODUCTION_BLOB_HOST]);
  const fromStoreId = hostForStoreId(env.BLOB_STORE_ID);
  if (fromStoreId) hosts.add(fromStoreId);
  // vercel_blob_rw_<storeId>_<secret>, as parsed by @vercel/blob itself.
  const fromToken = hostForStoreId(env.BLOB_READ_WRITE_TOKEN?.split('_')[3]);
  if (fromToken) hosts.add(fromToken);
  const extra = env.BLOB_PUBLIC_HOST?.trim().toLowerCase();
  if (extra) hosts.add(extra);
  return hosts;
}

export function isOwnBlobImageUrl(url: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }

  return parsed.protocol === 'https:' && allowedBlobHosts().has(parsed.hostname.toLowerCase());
}

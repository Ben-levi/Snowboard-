import { shrinkImage, shrinkToBlob } from './images.js';

// Photos on Cloudflare R2: the photo Worker (worker/) stores them and serves them back, so the database
// keeps only a link. VITE_MEDIA_URL is the Worker's address (the deploy workflow sets it); without it,
// or in demo mode, photos stay in the database as shrunk data URLs (src/lib/images.js).
export const MEDIA_URL = (import.meta.env.VITE_MEDIA_URL ?? '').trim().replace(/\/+$/, '');

// Uploads need the Worker's address and a signed-in Firebase user (store.idToken).
export const canUpload = (store, base = MEDIA_URL) => Boolean(base && typeof store?.idToken === 'function');

// Uploads a photo (a Blob) for the trip; resolves to its address.
export async function uploadPhoto(blob, tripCode, idToken, { base = MEDIA_URL, fetchImpl = fetch } = {}) {
  if (!base) throw new Error('photo uploads are not set up');
  const res = await fetchImpl(`${base}/upload?trip=${encodeURIComponent(tripCode)}`, {
    method: 'POST',
    headers: { authorization: `Bearer ${await idToken()}`, 'content-type': blob.type || 'image/jpeg' },
    body: blob,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || typeof data.url !== 'string') throw new Error(data.error || `upload failed (${res.status})`);
  return data.url;
}

// The image to save with a slide: the R2 address when uploads work, otherwise a data URL as before.
export async function preparePhoto(file, tripCode, store) {
  if (canUpload(store)) {
    try {
      return await uploadPhoto(await shrinkToBlob(file), tripCode, store.idToken);
    } catch (e) {
      console.warn('Photo upload failed; saving it in the database instead.', e);
    }
  }
  return shrinkImage(file);
}

// The L'Abarset photo strip on the trip page: photos the admin uploads, kept in the trip's info as
// info.abarsetPhotos = [{ url, at }], newest first. Only links are stored (the photos live on R2).
export const MAX_GALLERY = 12;

export const galleryOf = (info) =>
  (Array.isArray(info?.abarsetPhotos) ? info.abarsetPhotos : []).filter((p) => typeof p?.url === 'string' && p.url);

// Adds new photo links in front, newest first, and keeps at most MAX_GALLERY.
export function addPhotos(list, urls, now = Date.now()) {
  const fresh = urls.filter(Boolean).map((url, i) => ({ url, at: now + i }));
  return [...fresh.reverse(), ...list].slice(0, MAX_GALLERY);
}

export const removePhoto = (list, url) => list.filter((p) => p.url !== url);

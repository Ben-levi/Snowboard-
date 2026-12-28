import { useState } from 'react';
import { t } from '../i18n/he.js';
import { addPhotos, galleryOf, MAX_GALLERY, removePhoto } from '../lib/gallery.js';
import { shrinkImage, shrinkToBlob } from '../lib/images.js';
import { canUpload, uploadPhoto } from '../lib/media.js';
import { store } from '../lib/store/index.js';
import { saveError } from './AdminSection.jsx';

const G = t.trip.andorra.abarset.photos;

// One photo ready to save: uploaded to R2 when uploads work; in demo mode a small data URL instead.
async function prepare(file, tripCode) {
  if (canUpload(store)) return uploadPhoto(await shrinkToBlob(file), tripCode, store.idToken);
  if (store.mode === 'demo') return shrinkImage(file, { maxWidth: 800, target: 120_000 });
  throw new Error('uploads not set up');
}

// Photos of L'Abarset that the admin adds from the phone; everyone sees them, only the admin adds or removes.
export default function AbarsetPhotos({ trip, tripCode, isAdmin, onToast }) {
  const photos = galleryOf(trip?.info);
  const [busy, setBusy] = useState(false);
  if (!photos.length && !isAdmin) return null;

  const save = (next) => store.updateTripInfo(tripCode, { abarsetPhotos: next }).catch((e) => saveError(e, onToast));

  const onPick = async (e) => {
    const files = [...(e.target.files ?? [])].slice(0, MAX_GALLERY);
    e.target.value = '';
    if (!files.length) return;
    setBusy(true);
    const urls = [];
    for (const file of files) {
      try {
        urls.push(await prepare(file, tripCode));
      } catch {
        onToast?.(t.admin.imageFailed);
      }
    }
    setBusy(false);
    if (urls.length) await save(addPhotos(galleryOf(trip?.info), urls));
  };

  return (
    <div className="ai-photos">
      {photos.length > 0 && (
        <div className="ai-photo-strip">
          {photos.map((p) => (
            <figure key={p.url} className="ai-photo">
              <a href={p.url} target="_blank" rel="noreferrer">
                <img src={p.url} alt={G.alt} loading="lazy" />
              </a>
              {isAdmin && (
                <button type="button" className="ai-photo-del" aria-label={G.remove}
                  onClick={() => window.confirm(G.confirmRemove) && save(removePhoto(photos, p.url))}>✕</button>
              )}
            </figure>
          ))}
        </div>
      )}
      {isAdmin && (
        <div className="ai-photo-admin">
          <label className={`btn btn-small${busy ? ' busy' : ''}`}>
            {busy ? G.uploading : G.add}
            <input type="file" accept="image/*" multiple hidden disabled={busy || photos.length >= MAX_GALLERY} onChange={onPick} />
          </label>
          <span className="muted small">{G.adminHint(photos.length, MAX_GALLERY)}</span>
        </div>
      )}
    </div>
  );
}

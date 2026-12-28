// Banner slides the manager posts at the top of every page: { title, text, image, order, createdAt }.
// image is the photo's address on R2 (src/lib/media.js), or without the photo Worker a JPEG data URL
// shrunk in the browser (src/lib/images.js) so it fits in the database.

export const MAX_TITLE = 60;
export const MAX_TEXT = 200;
export const MAX_IMAGE_CHARS = 450_000; // firestore.rules allows this much per slide image

export const sortSlides = (slides) =>
  [...(slides ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || (a.createdAt ?? 0) - (b.createdAt ?? 0));

export const nextOrder = (slides) => (slides?.length ? Math.max(...slides.map((s) => s.order ?? 0)) + 1 : 0);

// The two order changes that move a slide one place up (-1) or down (+1); [] at either end.
export function moveSlide(slides, id, dir) {
  const list = sortSlides(slides);
  const i = list.findIndex((s) => s.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return [];
  const a = list[i].order ?? i;
  const b = list[j].order ?? j;
  // Equal orders (old data) would not swap anything, so fall back to the positions.
  const [oa, ob] = a === b ? [j, i] : [b, a];
  return [
    { id: list[i].id, order: oa },
    { id: list[j].id, order: ob },
  ];
}

// What the banner shows: the manager's slides first, then the built-in Andorra photos (unless the manager
// turned them off). A manager slide without its own photo borrows one of the built-in photos, with its
// credit. With nothing at all, one slide with the trip's name.
// photos: [{ id, image, title, text, credit }] (src/data/bannerPhotos.js)
export function bannerSlides(slides, photos, { showPhotos = true, tripName = '', resort = '' } = {}) {
  const own = sortSlides(slides);
  const pics = photos ?? [];
  // Borrow from the end of the list, so the same photo doesn't show twice in a row.
  const borrowed = (i) => (pics.length ? pics[pics.length - 1 - (i % pics.length)] : null);
  const fromManager = own.map((s, i) => {
    if (s.image) return { ...s, credit: null };
    const pic = borrowed(i);
    return { ...s, image: pic?.image ?? '', credit: pic?.credit ?? null };
  });
  const extra = showPhotos ? pics.map((p) => ({ ...p, id: `photo-${p.id}` })) : [];
  const all = [...fromManager, ...extra];
  if (all.length) return all;
  const pic = borrowed(0);
  return [{ id: 'trip', title: tripName, text: resort, image: pic?.image ?? '', credit: pic?.credit ?? null }];
}

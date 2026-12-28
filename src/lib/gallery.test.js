import { describe, expect, it } from 'vitest';
import { addPhotos, galleryOf, MAX_GALLERY, removePhoto } from './gallery.js';

describe('L\'Abarset gallery', () => {
  it('reads only well-formed photos from the trip info', () => {
    expect(galleryOf(undefined)).toEqual([]);
    expect(galleryOf({ abarsetPhotos: [{ url: 'a' }, { nope: 1 }, null] })).toEqual([{ url: 'a' }]);
  });

  it('puts new photos first and keeps at most the limit', () => {
    const list = addPhotos([{ url: 'old', at: 1 }], ['p1', 'p2'], 100);
    expect(list.map((p) => p.url)).toEqual(['p2', 'p1', 'old']);
    const many = addPhotos([], Array.from({ length: 20 }, (_, i) => `u${i}`), 0);
    expect(many).toHaveLength(MAX_GALLERY);
    expect(many[0].url).toBe('u19');
  });

  it('removes a photo by its link', () => {
    expect(removePhoto([{ url: 'a' }, { url: 'b' }], 'a')).toEqual([{ url: 'b' }]);
  });
});

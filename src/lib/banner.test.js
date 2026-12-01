import { describe, expect, it } from 'vitest';
import { bannerSlides, moveSlide, nextOrder, sortSlides } from './banner.js';

const slides = [
  { id: 'c', order: 2, createdAt: 1 },
  { id: 'a', order: 0, createdAt: 3 },
  { id: 'b', order: 1, createdAt: 2 },
];

describe('banner slides', () => {
  it('sorts by order, then age', () => {
    expect(sortSlides(slides).map((s) => s.id)).toEqual(['a', 'b', 'c']);
    expect(sortSlides([{ id: 'y', order: 0, createdAt: 2 }, { id: 'x', order: 0, createdAt: 1 }]).map((s) => s.id)).toEqual(['x', 'y']);
  });

  it('gives new slides the next order', () => {
    expect(nextOrder(slides)).toBe(3);
    expect(nextOrder([])).toBe(0);
  });

  it('swaps orders to move a slide', () => {
    expect(moveSlide(slides, 'b', -1)).toEqual([{ id: 'b', order: 0 }, { id: 'a', order: 1 }]);
    expect(moveSlide(slides, 'a', -1)).toEqual([]);
    expect(moveSlide(slides, 'c', 1)).toEqual([]);
  });

  it('still moves slides that share an order', () => {
    const same = [{ id: 'x', order: 0, createdAt: 1 }, { id: 'y', order: 0, createdAt: 2 }];
    expect(moveSlide(same, 'y', -1)).toEqual([{ id: 'y', order: 0 }, { id: 'x', order: 1 }]);
  });
});

describe('bannerSlides', () => {
  const photos = [
    { id: 'a', image: 'a.jpg', title: 'A', text: '', credit: { author: 'X' } },
    { id: 'b', image: 'b.jpg', title: 'B', text: '', credit: { author: 'Y' } },
  ];
  const own = [
    { id: 's2', order: 1, title: 'two', image: '' },
    { id: 's1', order: 0, title: 'one', image: 'data:own' },
  ];

  it('puts the manager slides first and lends photos to the ones without', () => {
    const list = bannerSlides(own, photos);
    expect(list.map((s) => s.id)).toEqual(['s1', 's2', 'photo-a', 'photo-b']);
    expect(list[0]).toMatchObject({ image: 'data:own', credit: null });
    expect(list[1]).toMatchObject({ image: 'a.jpg', credit: { author: 'X' } }); // borrowed counting from the end
  });

  it('leaves out the photo slides when turned off', () => {
    expect(bannerSlides(own, photos, { showPhotos: false }).map((s) => s.id)).toEqual(['s1', 's2']);
  });

  it('falls back to one trip slide', () => {
    expect(bannerSlides([], photos, { showPhotos: false, tripName: 'T' })).toEqual([
      { id: 'trip', title: 'T', text: '', image: 'b.jpg', credit: { author: 'Y' } },
    ]);
    expect(bannerSlides([], [], { tripName: 'T' })[0].image).toBe('');
  });
});
